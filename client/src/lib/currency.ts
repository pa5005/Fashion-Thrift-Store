export type CurrencyCode = "JOD" | "SAR" | "AED" | "KWD" | "BHD" | "OMR" | "QAR" | "USD";

export interface Currency {
  code: CurrencyCode;
  nameEn: string;
  nameAr: string;
  symbol: string;
  symbolAr: string;
  rate: number;
  country: string;
  countryCode: string;
}

export const currencies: Record<CurrencyCode, Currency> = {
  JOD: {
    code: "JOD",
    nameEn: "Jordanian Dinar",
    nameAr: "دينار أردني",
    symbol: "JOD",
    symbolAr: "دينار",
    rate: 1,
    country: "Jordan",
    countryCode: "JO",
  },
  SAR: {
    code: "SAR",
    nameEn: "Saudi Riyal",
    nameAr: "ريال سعودي",
    symbol: "SAR",
    symbolAr: "ريال",
    rate: 5.29,
    country: "Saudi Arabia",
    countryCode: "SA",
  },
  AED: {
    code: "AED",
    nameEn: "UAE Dirham",
    nameAr: "درهم إماراتي",
    symbol: "AED",
    symbolAr: "درهم",
    rate: 5.19,
    country: "United Arab Emirates",
    countryCode: "AE",
  },
  KWD: {
    code: "KWD",
    nameEn: "Kuwaiti Dinar",
    nameAr: "دينار كويتي",
    symbol: "KWD",
    symbolAr: "دينار",
    rate: 0.43,
    country: "Kuwait",
    countryCode: "KW",
  },
  BHD: {
    code: "BHD",
    nameEn: "Bahraini Dinar",
    nameAr: "دينار بحريني",
    symbol: "BHD",
    symbolAr: "دينار",
    rate: 0.53,
    country: "Bahrain",
    countryCode: "BH",
  },
  OMR: {
    code: "OMR",
    nameEn: "Omani Rial",
    nameAr: "ريال عماني",
    symbol: "OMR",
    symbolAr: "ريال",
    rate: 0.54,
    country: "Oman",
    countryCode: "OM",
  },
  QAR: {
    code: "QAR",
    nameEn: "Qatari Riyal",
    nameAr: "ريال قطري",
    symbol: "QAR",
    symbolAr: "ريال",
    rate: 5.14,
    country: "Qatar",
    countryCode: "QA",
  },
  USD: {
    code: "USD",
    nameEn: "US Dollar",
    nameAr: "دولار أمريكي",
    symbol: "$",
    symbolAr: "دولار",
    rate: 1.41,
    country: "United States",
    countryCode: "US",
  },
};

export const countryToCurrency: Record<string, CurrencyCode> = {
  JO: "JOD",
  SA: "SAR",
  AE: "AED",
  KW: "KWD",
  BH: "BHD",
  OM: "OMR",
  QA: "QAR",
  US: "USD",
  PS: "JOD",
  IQ: "USD",
  EG: "USD",
  LB: "USD",
  SY: "USD",
};

export function convertPrice(priceInJOD: number, toCurrency: CurrencyCode): number {
  const rate = currencies[toCurrency].rate;
  return Math.round(priceInJOD * rate * 100) / 100;
}

export function formatPrice(price: number, currency: CurrencyCode, language: "ar" | "en"): string {
  const curr = currencies[currency];
  const formattedNumber = price.toLocaleString(language === "ar" ? "ar-EG" : "en-US", {
    minimumFractionDigits: currency === "KWD" || currency === "BHD" || currency === "OMR" ? 3 : 2,
    maximumFractionDigits: currency === "KWD" || currency === "BHD" || currency === "OMR" ? 3 : 2,
  });
  
  if (language === "ar") {
    return `${formattedNumber} ${curr.symbolAr}`;
  }
  return `${formattedNumber} ${curr.symbol}`;
}

export function getCurrencySymbol(currency: CurrencyCode, language: "ar" | "en"): string {
  const curr = currencies[currency];
  return language === "ar" ? curr.symbolAr : curr.symbol;
}

export async function detectCountryFromIP(): Promise<string> {
  try {
    const response = await fetch("https://ipapi.co/json/", { 
      signal: AbortSignal.timeout(5000) 
    });
    if (!response.ok) throw new Error("Failed to fetch location");
    const data = await response.json();
    return data.country_code || "JO";
  } catch (error) {
    console.warn("Could not detect country, defaulting to Jordan:", error);
    return "JO";
  }
}

export function getCurrencyForCountry(countryCode: string): CurrencyCode {
  return countryToCurrency[countryCode] || "JOD";
}
