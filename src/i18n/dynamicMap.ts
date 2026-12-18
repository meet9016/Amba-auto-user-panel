import { Language } from "./types";

const PHRASE_MAP: Record<Exclude<Language, "en">, Record<string, string>> = {
  hi: {
    // Seeded Banners & Site Content
    "Certified Pre-Owned Cars & Bikes": "प्रमाणित पुरानी कारें और बाइक",
    "140-point inspected vehicles with verified documents and 100% free booking requests — zero deposits.":
      "सत्यापित दस्तावेज़ों और शून्य जमा के साथ 140-पॉइंट जांचे गए वाहन — 100% मुफ्त बुकिंग अनुरोध।",
    "Zero Booking Fee": "शून्य बुकिंग शुल्क",
    "Explore Cars": "कारें देखें",
    "Superbikes & Cruisers Ready to Ride": "सुपरबाइक और क्रूज़र राइड के लिए तैयार",
    "Handpicked low-mileage motorcycles with verified RC, insurance, and service records.":
      "सत्यापित आरसी, बीमा और सर्विस रिकॉर्ड के साथ चुनिंदा कम चली हुई मोटरसाइकिलें।",
    "Verified Two-Wheelers": "सत्यापित दोपहिया वाहन",
    "Browse Bikes": "बाइक देखें",
    "Every car and bike passes a 140-point mechanical & document verification check. Book any available vehicle completely free with zero deposit.":
      "हर कार और बाइक 140-पॉइंट मैकेनिकल और दस्तावेज़ सत्यापन जांच से गुजरती है। किसी भी उपलब्ध वाहन को शून्य जमा के साथ पूरी तरह मुफ्त बुक करें।",

    // Document types & titles
    RC: "आरसी",
    INSURANCE: "बीमा",
    INSPECTION: "निरीक्षण",
    PUC: "पीयूसी",
    INVOICE: "बिल",
    NOC: "एनओसी",
    "Original Registration Certificate (RC)": "मूल पंजीकरण प्रमाणपत्र (आरसी)",
    "Comprehensive Zero-Dep Insurance": "व्यापक ज़ीरो-डेप बीमा",
    "140-Point Certified Inspection Report": "140-पॉइंट प्रमाणित निरीक्षण रिपोर्ट",
    "RC Smart Card Verified": "आरसी स्मार्ट कार्ड सत्यापित",
    "Original Bike RC": "मूल बाइक आरसी",

    // Spec keys
    Engine: "इंजन",
    Power: "पावर",
    Torque: "टॉर्क",
    Seating: "सीटिंग",
    BodyType: "बॉडी टाइप",
    InsuranceValidTill: "बीमा वैधता",
    Mileage: "माइलेज",
    Drivetrain: "ड्राइवट्रेन",
    Brakes: "ब्रेक्स",
    Gearbox: "गियरबॉक्स",

    // Common Brands & Cities
    Hyundai: "हुंडई",
    Honda: "होंडा",
    Tata: "टाटा",
    Mahindra: "महिंद्रा",
    "Maruti Suzuki": "मारुति सुज़ुकी",
    "Royal Enfield": "रॉयल एनफील्ड",
    Yamaha: "यामाहा",
    KTM: "केटीएम",
    Mumbai: "मुंबई",
    Pune: "पुणे",
    Bengaluru: "बेंगलुरु",
    Delhi: "दिल्ली",
    Ahmedabad: "अहमदाबाद",
    Surat: "सूरत",
  },
  kn: {
    // Seeded Banners & Site Content
    "Certified Pre-Owned Cars & Bikes": "ಪ್ರಮಾಣೀಕೃತ ಬಳಸಿದ ಕಾರುಗಳು ಮತ್ತು ಬೈಕ್‌ಗಳು",
    "140-point inspected vehicles with verified documents and 100% free booking requests — zero deposits.":
      "ಪರಿಶೀಲಿಸಿದ ದಾಖಲೆಗಳೊಂದಿಗೆ 140-ಪಾಯಿಂಟ್ ತಪಾಸಣೆ ಮಾಡಿದ ವಾಹನಗಳು ಮತ್ತು 100% ಉಚಿತ ಬುಕಿಂಗ್ ವಿನಂತಿಗಳು — ಶೂನ್ಯ ಠೇವಣಿ.",
    "Zero Booking Fee": "ಶೂನ್ಯ ಬುಕಿಂಗ್ ಶುಲ್ಕ",
    "Explore Cars": "ಕಾರುಗಳನ್ನು ನೋಡಿ",
    "Superbikes & Cruisers Ready to Ride": "ಸೂಪರ್‌ಬೈಕ್‌ಗಳು ಮತ್ತು ಕ್ರೂಸರ್‌ಗಳು ಸವಾರಿಗೆ ಸಿದ್ಧ",
    "Handpicked low-mileage motorcycles with verified RC, insurance, and service records.":
      "ಪರಿಶೀಲಿಸಿದ ಆರ್‌ಸಿ, ವಿಮೆ ಮತ್ತು ಸರ್ವಿಸ್ ದಾಖಲೆಗಳೊಂದಿಗೆ ಆಯ್ದ ಕಡಿಮೆ ಓಡಿದ ಮೋಟಾರ್‌ಸೈಕಲ್‌ಗಳು.",
    "Verified Two-Wheelers": "ಪರಿಶೀಲಿಸಿದ ದ್ವಿಚಕ್ರ ವಾಹನಗಳು",
    "Browse Bikes": "ಬೈಕ್‌ಗಳನ್ನು ನೋಡಿ",
    "Every car and bike passes a 140-point mechanical & document verification check. Book any available vehicle completely free with zero deposit.":
      "ಪ್ರತಿ ಕಾರು ಮತ್ತು ಬೈಕ್ 140-ಪಾಯಿಂಟ್ ಮೆಕ್ಯಾನಿಕಲ್ ಮತ್ತು ದಾಖಲೆ ಪರಿಶೀಲನೆ ಪಾಸ್ ಮಾಡುತ್ತದೆ. ಶೂನ್ಯ ಠೇವಣಿಯೊಂದಿಗೆ ಯಾವುದೇ ಲಭ್ಯವಿರುವ ವಾಹನವನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ಉಚಿತವಾಗಿ ಬುಕ್ ಮಾಡಿ.",

    // Document types & titles
    RC: "ಆರ್‌ಸಿ",
    INSURANCE: "ವಿಮೆ",
    INSPECTION: "ತಪಾಸಣೆ",
    PUC: "ಪಿಯುಸಿ",
    INVOICE: "ಇನ್‌ವಾಯ್ಸ್",
    NOC: "ಎನ್‌ಒಸಿ",
    "Original Registration Certificate (RC)": "ಮೂಲ ನೋಂದಣಿ ಪ್ರಮಾಣಪತ್ರ (ಆರ್‌ಸಿ)",
    "Comprehensive Zero-Dep Insurance": "ಸಮಗ್ರ ಶೂನ್ಯ-ಡೆಪ್ ವಿಮೆ",
    "140-Point Certified Inspection Report": "140-ಪಾಯಿಂಟ್ ಪ್ರಮಾಣೀಕೃತ ತಪಾಸಣೆ ವರದಿ",
    "RC Smart Card Verified": "ಆರ್‌ಸಿ ಸ್ಮಾರ್ಟ್ ಕಾರ್ಡ್ ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
    "Original Bike RC": "ಮೂಲ ಬೈಕ್ ಆರ್‌ಸಿ",

    // Spec keys
    Engine: "ಎಂಜಿನ್",
    Power: "ಶಕ್ತಿ",
    Torque: "ಟಾರ್ಕ್",
    Seating: "ಆಸನ ಸಾಮರ್ಥ್ಯ",
    BodyType: "ಬಾಡಿ ಪ್ರಕಾರ",
    InsuranceValidTill: "ವಿಮೆ ಮಾನ್ಯತೆ",
    Mileage: "ಮೈಲೇಜ್",
    Drivetrain: "ಡ್ರೈವ್‌ಟ್ರೇನ್",
    Brakes: "ಬ್ರೇಕ್‌ಗಳು",
    Gearbox: "ಗೇರ್‌ಬಾಕ್ಸ್",

    // Common Brands & Cities
    Hyundai: "ಹ್ಯುಂಡೈ",
    Honda: "ಹೋಂಡಾ",
    Tata: "ಟಾಟಾ",
    Mahindra: "ಮಹೀಂದ್ರಾ",
    "Maruti Suzuki": "ಮಾರುತಿ ಸುಜುಕಿ",
    "Royal Enfield": "ರಾಯಲ್ ಎನ್‌ಫೀಲ್ಡ್",
    Yamaha: "ಯಮಹಾ",
    KTM: "ಕೆಟಿಎಂ",
    Mumbai: "ಮುಂಬೈ",
    Pune: "ಪುಣೆ",
    Bengaluru: "ಬೆಂಗಳೂರು",
    Delhi: "ದೆಹಲಿ",
    Ahmedabad: "ಅಹಮದಾಬಾದ್",
    Surat: "ಸೂರತ್",
  },
};

export function getInstantTranslation(text: string, lang: Language): string | null {
  if (lang === "en") return text;
  const trimmed = text.trim();
  if (!trimmed) return text;
  const direct = PHRASE_MAP[lang][trimmed];
  if (direct) return direct;

  // Skip pure numbers, codes (CAR-1001, BK-2026-1001, AUC-...), registration plates, emails, phones
  if (
    /^[\d\s.,₹+\-:/()%•]+$/.test(trimmed) ||
    /^(CAR|BIK|BK|AUC)-\d+/i.test(trimmed) ||
    /^[A-Z]{2}\d{1,2}[A-Z]{0,3}\d{3,4}$/i.test(trimmed) ||
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
  ) {
    return trimmed;
  }

  return null;
}
