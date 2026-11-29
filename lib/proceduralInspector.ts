import type { Locale } from "@/lib/routes";
import { hashPathname } from "@/lib/visitorMemory";

export interface DutyShiftInfo {
  id: "morning" | "afternoon" | "evening" | "midnight";
  label: string;
  windowLabel: string;
}

export interface ProceduralParcelTelemetry {
  normalizedPath: string;
  segments: string[];
  depth: number;
  tokens: string[];
  numbers: string[];
  breadcrumb: string;
  weightGrams: number;
  zoneCode: string;
  slipNumber: string;
  headline: string;
  note: string;
}

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function toTitleWord(word: string): string {
  if (!word) return "";
  if (/^\d+$/.test(word)) return `#${word}`;
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function getLocalDutyShift(hour: number, locale: Locale): DutyShiftInfo {
  if (hour >= 6 && hour < 12) {
    return {
      id: "morning",
      windowLabel: "06:00–12:00",
      label:
        locale === "hi"
          ? "सुबह की चाय शिफ्ट • 06:00–12:00"
          : locale === "gu"
            ? "સવારની ચા શિફ્ટ • 06:00–12:00"
            : "Morning Chai Shift • 06:00–12:00",
    };
  }
  if (hour >= 12 && hour < 18) {
    return {
      id: "afternoon",
      windowLabel: "12:00–18:00",
      label:
        locale === "hi"
          ? "दोपहर छँटाई शिफ्ट • 12:00–18:00"
          : locale === "gu"
            ? "બપોરની છંટણી શિફ્ટ • 12:00–18:00"
            : "Afternoon Sorting Shift • 12:00–18:00",
    };
  }
  if (hour >= 18 && hour < 22) {
    return {
      id: "evening",
      windowLabel: "18:00–22:00",
      label:
        locale === "hi"
          ? "शाम डिस्पैच • 18:00–22:00"
          : locale === "gu"
            ? "સાંજની રવાનગી • 18:00–22:00"
            : "Evening Dispatch • 18:00–22:00",
    };
  }
  return {
    id: "midnight",
    windowLabel: "22:00–06:00",
    label:
      locale === "hi"
        ? "आधी रात लालटेन शिफ्ट • 22:00–06:00"
        : locale === "gu"
          ? "મધ્યરાત્રિ ફાનસ શિફ્ટ • 22:00–06:00"
          : "Midnight Lantern Shift • 22:00–06:00",
  };
}

export function inspectMisroutedParcel(
  pathname: string,
  locale: Locale,
): ProceduralParcelTelemetry {
  const normalizedPath = (pathname || "/").split("?")[0].split("#")[0] || "/";
  const segments = normalizedPath
    .split("/")
    .map((part) => safeDecode(part).trim())
    .filter(Boolean);

  const depth = segments.length;
  const rawWords = segments
    .flatMap((seg) => seg.split(/[-_.\s+]+/))
    .map((w) => w.replace(/[^a-zA-Z0-9\u0900-\u097F\u0A80-\u0AFF]/g, ""))
    .filter(Boolean);

  const tokens = rawWords.slice(0, 8);
  const numbers = tokens.filter((t) => /^\d+$/.test(t));

  const breadcrumbParts = segments.map((seg) =>
    seg
      .split(/[-_.\s+]+/)
      .filter(Boolean)
      .map(toTitleWord)
      .join(" "),
  );
  const breadcrumb =
    breadcrumbParts.length > 0 ? breadcrumbParts.join(" -> ") : "Pipal Lane Gate";

  const seed = hashPathname(normalizedPath);
  const weightGrams = 14 + (seed % 467); // 14g - 480g deterministic per path
  const zoneLetters = ["A", "B", "C", "D", "E", "P"];
  const zoneCode = `ZONE-${zoneLetters[seed % zoneLetters.length]}${Math.max(1, depth)}`;
  const slipNumber = `SLIP-${String((seed % 8999) + 1000)}`;

  const primaryToken =
    tokens.find((t) => !/^\d+$/.test(t)) ?? tokens[0] ?? "mystery parcel";
  const secondaryToken =
    tokens.length > 1 ? tokens[tokens.length - 1] : primaryToken;
  const primaryLabel = primaryToken.toLowerCase();
  const secondaryLabel = secondaryToken.toLowerCase();
  const floorNum = depth;
  const routeNumberTag = numbers[0] ? `#${numbers[0]}` : null;

  if (locale === "hi") {
    const headline =
      depth >= 3
        ? `${floorNum} स्तरीय पता • ${zoneCode} • ${weightGrams}g`
        : `${zoneCode} • ${weightGrams}g पार्सल जाँच`;

    let note: string;
    if (depth >= 3) {
      note = routeNumberTag
        ? `यह ${weightGrams}g पार्सल "${breadcrumb}" (${floorNum} मंज़िल अंदर, क्रमांक ${routeNumberTag}) की किसी अनजानी गली में अटक गया। "${secondaryLabel}" नाम की कोई पेटी पीपल लेन में नहीं मिली।`
        : `यह ${weightGrams}g का लिफ़ाफ़ा "${breadcrumb}" (${floorNum} स्तर गहरा) की बंद सीढ़ियों से लौटा है — "${secondaryLabel}" नाम का कोई डाक बक्सा यहाँ दर्ज नहीं है।`;
    } else if (routeNumberTag) {
      note = `${weightGrams}g वजन का यह लिफ़ाफ़ा "${primaryLabel}" (${routeNumberTag}) ढूँढते हुए ${zoneCode} में भटक आया, जहाँ ऐसी कोई खिड़की नहीं है।`;
    } else {
      note = `हमारी छँटाई मेज़ ने ${weightGrams}g का "${primaryLabel}" लिफ़ाफ़ा दो बार जाँचा, पर पीपल लेन नक्शे पर "${breadcrumb}" नाम का कोई पता नहीं मिला।`;
    }

    return {
      normalizedPath,
      segments,
      depth,
      tokens,
      numbers,
      breadcrumb,
      weightGrams,
      zoneCode,
      slipNumber,
      headline,
      note,
    };
  }

  if (locale === "gu") {
    const headline =
      depth >= 3
        ? `${floorNum}-સ્તરીય સરનામું • ${zoneCode} • ${weightGrams}g`
        : `${zoneCode} • ${weightGrams}g પાર્સલ તપાસ`;

    let note: string;
    if (depth >= 3) {
      note = routeNumberTag
        ? `આ ${weightGrams}g નું પાર્સલ "${breadcrumb}" (${floorNum} માળ ઊંડે, નંબર ${routeNumberTag}) ની ભૂલભુલામણીમાંથી પાછું આવ્યું — "${secondaryLabel}" નામની કોઈ પેટી અહીં નથી.`
        : `આ ${weightGrams}g નું પરબીડિયું "${breadcrumb}" (${floorNum} સ્તર ઊંડે) સુધી જઈને અટકી ગયું — "${secondaryLabel}" નામનું ખાનું પીપળ લેનમાં નોંધાયેલું નથી.`;
    } else if (routeNumberTag) {
      note = `${weightGrams}g વજનનું આ પરબીડિયું "${primaryLabel}" (${routeNumberTag}) શોધતાં ${zoneCode} માં ભટકી પડ્યું, જ્યાં આવી કોઈ બારી જ નથી.`;
    } else {
      note = `અમારા છંટણી ટેબલે ${weightGrams}g નું "${primaryLabel}" પરબીડિયું બે વાર તપાસ્યું, પણ પીપળ લેનના નકશામાં "${breadcrumb}" નામનું કોઈ સરનામું મળ્યું નહીં.`;
    }

    return {
      normalizedPath,
      segments,
      depth,
      tokens,
      numbers,
      breadcrumb,
      weightGrams,
      zoneCode,
      slipNumber,
      headline,
      note,
    };
  }

  // English
  const headline =
    depth >= 3
      ? `${floorNum}-Floor Corridor • ${zoneCode} • ${weightGrams}g`
      : `${zoneCode} • ${weightGrams}g Weighing`;

  let note: string;
  if (depth >= 3) {
    note = routeNumberTag
      ? `Tracked ${floorNum} floors down "${breadcrumb}" (${routeNumberTag}). Our brass scale logged ${weightGrams}g, but the "${secondaryLabel}" pigeonhole does not exist on Pipal Lane.`
      : `Followed "${breadcrumb}" across ${floorNum} nested corridors (${weightGrams}g), yet the "${secondaryLabel}" cubbyhole vanished past the sorting loft.`;
  } else if (routeNumberTag) {
    note = `Weighed at ${weightGrams}g in ${zoneCode}: a courier looked everywhere for "${primaryLabel}" (${routeNumberTag}), yet Pipal Lane stops one lantern short.`;
  } else {
    note = `Our brass sorting tray weighed "${primaryLabel}" at ${weightGrams}g in ${zoneCode}, but "${breadcrumb}" isn't inked in any Pipal Lane directory.`;
  }

  return {
    normalizedPath,
    segments,
    depth,
    tokens,
    numbers,
    breadcrumb,
    weightGrams,
    zoneCode,
    slipNumber,
    headline,
    note,
  };
}

export function getProceduralChipSpeech({
  locale,
  visitCount,
  mood,
  telemetry,
}: {
  locale: Locale;
  visitCount: number;
  mood: "curious" | "delighted-stamp" | "shocked-repeat-visitor" | "proud-deputy";
  telemetry: ProceduralParcelTelemetry;
}): string {
  const tokenFocus =
    telemetry.tokens.length > 0
      ? telemetry.tokens.slice(0, 2).join(" ")
      : "this parcel";

  if (locale === "hi") {
    if (mood === "delighted-stamp") {
      return `खटाक! ${telemetry.weightGrams}g वाले "${tokenFocus}" लिफ़ाफ़े पर बढ़िया मुहर लगी — अब इसे पीतल के शूट में डालें!`;
    }
    if (visitCount >= 3) {
      return `तीन चक्कर! "${telemetry.breadcrumb}" (${telemetry.depth} स्तर) भी छान लिया — अब आप हमारे मानद डिप्टी पोस्टमास्टर हैं!`;
    }
    if (visitCount === 2) {
      return `अरे फिर भटक गए?! अभी "${tokenFocus}" (${telemetry.weightGrams}g) मेज़ पर आया है — जल्दी से मोहर तोड़कर रास्ता चुनें!`;
    }
    return `नमस्ते! ${telemetry.depth} स्तर गहराई वाला "${telemetry.breadcrumb}" (${telemetry.weightGrams}g) काउंटर 404 पर पहुँचा है — मोहर तोड़कर जाँचें।`;
  }

  if (locale === "gu") {
    if (mood === "delighted-stamp") {
      return `ખટાક! ${telemetry.weightGrams}g ના "${tokenFocus}" પરબીડિયા પર સરસ સ્ટેમ્પ લાગ્યો — હવે તેને પિત્તળના શૂટમાં સરકાવો!`;
    }
    if (visitCount >= 3) {
      return `ત્રણ ફેરા! "${telemetry.breadcrumb}" (${telemetry.depth} સ્તર) પણ તપાસી લીધું — હવે તમે અમારા માનદ ડેપ્યુટી પોસ્ટમાસ્ટર છો!`;
    }
    if (visitCount === 2) {
      return `અરે ફરી ભટકી ગયા?! હમણાં જ "${tokenFocus}" (${telemetry.weightGrams}g) ટેબલ પર આવ્યું છે — સીલ તોડીને રસ્તો પસંદ કરો!`;
    }
    return `નમસ્તે! ${telemetry.depth} સ્તર ઊંડું "${telemetry.breadcrumb}" (${telemetry.weightGrams}g) કાઉન્ટર 404 પર આવ્યું છે — મીણની સીલ તોડીને તપાસો.`;
  }

  // English
  if (mood === "delighted-stamp") {
    return `Thump! Clean ink on that ${telemetry.weightGrams}g "${tokenFocus}" envelope — slide it down the brass chute whenever ready!`;
  }
  if (visitCount >= 3) {
    return `Three detours — now tracking "${telemetry.breadcrumb}" (${telemetry.depth} floors)! By brass decree, you're Honorary Deputy Postmaster!`;
  }
  if (visitCount === 2) {
    return `Wait—back again?! That ${telemetry.weightGrams}g "${tokenFocus}" letter just dropped in — let's stamp and route it home!`;
  }
  return `Welcome to Counter 404! Logged "${telemetry.breadcrumb}" (${telemetry.depth} floor${telemetry.depth === 1 ? "" : "s"}, ${telemetry.weightGrams}g). Break the seal to inspect!`;
}
