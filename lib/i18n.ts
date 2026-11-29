import type { Locale } from "./routes";

export interface Dictionary {
  brandName: string;
  brandTag: string;
  soundMuted: string;
  soundReady: string;
  soundToggleTitle: string;
  offlineBadge: string;
  counterStatus: string;
  // 404 Page
  stampBadge: string;
  httpStatusLine: string;
  postOfficeTag: string;
  matchLabel: string;
  returnedLabel: string;
  toLabel: string;
  headline: string;
  body: string;
  forwardingLabel: string;
  forwardingHint: string;
  noGuessHint: string;
  openSuggested: string;
  searchLabel: string;
  searchPlaceholder: string;
  noSearchResults: string;
  walkBackPrimary: string;
  stepBackFallback: string;
  s02SlotLabel: string;
  s02SlotTitle: string;
  s02SlotBody: string;
  deskStripTitle: string;
  deskStripTip: string;
  deskStripEnableSound: string;
  deskStripSoundActive: string;
  deskStripPostmark: string;
  // Stamps Page
  stampSavedUnit: string;
  stampMainBtn: string;
  stampTestBtn: string;
  // Home
  homeEyebrow: string;
  homeHeading: string;
  homeLead: string;
  testHeading: string;
  testSubheading: string;
  testPlaceholder: string;
  testButton: string;
  directoryHeading: string;
}

export const DICTIONARY: Record<Locale, Dictionary> = {
  en: {
    brandName: "Pipal & Stamp",
    brandTag: "Counter 404",
    soundMuted: "Sound: Off",
    soundReady: "Sound: On",
    soundToggleTitle: "Toggle synthesized tactile post-desk sound effects",
    offlineBadge: "Offline Post Mode — Carrier Pigeon Active",
    counterStatus: "POCKET POST DESK OPEN",
    stampBadge: "404 • ADDRESS MISSING",
    httpStatusLine: "HTTP STATUS: 404 NOT FOUND • DESK PPL-404",
    postOfficeTag: "PIPAL LANE POST",
    matchLabel: "match",
    returnedLabel: "RETURNED TO SENDER — PIPAL LANE",
    toLabel: "Addressed To:",
    headline: "This street isn't on Pipal Lane.",
    body: "Our sorting clerk checked every cubbyhole twice, and that address doesn't exist in the Pipal & Stamp registry. Your envelope was returned safely to Counter 404 instead of getting lost in the rain.",
    forwardingLabel: "Pencilled Forwarding Suggestion",
    forwardingHint: "Closest matching route from our ledger:",
    noGuessHint: "No close street name matched — browse the verified directory below or head back to the Main Post Office.",
    openSuggested: "Forward to",
    searchLabel: "Instant Route Directory",
    searchPlaceholder: "Search real pages (e.g. archive, stamps, dispatch)...",
    noSearchResults: "No Pipal Lane desks match that filter.",
    walkBackPrimary: "Walk back to Main Post Office (/)",
    stepBackFallback: "Step Back",
    s02SlotLabel: "SORTING TRAY STAGE • S02 READY",
    s02SlotTitle: "Postmaster Chip's Desk",
    s02SlotBody: "Reserved inspection mat for envelope flap-lift, rubber-stamp ink press, and Chip's sorting animations.",
    deskStripTitle: "Desk Dispatch Corner",
    deskStripTip: "Tip: Break the wax seal, click the envelope anywhere to thump strawberry ink, then drop it down the chute.",
    deskStripEnableSound: "Turn Desk Sound On",
    deskStripSoundActive: "Warm Ink Foley Active",
    deskStripPostmark: "COUNTER 404 • LIVE PRESS",
    stampSavedUnit: "SAVED",
    stampMainBtn: "Main Post Office",
    stampTestBtn: "Test /moon-cheese",
    homeEyebrow: "PIPAL LANE MAIN POST OFFICE • COUNTER 01",
    homeHeading: "Warm paper, crisp ink, and zero lost travellers.",
    homeLead: "Welcome to the Pocket Dead-Letter Desk. Explore our surviving dispatches, inspect commemorative stamps, or send a deliberately mistyped letter to test our real HTTP 404 recovery counter.",
    testHeading: "Test a Broken Address",
    testSubheading: "Send a stray envelope to any nonexistent route — the server responds with a genuine HTTP 404 status and lands you at Counter 404.",
    testPlaceholder: "/moon-cheese",
    testButton: "Dispatch Broken Address",
    directoryHeading: "Verified Pipal Lane Counters",
  },
  hi: {
    brandName: "पीपल और स्टाम्प",
    brandTag: "काउंटर 404",
    soundMuted: "ध्वनि: बंद",
    soundReady: "ध्वनि: चालू",
    soundToggleTitle: "डाक डेस्क की हल्की ध्वनि चालू या बंद करें",
    offlineBadge: "ऑफ़लाइन डाक मोड — संदेशवाहक कबूतर सक्रिय",
    counterStatus: "डाक डेस्क खुला है",
    stampBadge: "404 • पता अनुपलब्ध",
    httpStatusLine: "HTTP स्थिति: 404 नहीं मिला • डेस्क PPL-404",
    postOfficeTag: "पीपल लेन डाकघर",
    matchLabel: "मिलान",
    returnedLabel: "प्रेषक को वापस — पीपल लेन",
    toLabel: "लिखा पता:",
    headline: "यह गली पीपल लेन में नहीं मिली।",
    body: "हमारे डाक बाबू ने हर खाना दो बार जाँचा, पर यह पता पीपल और स्टाम्प की बही में दर्ज नहीं है। आपका लिफ़ाफ़ा बारिश में खोने के बजाय सुरक्षित काउंटर 404 पर लौट आया है।",
    forwardingLabel: "पेंसिल से सुझाया गया सही पता",
    forwardingHint: "हमारी बही से सबसे मिलता-जुलता रास्ता:",
    noGuessHint: "कोई सीधा मिलान नहीं मिला — नीचे दी सूची देखें या मुख्य डाकघर लौटें।",
    openSuggested: "आगे भेजें:",
    searchLabel: "तुरंत मार्ग खोज",
    searchPlaceholder: "सही पेज खोजें (जैसे archive, stamps, dispatch)...",
    noSearchResults: "इस खोज से कोई डाक काउंटर नहीं मिला।",
    walkBackPrimary: "मुख्य डाकघर लौटें (/)",
    stepBackFallback: "पीछे जाएं",
    s02SlotLabel: "छंटाई ट्रे • S02 के लिए तैयार",
    s02SlotTitle: "पोस्टमास्टर चिप की मेज",
    s02SlotBody: "लिफाफा खोलने, रबर स्टाम्प और चिप के एनीमेशन के लिए सुरक्षित स्थान।",
    deskStripTitle: "डेस्क प्रेषण कोना",
    deskStripTip: "सुझाव: मोम की मुहर तोड़ें, लिफ़ाफ़े पर कहीं भी क्लिक करके मुहर लगाएँ, फिर बचाव शूट में डालें।",
    deskStripEnableSound: "डेस्क ध्वनि चालू करें",
    deskStripSoundActive: "स्याही व मुहर ध्वनि चालू",
    deskStripPostmark: "काउंटर 404 • लाइव प्रेस",
    stampSavedUnit: "सहेजे गए",
    stampMainBtn: "मुख्य डाकघर",
    stampTestBtn: "/moon-cheese जाँचें",
    homeEyebrow: "पीपल लेन मुख्य डाकघर • काउंटर 01",
    homeHeading: "गरम कागज, गहरी स्याही, और हर यात्री का सही ठिकाना।",
    homeLead: "पॉकेट डेड-लेटर डेस्क में आपका स्वागत है। बची हुई चिट्ठियाँ देखें, डाक टिकट निहारें, या असली HTTP 404 जांचने के लिए कोई गलत पता भेजें।",
    testHeading: "गलत पता जांचें",
    testSubheading: "किसी अनजाने पते पर पत्र भेजें — सर्वर असली HTTP 404 के साथ काउंटर 404 दिखाएगा।",
    testPlaceholder: "/moon-cheese",
    testButton: "गलत पता भेजें",
    directoryHeading: "पीपल लेन के सत्यापित काउंटर",
  },
  gu: {
    brandName: "પીપળ અને સ્ટેમ્પ",
    brandTag: "કાઉન્ટર 404",
    soundMuted: "અવાજ: બંધ",
    soundReady: "અવાજ: ચાલુ",
    soundToggleTitle: "ટપાલ ડેસ્કના અવાજ ચાલુ અથવા બંધ કરો",
    offlineBadge: "ઑફલાઇન પોસ્ટ મોડ — સંદેશવાહક કબૂતર સક્રિય",
    counterStatus: "પોસ્ટ ડેસ્ક ખુલ્લું છે",
    stampBadge: "404 • સરનામું અજાણ્યું",
    httpStatusLine: "HTTP સ્થિતિ: 404 મળ્યું નથી • ડેસ્ક PPL-404",
    postOfficeTag: "પીપળ લેન પોસ્ટ",
    matchLabel: "મેળ",
    returnedLabel: "મોકલનારને પરત — પીપળ લેન",
    toLabel: "લખેલું સરનામું:",
    headline: "આ શેરી પીપળ લેન પર મળી નથી.",
    body: "અમારા ટપાલ કારકુને દરેક ખાનું બે વાર તપાસ્યું, પરંતુ આ સરનામું પીપળ અને સ્ટેમ્પની નોંધવહીમાં નથી. તમારું કવર ખોવાઈ જવાને બદલે સલામત રીતે કાઉન્ટર 404 પર પાછું આવ્યું છે.",
    forwardingLabel: "પેન્સિલથી સૂચવેલો નજીકનો માર્ગ",
    forwardingHint: "અમારી નોંધવહી મુજબ સૌથી નજીકનું સરનામું:",
    noGuessHint: "કોઈ સીધો મેળ મળ્યો નથી — નીચેની સૂચિ જુઓ અથવા મુખ્ય પોસ્ટ ઓફિસ પર જાઓ.",
    openSuggested: "અહીં મોકલો:",
    searchLabel: "ઝડપી માર્ગ શોધ",
    searchPlaceholder: "સાચા પાનાં શોધો (દા.ત. archive, stamps, dispatch)...",
    noSearchResults: "આ શોધ માટે કોઈ કાઉન્ટર મળ્યું નથી.",
    walkBackPrimary: "મુખ્ય પોસ્ટ ઓફિસ પર પાછા જાઓ (/)",
    stepBackFallback: "પાછા જાઓ",
    s02SlotLabel: "વર્ગીકરણ ટ્રે • S02 માટે તૈયાર",
    s02SlotTitle: "પોસ્ટમાસ્ટર ચિપનું ટેબલ",
    s02SlotBody: "કવર ખોલવા, રબર સ્ટેમ્પ અને ચિપના એનિમેશન માટે આરક્ષિત જગ્યા.",
    deskStripTitle: "ડેસ્ક રવાનગી ખૂણો",
    deskStripTip: "સૂચન: મીણની સીલ તોડો, પરબીડિયા પર ગમે ત્યાં ક્લિક કરીને સ્ટેમ્પ લગાવો અને પછી બચાવ શૂટમાં મૂકો.",
    deskStripEnableSound: "ડેસ્ક અવાજ ચાલુ કરો",
    deskStripSoundActive: "શાહી અને સ્ટેમ્પ અવાજ ચાલુ",
    deskStripPostmark: "કાઉન્ટર 404 • લાઇવ પ્રેસ",
    stampSavedUnit: "સાચવેલ",
    stampMainBtn: "મુખ્ય પોસ્ટ ઓફિસ",
    stampTestBtn: "/moon-cheese તપાસો",
    homeEyebrow: "પીપળ લેન મુખ્ય પોસ્ટ ઓફિસ • કાઉન્ટર 01",
    homeHeading: "હૂંફાળો કાગળ, સ્પષ્ટ શાહી અને દરેક મુસાફરનો સાચો રસ્તો.",
    homeLead: "પોકેટ ડેડ-લેટર ડેસ્કમાં આપનું સ્વાગત છે. જૂના પત્રો જુઓ, ટપાલ ટિકિટો નિહાળો અથવા સાચો HTTP 404 ચકાસવા ખોટું સરનામું મોકલો.",
    testHeading: "ખોટું સરનામું ચકાસો",
    testSubheading: "અજાણ્યા સરનામે પત્ર મોકલો — સર્વર સાચો HTTP 404 આપી કાઉન્ટર 404 બતાવશે.",
    testPlaceholder: "/moon-cheese",
    testButton: "ખોટું સરનામું મોકલો",
    directoryHeading: "પીપળ લેનના માન્ય કાઉન્ટરો",
  },
};
