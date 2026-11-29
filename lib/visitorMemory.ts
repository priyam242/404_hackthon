import type { Locale } from "@/lib/routes";

export type StampKind =
  | "RETURN_TO_SENDER"
  | "NO_SUCH_CHIMNEY"
  | "MISROUTED_BY_WIND";

export interface CancellationTicket {
  id: string;
  brokenPath: string;
  stampKind: StampKind;
  stampLabel: string;
  createdAt: string;
  visitNumber: number;
}

export interface VisitorMemory {
  visitCount: number;
  recentPaths: string[];
  previousPath: string | null;
  drawerUnlocked: boolean;
  tickets: CancellationTicket[];
}

const STORAGE_KEY = "clover_stamp_404_memory_v1";
const MAX_RECENT_PATHS = 12;
const MAX_TICKETS = 24;

interface PostOfficeWindow extends Window {
  __post404RecordedVisitKeys?: Set<string>;
}

export const DEFAULT_VISITOR_MEMORY: VisitorMemory = {
  visitCount: 0,
  recentPaths: [],
  previousPath: null,
  drawerUnlocked: false,
  tickets: [],
};

function sanitizeMemory(raw: unknown): VisitorMemory {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_VISITOR_MEMORY };
  }
  const candidate = raw as Partial<VisitorMemory>;
  const visitCount =
    typeof candidate.visitCount === "number" && Number.isFinite(candidate.visitCount)
      ? Math.max(0, Math.floor(candidate.visitCount))
      : 0;
  const recentPaths = Array.isArray(candidate.recentPaths)
    ? candidate.recentPaths.filter((item): item is string => typeof item === "string").slice(0, MAX_RECENT_PATHS)
    : [];
  const previousPath =
    typeof candidate.previousPath === "string" && candidate.previousPath.length > 0
      ? candidate.previousPath
      : null;
  const drawerUnlocked = Boolean(candidate.drawerUnlocked) || visitCount >= 3;
  const tickets = Array.isArray(candidate.tickets)
    ? candidate.tickets
        .filter(
          (item): item is CancellationTicket =>
            Boolean(item) &&
            typeof item.id === "string" &&
            typeof item.brokenPath === "string" &&
            typeof item.stampKind === "string" &&
            typeof item.stampLabel === "string" &&
            typeof item.createdAt === "string" &&
            typeof item.visitNumber === "number",
        )
        .slice(0, MAX_TICKETS)
    : [];

  return {
    visitCount,
    recentPaths,
    previousPath,
    drawerUnlocked,
    tickets,
  };
}

export function readVisitorMemory(): VisitorMemory {
  if (typeof window === "undefined") {
    return { ...DEFAULT_VISITOR_MEMORY };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_VISITOR_MEMORY };
    return sanitizeMemory(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_VISITOR_MEMORY };
  }
}

function writeVisitorMemory(memory: VisitorMemory): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch {
    // Ignore storage quota or private-mode restrictions gracefully.
  }
}

/**
 * Records a 404 visit cleanly once per document load (and per distinct path in SPA nav)
 * so React remounts or delayed boundary hydration cannot double-count a single visit.
 */
export function recordLostVisit(brokenPath: string): VisitorMemory {
  const normalized = brokenPath.trim() || "/unknown";
  const current = readVisitorMemory();

  if (typeof window !== "undefined") {
    const postWin = window as PostOfficeWindow;
    if (!postWin.__post404RecordedVisitKeys) {
      postWin.__post404RecordedVisitKeys = new Set<string>();
    }
    const timeOrigin =
      typeof performance !== "undefined" && typeof performance.timeOrigin === "number"
        ? Math.round(performance.timeOrigin)
        : 0;
    const visitKey = `${timeOrigin}:${normalized}`;
    if (postWin.__post404RecordedVisitKeys.has(visitKey)) {
      return current;
    }
    postWin.__post404RecordedVisitKeys.add(visitKey);
  }

  const nextVisitCount = current.visitCount + 1;
  const previousPath = current.recentPaths[0] ?? current.previousPath ?? null;
  const nextRecent = [
    normalized,
    ...current.recentPaths.filter((p) => p !== normalized),
  ].slice(0, MAX_RECENT_PATHS);

  const next: VisitorMemory = {
    visitCount: nextVisitCount,
    recentPaths: nextRecent,
    previousPath: previousPath === normalized ? current.previousPath : previousPath,
    drawerUnlocked: current.drawerUnlocked || nextVisitCount >= 3,
    tickets: current.tickets,
  };

  writeVisitorMemory(next);
  return next;
}

export function unlockSecretDrawer(): VisitorMemory {
  const current = readVisitorMemory();
  if (current.drawerUnlocked) return current;
  const next: VisitorMemory = {
    ...current,
    drawerUnlocked: true,
  };
  writeVisitorMemory(next);
  return next;
}

export function saveCancellationTicket(input: {
  brokenPath: string;
  stampKind: StampKind;
  stampLabel: string;
  visitNumber: number;
}): { memory: VisitorMemory; ticket: CancellationTicket } {
  const current = readVisitorMemory();
  const normalized = input.brokenPath.trim() || "/unknown";
  const stampCode = String(Math.abs(hashPathname(normalized)) % 900 + 100);
  const ticket: CancellationTicket = {
    id: `PPL-${stampCode}-${Date.now().toString(36).toUpperCase()}`,
    brokenPath: normalized,
    stampKind: input.stampKind,
    stampLabel: input.stampLabel,
    createdAt: new Date().toISOString(),
    visitNumber: Math.max(1, input.visitNumber),
  };

  // Replace previous ticket for the same brokenPath+stampKind or prepend cleanly
  const filtered = current.tickets.filter(
    (item) => !(item.brokenPath === ticket.brokenPath && item.stampKind === ticket.stampKind),
  );
  const next: VisitorMemory = {
    ...current,
    tickets: [ticket, ...filtered].slice(0, MAX_TICKETS),
  };
  writeVisitorMemory(next);
  return { memory: next, ticket };
}

export function readCancellationTickets(): CancellationTicket[] {
  return readVisitorMemory().tickets;
}

export function formatOdometer(count: number): string {
  const safe = Math.max(1, Math.floor(count));
  return String(safe).padStart(3, "0");
}

export function hashPathname(pathname: string): number {
  let hash = 2166136261;
  for (let i = 0; i < pathname.length; i += 1) {
    hash ^= pathname.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function formatPathSubject(pathname: string): string {
  const cleaned = pathname
    .replace(/^\/+/, "")
    .replace(/[-_/]+/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim();
  return cleaned.length > 0 ? cleaned.slice(0, 44) : "this unmarked alley";
}

export interface InspectorExcuse {
  slipNumber: string;
  headline: string;
  note: string;
}

const EXCUSES_EN: Array<(path: string, subject: string) => { headline: string; note: string }> = [
  (path, subject) => ({
    headline: "Rooftop Pigeon Report",
    note: `Carrier pigeon Pip checked every chimney near ${path}, found only three clouds, a tin teapot, and no mailbox marked "${subject}".`,
  }),
  (path) => ({
    headline: "Lantern-Cart Detour",
    note: `Our brass bicycle courier pedaled twice around ${path} until the cobblestones turned into fallen pipal leaves and polite hedgehogs.`,
  }),
  (path, subject) => ({
    headline: "Ink-Blotted Atlas Entry",
    note: `Pipal Lane's brass ledger shows "${subject}" was pencilled in invisible lemon juice on ${path}. Holding it near a warm lamp did not help.`,
  }),
  (path) => ({
    headline: "Tailwind Sorting Mishap",
    note: `An afternoon gust blew this envelope right past ${path} and tucked it behind Postmaster Chip's marmalade jar instead.`,
  }),
];

const EXCUSES_HI: Array<(path: string, subject: string) => { headline: string; note: string }> = [
  (path, subject) => ({
    headline: "छत कबूतर रिपोर्ट",
    note: `हमारा डाकिया कबूतर ${path} की हर मुंडेर पर गया, वहाँ बस तीन बादल और एक चायदानी मिली—"${subject}" का कोई लेटरबॉक्स नहीं मिला।`,
  }),
  (path) => ({
    headline: "लालटेन साइकिल मोड़",
    note: `हमारी पीतल की डाक साइकिल ${path} के चक्कर लगाती रही, पर आगे रास्ता पीपल के शांत बगीचे में गायब हो गया।`,
  }),
  (path, subject) => ({
    headline: "स्याही-धब्बे वाला नक्शा",
    note: `पीपल लेन की बही में ${path} ("${subject}") पेंसिल से धुंधला लिखा था। लैंप के पास रखकर भी सही पता नहीं निकला।`,
  }),
  (path) => ({
    headline: "हवा का उल्टा झोंका",
    note: `दोपहर की तेज़ हवा इस लिफ़ाफ़े को ${path} से उड़ाकर सीधे पोस्टमास्टर चिप के मुरब्बे के डिब्बे के पीछे ले आई।`,
  }),
];

const EXCUSES_GU: Array<(path: string, subject: string) => { headline: string; note: string }> = [
  (path, subject) => ({
    headline: "કબૂતર ચોકી અહેવાલ",
    note: `અમારું ટપાલી કબૂતર ${path} ની દરેક છત પર ફરી આવ્યું, પણ ત્યાં ફક્ત ત્રણ વાદળ અને એક કીટલી મળી—"${subject}" ની કોઈ પેટી ન મળી.`,
  }),
  (path) => ({
    headline: "ફાનસ સાયકલ વળાંક",
    note: `અમારી પિત્તળની સાયકલ ${path} શોધતા શોધતા પીપળ ગલીના ફૂલોના બગીચામાં પહોંચી ગઈ.`,
  }),
  (path, subject) => ({
    headline: "ઝાંખો નકશો નોંધ",
    note: `પીપળ લેનના ચોપડામાં ${path} ("${subject}") પેન્સિલથી અધૂરું લખાયેલું હતું. ફાનસના અજવાળે પણ આ સરનામું મળ્યું નહીં.`,
  }),
  (path) => ({
    headline: "પવનની ઉલટી લહેર",
    note: `બપોરના પવને આ પરબીડિયું ${path} પાસેથી ઉડાડીને સીધું પોસ્ટમાસ્ટર ચિપની ચાની કીટલી પાછળ મૂકી દીધું.`,
  }),
];

export function generateInspectorExcuse(pathname: string, locale: Locale): InspectorExcuse {
  const safePath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const hash = hashPathname(safePath);
  const subject = formatPathSubject(safePath);
  const bank = locale === "hi" ? EXCUSES_HI : locale === "gu" ? EXCUSES_GU : EXCUSES_EN;
  const builder = bank[hash % bank.length];
  const { headline, note } = builder(safePath, subject);
  const slipNumber = `DL-${String((hash % 899) + 100)}`;
  return { slipNumber, headline, note };
}
