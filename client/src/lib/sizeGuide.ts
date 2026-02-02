// Smart Size Conversion and Guide System

// Size conversion tables
export const womenClothingSizeConversion = [
  { standard: "XS", eu: "EU 32", uk: "UK 4", us: "US 0", bust: "76-80", waist: "58-62", hips: "84-88" },
  { standard: "XS", eu: "EU 34", uk: "UK 6", us: "US 2", bust: "80-84", waist: "62-66", hips: "88-92" },
  { standard: "S", eu: "EU 36", uk: "UK 8", us: "US 4", bust: "84-88", waist: "66-70", hips: "92-96" },
  { standard: "S", eu: "EU 38", uk: "UK 10", us: "US 6", bust: "88-92", waist: "70-74", hips: "96-100" },
  { standard: "M", eu: "EU 40", uk: "UK 12", us: "US 8", bust: "92-96", waist: "74-78", hips: "100-104" },
  { standard: "M", eu: "EU 42", uk: "UK 14", us: "US 10", bust: "96-100", waist: "78-82", hips: "104-108" },
  { standard: "L", eu: "EU 44", uk: "UK 16", us: "US 12", bust: "100-104", waist: "82-86", hips: "108-112" },
  { standard: "L", eu: "EU 46", uk: "UK 18", us: "US 14", bust: "104-108", waist: "86-90", hips: "112-116" },
  { standard: "XL", eu: "EU 48", uk: "UK 20", us: "US 16", bust: "108-114", waist: "90-96", hips: "116-122" },
  { standard: "XXL", eu: "EU 50", uk: "UK 22", us: "US 18", bust: "114-120", waist: "96-102", hips: "122-128" },
  { standard: "3XL", eu: "EU 52", uk: "UK 24", us: "US 20", bust: "120-126", waist: "102-108", hips: "128-134" },
];

export const menClothingSizeConversion = [
  { standard: "XS", eu: "EU 44", uk: "UK 34", us: "US 34", chest: "86-90", waist: "72-76", hips: "86-90" },
  { standard: "S", eu: "EU 46", uk: "UK 36", us: "US 36", chest: "90-94", waist: "76-80", hips: "90-94" },
  { standard: "S", eu: "EU 48", uk: "UK 38", us: "US 38", chest: "94-98", waist: "80-84", hips: "94-98" },
  { standard: "M", eu: "EU 50", uk: "UK 40", us: "US 40", chest: "98-102", waist: "84-88", hips: "98-102" },
  { standard: "M", eu: "EU 52", uk: "UK 42", us: "US 42", chest: "102-106", waist: "88-92", hips: "102-106" },
  { standard: "L", eu: "EU 54", uk: "UK 44", us: "US 44", chest: "106-110", waist: "92-96", hips: "106-110" },
  { standard: "L", eu: "EU 56", uk: "UK 46", us: "US 46", chest: "110-114", waist: "96-100", hips: "110-114" },
  { standard: "XL", eu: "EU 58", uk: "UK 48", us: "US 48", chest: "114-118", waist: "100-104", hips: "114-118" },
  { standard: "XXL", eu: "EU 60", uk: "UK 50", us: "US 50", chest: "118-124", waist: "104-110", hips: "118-124" },
  { standard: "3XL", eu: "EU 62", uk: "UK 52", us: "US 52", chest: "124-130", waist: "110-116", hips: "124-130" },
  { standard: "4XL", eu: "EU 64", uk: "UK 54", us: "US 54", chest: "130-136", waist: "116-122", hips: "130-136" },
];

export const womenShoeSizeConversion = [
  { eu: "EU 35", uk: "UK 2", us: "US 4", cm: "22.0" },
  { eu: "EU 35.5", uk: "UK 2.5", us: "US 4.5", cm: "22.5" },
  { eu: "EU 36", uk: "UK 3", us: "US 5", cm: "23.0" },
  { eu: "EU 36.5", uk: "UK 3.5", us: "US 5.5", cm: "23.5" },
  { eu: "EU 37", uk: "UK 4", us: "US 6", cm: "24.0" },
  { eu: "EU 37.5", uk: "UK 4.5", us: "US 6.5", cm: "24.5" },
  { eu: "EU 38", uk: "UK 5", us: "US 7", cm: "25.0" },
  { eu: "EU 38.5", uk: "UK 5.5", us: "US 7.5", cm: "25.5" },
  { eu: "EU 39", uk: "UK 6", us: "US 8", cm: "26.0" },
  { eu: "EU 40", uk: "UK 6.5", us: "US 8.5", cm: "26.5" },
  { eu: "EU 41", uk: "UK 7", us: "US 9", cm: "27.0" },
  { eu: "EU 42", uk: "UK 8", us: "US 10", cm: "27.5" },
];

export const menShoeSizeConversion = [
  { eu: "EU 39", uk: "UK 5", us: "US 6", cm: "24.5" },
  { eu: "EU 40", uk: "UK 6", us: "US 7", cm: "25.5" },
  { eu: "EU 41", uk: "UK 7", us: "US 8", cm: "26.0" },
  { eu: "EU 42", uk: "UK 8", us: "US 9", cm: "27.0" },
  { eu: "EU 43", uk: "UK 9", us: "US 10", cm: "28.0" },
  { eu: "EU 44", uk: "UK 10", us: "US 11", cm: "29.0" },
  { eu: "EU 45", uk: "UK 11", us: "US 12", cm: "29.5" },
  { eu: "EU 46", uk: "UK 12", us: "US 13", cm: "30.5" },
  { eu: "EU 47", uk: "UK 13", us: "US 14", cm: "31.0" },
  { eu: "EU 48", uk: "UK 14", us: "US 15", cm: "32.0" },
];

// Pants size conversion (waist in inches)
export const pantsSizeConversion = [
  { size: "28", waistCm: "71", hipsCm: "88-92" },
  { size: "30", waistCm: "76", hipsCm: "92-96" },
  { size: "32", waistCm: "81", hipsCm: "96-100" },
  { size: "34", waistCm: "86", hipsCm: "100-104" },
  { size: "36", waistCm: "91", hipsCm: "104-108" },
  { size: "38", waistCm: "96", hipsCm: "108-112" },
  { size: "40", waistCm: "101", hipsCm: "112-116" },
  { size: "42", waistCm: "106", hipsCm: "116-120" },
  { size: "44", waistCm: "111", hipsCm: "120-124" },
];

// Find equivalent sizes
export function findEquivalentSizes(size: string, gender: "men" | "women"): { eu?: string; uk?: string; us?: string; standard?: string } | null {
  const table = gender === "women" ? womenClothingSizeConversion : menClothingSizeConversion;
  
  // Check if it's a standard size
  const byStandard = table.find(row => row.standard === size);
  if (byStandard) return byStandard;
  
  // Check EU
  const byEU = table.find(row => row.eu === size);
  if (byEU) return byEU;
  
  // Check UK
  const byUK = table.find(row => row.uk === size);
  if (byUK) return byUK;
  
  // Check US
  const byUS = table.find(row => row.us === size);
  if (byUS) return byUS;
  
  return null;
}

// Find shoe size equivalents
export function findShoeEquivalent(size: string, gender: "men" | "women"): { eu?: string; uk?: string; us?: string; cm?: string } | null {
  const table = gender === "women" ? womenShoeSizeConversion : menShoeSizeConversion;
  
  const byEU = table.find(row => row.eu === size);
  if (byEU) return byEU;
  
  const byUK = table.find(row => row.uk === size);
  if (byUK) return byUK;
  
  const byUS = table.find(row => row.us === size);
  if (byUS) return byUS;
  
  return null;
}

// Determine size type from size string
export function getSizeType(size: string): "standard" | "eu" | "uk" | "us" | "number" | "shoes" {
  if (size.startsWith("EU ")) {
    // Check if it's a shoe size (35-48 for clothing is unusual)
    const num = parseInt(size.replace("EU ", ""));
    if (num >= 35 && num <= 48) return "shoes";
    return "eu";
  }
  if (size.startsWith("UK ")) {
    // Check if it contains decimal (shoe sizes)
    if (size.includes(".")) return "shoes";
    const num = parseInt(size.replace("UK ", ""));
    if (num <= 14) return "shoes";
    return "uk";
  }
  if (size.startsWith("US ")) {
    const num = parseInt(size.replace("US ", ""));
    if (num <= 15) return "shoes";
    return "us";
  }
  if (/^\d+$/.test(size)) return "number";
  return "standard";
}

// Get size info with all conversions for display
export function getSizeDisplayInfo(size: string, category: string): {
  size: string;
  equivalents: string[];
  measurements?: string;
} {
  const gender = category === "women" ? "women" : "men";
  const sizeType = getSizeType(size);
  
  if (sizeType === "shoes") {
    const equiv = findShoeEquivalent(size, gender);
    if (equiv) {
      const equivalents = [];
      if (equiv.eu && equiv.eu !== size) equivalents.push(equiv.eu);
      if (equiv.uk && equiv.uk !== size) equivalents.push(equiv.uk);
      if (equiv.us && equiv.us !== size) equivalents.push(equiv.us);
      return {
        size,
        equivalents,
        measurements: equiv.cm ? `${equiv.cm} سم` : undefined
      };
    }
  } else {
    const equiv = findEquivalentSizes(size, gender);
    if (equiv) {
      const equivalents = [];
      if (equiv.standard && equiv.standard !== size) equivalents.push(equiv.standard);
      if (equiv.eu && equiv.eu !== size) equivalents.push(equiv.eu);
      if (equiv.uk && equiv.uk !== size) equivalents.push(equiv.uk);
      if (equiv.us && equiv.us !== size) equivalents.push(equiv.us);
      return {
        size,
        equivalents,
      };
    }
  }
  
  // For number sizes (pants)
  if (sizeType === "number") {
    const pantsInfo = pantsSizeConversion.find(p => p.size === size);
    if (pantsInfo) {
      return {
        size,
        equivalents: [],
        measurements: `خصر: ${pantsInfo.waistCm} سم`
      };
    }
  }
  
  return { size, equivalents: [] };
}

// Arabic translations for size guide
export const sizeGuideTranslations = {
  ar: {
    sizeGuide: "دليل المقاسات",
    findYourSize: "اعثر على مقاسك",
    measurements: "القياسات بالسنتيمتر",
    bust: "الصدر",
    chest: "الصدر",
    waist: "الخصر",
    hips: "الأرداف",
    footLength: "طول القدم",
    size: "المقاس",
    equivalent: "المقابل",
    howToMeasure: "كيف تقيس؟",
    bustGuide: "قِس حول أوسع جزء من الصدر",
    waistGuide: "قِس حول أضيق جزء من الخصر",
    hipsGuide: "قِس حول أوسع جزء من الأرداف",
    footGuide: "قِس طول قدمك من الكعب للأصابع",
    womenClothing: "ملابس النساء",
    menClothing: "ملابس الرجال",
    womenShoes: "أحذية النساء",
    menShoes: "أحذية الرجال",
    pants: "البنطلونات",
    selectCategory: "اختر الفئة",
    alsoFits: "يناسب أيضاً",
  },
  en: {
    sizeGuide: "Size Guide",
    findYourSize: "Find Your Size",
    measurements: "Measurements in cm",
    bust: "Bust",
    chest: "Chest",
    waist: "Waist",
    hips: "Hips",
    footLength: "Foot Length",
    size: "Size",
    equivalent: "Equivalent",
    howToMeasure: "How to Measure?",
    bustGuide: "Measure around the fullest part of your bust",
    waistGuide: "Measure around the narrowest part of your waist",
    hipsGuide: "Measure around the fullest part of your hips",
    footGuide: "Measure from heel to toe",
    womenClothing: "Women's Clothing",
    menClothing: "Men's Clothing",
    womenShoes: "Women's Shoes",
    menShoes: "Men's Shoes",
    pants: "Pants",
    selectCategory: "Select Category",
    alsoFits: "Also fits",
  }
};
