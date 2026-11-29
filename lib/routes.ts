export type Locale = "en" | "hi" | "gu";

export interface SiteRoute {
  path: string;
  code: string;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  deskNote: Record<Locale, string>;
  keywords: string[];
}

export const SITE_ROUTES: SiteRoute[] = [
  {
    path: "/",
    code: "CL-001",
    title: {
      en: "Main Post Office",
      hi: "मुख्य डाकघर",
      gu: "મુખ્ય પોસ્ટ ઓફિસ",
    },
    subtitle: {
      en: "Clover Lane front counter, parcel drop & live address tester",
      hi: "क्लोवर लेन मुख्य काउंटर और पता जांच डेस्क",
      gu: "ક્લોવર લેન મુખ્ય કાઉન્ટર અને સરનામું ચકાસણી ડેસ્ક",
    },
    deskNote: {
      en: "Open daily from dawn till the ink dries.",
      hi: "हर सुबह से स्याही सूखने तक खुला।",
      gu: "સવારથી શાહી સુકાય ત્યાં સુધી ખુલ્લું.",
    },
    keywords: [
      "home",
      "main",
      "post",
      "office",
      "clover",
      "counter",
      "desk",
      "front",
      "index",
      "start",
    ],
  },
  {
    path: "/archive",
    code: "CL-042",
    title: {
      en: "Dead-Letter Ledger",
      hi: "गुमशुदा पत्र बही",
      gu: "ખોવાયેલા પત્રોની નોંધવહી",
    },
    subtitle: {
      en: "Surviving dispatches, misaddressed parcels & rescued notes",
      hi: "बचे हुए पत्र, भटके पार्सल और संभाले गए संदेश",
      gu: "બચેલા પત્રો, ભટકેલા પાર્સલ અને સચવાયેલી ચિઠ્ઠીઓ",
    },
    deskNote: {
      en: "Every stray envelope gets logged in pencil before sorting.",
      hi: "हर भटका लिफाफा छंटाई से पहले पेंसिल से दर्ज होता है।",
      gu: "દરેક ભટકેલું કવર વર્ગીકરણ પહેલાં પેન્સિલથી નોંધાય છે.",
    },
    keywords: [
      "archive",
      "archives",
      "ledger",
      "dead",
      "letter",
      "letters",
      "history",
      "log",
      "old",
      "returned",
      "dispatches",
    ],
  },
  {
    path: "/stamps",
    code: "CL-108",
    title: {
      en: "Stamp Cabinet",
      hi: "डाक टिकट संग्रह",
      gu: "ટપાલ ટિકિટ સંગ્રહ",
    },
    subtitle: {
      en: "Commemorative SVG postage editions & scalloped ink proofs",
      hi: "स्मारक डाक टिकट और स्ट्रॉबेरी स्याही के नमूने",
      gu: "સ્મારક ટપાલ ટિકિટો અને સ્ટ્રોબેરી શાહીના નમૂના",
    },
    deskNote: {
      en: "Perforated edges cut fresh with brass shears.",
      hi: "पीतल की कैंची से तराशे गए किनारे।",
      gu: "પિત્તળની કાતરથી કાપેલી કિનારીઓ.",
    },
    keywords: [
      "stamps",
      "stamp",
      "collection",
      "cabinet",
      "postage",
      "mint",
      "ink",
      "gallery",
      "commemorative",
      "svg",
    ],
  },
  {
    path: "/dispatch",
    code: "CL-204",
    title: {
      en: "Dispatch Directory",
      hi: "प्रेषण निर्देशिका",
      gu: "રવાનગી નિર્દેશિકા",
    },
    subtitle: {
      en: "Official street index, route lookup & parcel sorting tray",
      hi: "आधिकारिक मार्ग सूची और पार्सल खोज काउंटर",
      gu: "સત્તાવાર માર્ગ સૂચિ અને પાર્સલ શોધ કાઉન્ટર",
    },
    deskNote: {
      en: "Verify any Clover Lane address before sealing the flap.",
      hi: "लिफाफा बंद करने से पहले सही पता जांचें।",
      gu: "કવર બંધ કરતા પહેલા સાચું સરનામું ચકાસો.",
    },
    keywords: [
      "dispatch",
      "directory",
      "routes",
      "route",
      "parcel",
      "parcels",
      "lookup",
      "search",
      "track",
      "tracking",
      "map",
      "streets",
    ],
  },
];
