import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Ruler, Calculator, HelpCircle, Sparkles, Check, X, Search } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";
import { cn } from "@/lib/utils";

// Complete size conversion database
const SIZE_DATABASE = {
  // Standard sizes mapping to measurements (in cm)
  women: {
    clothing: [
      { standard: "XS", eu: 32, uk: 4, us: 0, bust: [76, 80], waist: [58, 62], hips: [84, 88] },
      { standard: "XS", eu: 34, uk: 6, us: 2, bust: [80, 84], waist: [62, 66], hips: [88, 92] },
      { standard: "S", eu: 36, uk: 8, us: 4, bust: [84, 88], waist: [66, 70], hips: [92, 96] },
      { standard: "S", eu: 38, uk: 10, us: 6, bust: [88, 92], waist: [70, 74], hips: [96, 100] },
      { standard: "M", eu: 40, uk: 12, us: 8, bust: [92, 96], waist: [74, 78], hips: [100, 104] },
      { standard: "M", eu: 42, uk: 14, us: 10, bust: [96, 100], waist: [78, 82], hips: [104, 108] },
      { standard: "L", eu: 44, uk: 16, us: 12, bust: [100, 104], waist: [82, 86], hips: [108, 112] },
      { standard: "L", eu: 46, uk: 18, us: 14, bust: [104, 108], waist: [86, 90], hips: [112, 116] },
      { standard: "XL", eu: 48, uk: 20, us: 16, bust: [108, 114], waist: [90, 96], hips: [116, 122] },
      { standard: "XXL", eu: 50, uk: 22, us: 18, bust: [114, 120], waist: [96, 102], hips: [122, 128] },
      { standard: "3XL", eu: 52, uk: 24, us: 20, bust: [120, 126], waist: [102, 108], hips: [128, 134] },
    ],
    pants: [
      { standard: "XS", eu: 32, uk: 4, us: 0, waist: [58, 62], hips: [84, 88] },
      { standard: "XS", eu: 34, uk: 6, us: 2, waist: [62, 66], hips: [88, 92] },
      { standard: "S", eu: 36, uk: 8, us: 4, waist: [66, 70], hips: [92, 96] },
      { standard: "S", eu: 38, uk: 10, us: 6, waist: [70, 74], hips: [96, 100] },
      { standard: "M", eu: 40, uk: 12, us: 8, waist: [74, 78], hips: [100, 104] },
      { standard: "M", eu: 42, uk: 14, us: 10, waist: [78, 82], hips: [104, 108] },
      { standard: "L", eu: 44, uk: 16, us: 12, waist: [82, 86], hips: [108, 112] },
      { standard: "L", eu: 46, uk: 18, us: 14, waist: [86, 90], hips: [112, 116] },
      { standard: "XL", eu: 48, uk: 20, us: 16, waist: [90, 96], hips: [116, 122] },
      { standard: "XXL", eu: 50, uk: 22, us: 18, waist: [96, 102], hips: [122, 128] },
      { standard: "3XL", eu: 52, uk: 24, us: 20, waist: [102, 108], hips: [128, 134] },
    ],
    shoes: [
      { eu: 35, uk: 2, us: 4, cm: 22 },
      { eu: 36, uk: 3, us: 5, cm: 23 },
      { eu: 37, uk: 4, us: 6, cm: 24 },
      { eu: 38, uk: 5, us: 7, cm: 25 },
      { eu: 39, uk: 6, us: 8, cm: 26 },
      { eu: 40, uk: 6.5, us: 8.5, cm: 26.5 },
      { eu: 41, uk: 7, us: 9, cm: 27 },
      { eu: 42, uk: 8, us: 10, cm: 27.5 },
    ],
  },
  men: {
    clothing: [
      { standard: "XS", eu: 44, uk: 34, us: 34, chest: [86, 90], waist: [72, 76], hips: [86, 90] },
      { standard: "S", eu: 46, uk: 36, us: 36, chest: [90, 94], waist: [76, 80], hips: [90, 94] },
      { standard: "S", eu: 48, uk: 38, us: 38, chest: [94, 98], waist: [80, 84], hips: [94, 98] },
      { standard: "M", eu: 50, uk: 40, us: 40, chest: [98, 102], waist: [84, 88], hips: [98, 102] },
      { standard: "M", eu: 52, uk: 42, us: 42, chest: [102, 106], waist: [88, 92], hips: [102, 106] },
      { standard: "L", eu: 54, uk: 44, us: 44, chest: [106, 110], waist: [92, 96], hips: [106, 110] },
      { standard: "L", eu: 56, uk: 46, us: 46, chest: [110, 114], waist: [96, 100], hips: [110, 114] },
      { standard: "XL", eu: 58, uk: 48, us: 48, chest: [114, 118], waist: [100, 104], hips: [114, 118] },
      { standard: "XXL", eu: 60, uk: 50, us: 50, chest: [118, 124], waist: [104, 110], hips: [118, 124] },
      { standard: "3XL", eu: 62, uk: 52, us: 52, chest: [124, 130], waist: [110, 116], hips: [124, 130] },
      { standard: "4XL", eu: 64, uk: 54, us: 54, chest: [130, 136], waist: [116, 122], hips: [130, 136] },
    ],
    pants: [
      { standard: "XS", eu: 44, uk: 28, us: 28, waist: [72, 76], hips: [86, 90] },
      { standard: "S", eu: 46, uk: 30, us: 30, waist: [76, 80], hips: [90, 94] },
      { standard: "S", eu: 48, uk: 32, us: 32, waist: [80, 84], hips: [94, 98] },
      { standard: "M", eu: 50, uk: 34, us: 34, waist: [84, 88], hips: [98, 102] },
      { standard: "M", eu: 52, uk: 36, us: 36, waist: [88, 92], hips: [102, 106] },
      { standard: "L", eu: 54, uk: 38, us: 38, waist: [92, 96], hips: [106, 110] },
      { standard: "L", eu: 56, uk: 40, us: 40, waist: [96, 100], hips: [110, 114] },
      { standard: "XL", eu: 58, uk: 42, us: 42, waist: [100, 104], hips: [114, 118] },
      { standard: "XXL", eu: 60, uk: 44, us: 44, waist: [104, 110], hips: [118, 124] },
      { standard: "3XL", eu: 62, uk: 46, us: 46, waist: [110, 116], hips: [124, 130] },
      { standard: "4XL", eu: 64, uk: 48, us: 48, waist: [116, 122], hips: [130, 136] },
    ],
    shoes: [
      { eu: 39, uk: 5, us: 6, cm: 24.5 },
      { eu: 40, uk: 6, us: 7, cm: 25.5 },
      { eu: 41, uk: 7, us: 8, cm: 26 },
      { eu: 42, uk: 8, us: 9, cm: 27 },
      { eu: 43, uk: 9, us: 10, cm: 28 },
      { eu: 44, uk: 10, us: 11, cm: 29 },
      { eu: 45, uk: 11, us: 12, cm: 29.5 },
      { eu: 46, uk: 12, us: 13, cm: 30.5 },
      { eu: 47, uk: 13, us: 14, cm: 31 },
      { eu: 48, uk: 14, us: 15, cm: 32 },
    ],
  },
  // Number-based pants sizes (unisex, waist in inches converted to cm)
  pantsNumbers: [
    { size: 28, waist: 71, hips: [88, 92] },
    { size: 30, waist: 76, hips: [92, 96] },
    { size: 32, waist: 81, hips: [96, 100] },
    { size: 34, waist: 86, hips: [100, 104] },
    { size: 36, waist: 91, hips: [104, 108] },
    { size: 38, waist: 96, hips: [108, 112] },
    { size: 40, waist: 101, hips: [112, 116] },
    { size: 42, waist: 106, hips: [116, 120] },
    { size: 44, waist: 111, hips: [120, 124] },
  ],
};

// Smart size parser - understands any format
export function parseSize(input: string): {
  value: string;
  type: "standard" | "eu" | "uk" | "us" | "number";
  isShoe: boolean;
} {
  const cleaned = input.trim().toUpperCase();
  
  // Check for EU prefix
  if (cleaned.startsWith("EU") || cleaned.startsWith("EUR")) {
    const num = parseInt(cleaned.replace(/[^\d]/g, ""));
    return { value: `EU ${num}`, type: "eu", isShoe: num >= 35 && num <= 48 };
  }
  
  // Check for UK prefix
  if (cleaned.startsWith("UK")) {
    const num = cleaned.replace(/[^\d.]/g, "");
    return { value: `UK ${num}`, type: "uk", isShoe: parseFloat(num) <= 14 };
  }
  
  // Check for US prefix
  if (cleaned.startsWith("US")) {
    const num = cleaned.replace(/[^\d.]/g, "");
    return { value: `US ${num}`, type: "us", isShoe: parseFloat(num) <= 15 };
  }
  
  // Check for standard letter sizes
  const standardSizes = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "3XL", "4XL"];
  if (standardSizes.includes(cleaned) || standardSizes.includes(cleaned.replace(/\s/g, ""))) {
    return { value: cleaned, type: "standard", isShoe: false };
  }
  
  // Check for number (pants or shoe size)
  const num = parseInt(cleaned);
  if (!isNaN(num)) {
    // Pants are usually 28-44, shoes are 35-48 for EU
    return { value: cleaned, type: "number", isShoe: num >= 35 && num <= 48 };
  }
  
  return { value: cleaned, type: "standard", isShoe: false };
}

// Get all equivalent sizes from any input
// Helper to detect if subCategory indicates pants/bottoms
function isPantsCategory(subCategory?: string): boolean {
  if (!subCategory) return false;
  const pantsKeywords = ["pants", "jeans", "trousers", "shorts", "بنطلون", "بنطال", "جينز", "شورت", "bottoms", "skirt", "تنورة"];
  const lower = subCategory.toLowerCase();
  return pantsKeywords.some(keyword => lower.includes(keyword));
}

export function getEquivalentSizes(
  sizeInput: string,
  category: string,
  subCategory?: string
): {
  original: string;
  standard?: string;
  eu?: string;
  uk?: string;
  us?: string;
  bust?: string;
  waist?: string;
  hips?: string;
  footLength?: string;
} | null {
  const parsed = parseSize(sizeInput);
  const gender = category === "women" ? "women" : "men";
  const isPants = isPantsCategory(subCategory);
  
  // Check if it's a shoe size
  if (parsed.isShoe) {
    const shoes = SIZE_DATABASE[gender].shoes;
    let match = null;
    
    if (parsed.type === "eu") {
      const num = parseInt(parsed.value.replace(/[^\d]/g, ""));
      match = shoes.find(s => s.eu === num);
    } else if (parsed.type === "uk") {
      const num = parseFloat(parsed.value.replace(/[^\d.]/g, ""));
      match = shoes.find(s => s.uk === num);
    } else if (parsed.type === "us") {
      const num = parseFloat(parsed.value.replace(/[^\d.]/g, ""));
      match = shoes.find(s => s.us === num);
    } else if (parsed.type === "number") {
      const num = parseInt(parsed.value);
      match = shoes.find(s => s.eu === num);
    }
    
    if (match) {
      return {
        original: sizeInput,
        eu: `EU ${match.eu}`,
        uk: `UK ${match.uk}`,
        us: `US ${match.us}`,
        footLength: `${match.cm} سم`,
      };
    }
  }
  
  // Check number-based pants sizes (28, 30, 32, etc.)
  if (parsed.type === "number" && !parsed.isShoe) {
    const num = parseInt(parsed.value);
    const pants = SIZE_DATABASE.pantsNumbers.find(p => p.size === num);
    if (pants) {
      return {
        original: sizeInput,
        waist: `${pants.waist} سم`,
        hips: `${pants.hips[0]}-${pants.hips[1]} سم`,
      };
    }
  }
  
  // Check pants sizes with standard sizes (S, M, L, XL)
  if (isPants) {
    const pantsData = SIZE_DATABASE[gender].pants;
    let match = null;
    
    if (parsed.type === "standard") {
      match = pantsData.find(c => c.standard === parsed.value);
    } else if (parsed.type === "eu") {
      const num = parseInt(parsed.value.replace(/[^\d]/g, ""));
      match = pantsData.find(c => c.eu === num);
    } else if (parsed.type === "uk") {
      const num = parseInt(parsed.value.replace(/[^\d]/g, ""));
      match = pantsData.find(c => c.uk === num);
    } else if (parsed.type === "us") {
      const num = parseInt(parsed.value.replace(/[^\d]/g, ""));
      match = pantsData.find(c => c.us === num);
    }
    
    if (match) {
      return {
        original: sizeInput,
        standard: match.standard,
        eu: `EU ${match.eu}`,
        uk: `UK ${match.uk}`,
        us: `US ${match.us}`,
        waist: match.waist ? `${match.waist[0]}-${match.waist[1]} سم` : undefined,
        hips: match.hips ? `${match.hips[0]}-${match.hips[1]} سم` : undefined,
      };
    }
  }
  
  // Check clothing sizes (tops, dresses, etc.)
  const clothing = SIZE_DATABASE[gender].clothing;
  let match = null;
  
  if (parsed.type === "standard") {
    match = clothing.find(c => c.standard === parsed.value);
  } else if (parsed.type === "eu") {
    const num = parseInt(parsed.value.replace(/[^\d]/g, ""));
    match = clothing.find(c => c.eu === num);
  } else if (parsed.type === "uk") {
    const num = parseInt(parsed.value.replace(/[^\d]/g, ""));
    match = clothing.find(c => c.uk === num);
  } else if (parsed.type === "us") {
    const num = parseInt(parsed.value.replace(/[^\d]/g, ""));
    match = clothing.find(c => c.us === num);
  }
  
  if (match) {
    const bustOrChest = gender === "women" ? (match as any).bust : (match as any).chest;
    return {
      original: sizeInput,
      standard: match.standard,
      eu: `EU ${match.eu}`,
      uk: `UK ${match.uk}`,
      us: `US ${match.us}`,
      bust: bustOrChest ? `${bustOrChest[0]}-${bustOrChest[1]} سم` : undefined,
      waist: match.waist ? `${match.waist[0]}-${match.waist[1]} سم` : undefined,
      hips: match.hips ? `${match.hips[0]}-${match.hips[1]} سم` : undefined,
    };
  }
  
  return { original: sizeInput };
}

// Size Calculator Component - Customers enter measurements to find their size
export function SizeCalculator({ category }: { category: string }) {
  const { language, isRTL } = useLanguage();
  const [measurements, setMeasurements] = useState({ bust: "", waist: "", hips: "", foot: "" });
  const [productType, setProductType] = useState<"clothing" | "shoes">("clothing");
  const gender = category === "women" ? "women" : "men";
  
  const recommendedSize = useMemo(() => {
    if (productType === "shoes") {
      const foot = parseFloat(measurements.foot);
      if (!foot) return null;
      
      const shoes = SIZE_DATABASE[gender].shoes;
      const match = shoes.find(s => foot >= s.cm - 0.5 && foot <= s.cm + 0.5);
      if (match) {
        return {
          main: `EU ${match.eu}`,
          alternatives: [`UK ${match.uk}`, `US ${match.us}`],
        };
      }
      // Find closest
      const closest = shoes.reduce((prev, curr) => 
        Math.abs(curr.cm - foot) < Math.abs(prev.cm - foot) ? curr : prev
      );
      return {
        main: `EU ${closest.eu}`,
        alternatives: [`UK ${closest.uk}`, `US ${closest.us}`],
        note: language === "ar" ? "الأقرب لقياسك" : "Closest to your size",
      };
    }
    
    // Clothing
    const bust = parseFloat(measurements.bust);
    const waist = parseFloat(measurements.waist);
    const hips = parseFloat(measurements.hips);
    
    if (!bust && !waist && !hips) return null;
    
    const clothing = SIZE_DATABASE[gender].clothing;
    
    // Find best match based on available measurements
    let bestMatch = null;
    let bestScore = Infinity;
    
    for (const size of clothing) {
      let score = 0;
      let count = 0;
      
      const bustRange = gender === "women" ? (size as any).bust : (size as any).chest;
      if (bust && bustRange) {
        const mid = (bustRange[0] + bustRange[1]) / 2;
        score += Math.abs(bust - mid);
        count++;
      }
      if (waist && size.waist) {
        const mid = (size.waist[0] + size.waist[1]) / 2;
        score += Math.abs(waist - mid);
        count++;
      }
      if (hips && size.hips) {
        const mid = (size.hips[0] + size.hips[1]) / 2;
        score += Math.abs(hips - mid);
        count++;
      }
      
      if (count > 0) {
        score = score / count;
        if (score < bestScore) {
          bestScore = score;
          bestMatch = size;
        }
      }
    }
    
    if (bestMatch) {
      return {
        main: bestMatch.standard,
        alternatives: [`EU ${bestMatch.eu}`, `UK ${bestMatch.uk}`, `US ${bestMatch.us}`],
      };
    }
    
    return null;
  }, [measurements, productType, gender, language]);
  
  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <Calculator className="h-5 w-5" />
          <h3 className="font-semibold">
            {language === "ar" ? "احسب مقاسك" : "Calculate Your Size"}
          </h3>
        </div>
        
        <Tabs value={productType} onValueChange={(v) => setProductType(v as "clothing" | "shoes")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="clothing">
              {language === "ar" ? "ملابس" : "Clothing"}
            </TabsTrigger>
            <TabsTrigger value="shoes">
              {language === "ar" ? "أحذية" : "Shoes"}
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="clothing" className="space-y-3 mt-3">
            <p className="text-xs text-muted-foreground">
              {language === "ar" 
                ? "أدخل قياساتك بالسنتيمتر (لا تحتاج لإدخال كل القياسات)" 
                : "Enter your measurements in cm (not all required)"}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label className="text-xs">{language === "ar" ? "الصدر" : "Bust/Chest"}</Label>
                <Input
                  type="number"
                  placeholder="سم"
                  value={measurements.bust}
                  onChange={(e) => setMeasurements(prev => ({ ...prev, bust: e.target.value }))}
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-xs">{language === "ar" ? "الخصر" : "Waist"}</Label>
                <Input
                  type="number"
                  placeholder="سم"
                  value={measurements.waist}
                  onChange={(e) => setMeasurements(prev => ({ ...prev, waist: e.target.value }))}
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-xs">{language === "ar" ? "الأرداف" : "Hips"}</Label>
                <Input
                  type="number"
                  placeholder="سم"
                  value={measurements.hips}
                  onChange={(e) => setMeasurements(prev => ({ ...prev, hips: e.target.value }))}
                  className="h-9"
                />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="shoes" className="space-y-3 mt-3">
            <p className="text-xs text-muted-foreground">
              {language === "ar" 
                ? "قِس طول قدمك من الكعب للأصابع" 
                : "Measure from heel to toe"}
            </p>
            <div className="w-1/2">
              <Label className="text-xs">{language === "ar" ? "طول القدم (سم)" : "Foot Length (cm)"}</Label>
              <Input
                type="number"
                step="0.5"
                placeholder="سم"
                value={measurements.foot}
                onChange={(e) => setMeasurements(prev => ({ ...prev, foot: e.target.value }))}
                className="h-9"
              />
            </div>
          </TabsContent>
        </Tabs>
        
        {recommendedSize && (
          <div className="bg-background rounded-lg p-3 border border-primary/30">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">
                {language === "ar" ? "المقاس المناسب لك:" : "Your recommended size:"}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="default" className="text-lg px-3 py-1">
                {recommendedSize.main}
              </Badge>
              {recommendedSize.alternatives.map((alt, i) => (
                <Badge key={i} variant="secondary" className="text-sm">
                  {alt}
                </Badge>
              ))}
            </div>
            {(recommendedSize as any).note && (
              <p className="text-xs text-muted-foreground mt-1">{(recommendedSize as any).note}</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Smart Size Display - Shows size with all equivalents
export function SmartSizeDisplay({ 
  size, 
  category,
  subCategory,
  showCalculator = false 
}: { 
  size: string; 
  category: string;
  subCategory?: string;
  showCalculator?: boolean;
}) {
  const { language, isRTL } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  
  const equivalents = useMemo(() => getEquivalentSizes(size, category, subCategory), [size, category, subCategory]);
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {language === "ar" ? "المقاس" : "Size"}
        </p>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1 h-7 text-xs" data-testid="button-size-help">
              <Ruler className="h-3 w-3" />
              {language === "ar" ? "دليل المقاسات" : "Size Guide"}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg" dir={isRTL ? "rtl" : "ltr"}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Ruler className="h-5 w-5" />
                {language === "ar" ? "دليل المقاسات" : "Size Guide"}
              </DialogTitle>
              <DialogDescription>
                {language === "ar" ? "اعثر على مقاسك المناسب" : "Find your perfect size"}
              </DialogDescription>
            </DialogHeader>
            <SizeCalculator category={category} />
            <div className="mt-4">
              <h4 className="font-medium mb-2 text-sm">
                {language === "ar" ? "كيف تقيس؟" : "How to Measure?"}
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li className="flex items-start gap-2">
                  <span>•</span>
                  <span>
                    <strong>{language === "ar" ? "الصدر:" : "Bust/Chest:"}</strong>{" "}
                    {language === "ar" ? "قِس حول أوسع جزء من الصدر" : "Measure around the fullest part"}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span>•</span>
                  <span>
                    <strong>{language === "ar" ? "الخصر:" : "Waist:"}</strong>{" "}
                    {language === "ar" ? "قِس حول أضيق جزء من الخصر" : "Measure around the narrowest part"}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span>•</span>
                  <span>
                    <strong>{language === "ar" ? "الأرداف:" : "Hips:"}</strong>{" "}
                    {language === "ar" ? "قِس حول أوسع جزء من الأرداف" : "Measure around the widest part"}
                  </span>
                </li>
              </ul>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="space-y-2">
        <Badge variant="secondary" className="text-base px-3 py-1">
          {size}
        </Badge>
        
        {equivalents && (
          <div className="space-y-1">
            {/* Show equivalent sizes */}
            {(equivalents.standard || equivalents.eu || equivalents.uk || equivalents.us) && (
              <div className="flex flex-wrap gap-1">
                {equivalents.standard && equivalents.standard !== size && (
                  <Badge variant="outline" className="text-xs">{equivalents.standard}</Badge>
                )}
                {equivalents.eu && equivalents.eu !== size && (
                  <Badge variant="outline" className="text-xs">{equivalents.eu}</Badge>
                )}
                {equivalents.uk && equivalents.uk !== size && (
                  <Badge variant="outline" className="text-xs">{equivalents.uk}</Badge>
                )}
                {equivalents.us && equivalents.us !== size && (
                  <Badge variant="outline" className="text-xs">{equivalents.us}</Badge>
                )}
              </div>
            )}
            
            {/* Show measurements */}
            {(equivalents.bust || equivalents.waist || equivalents.hips || equivalents.footLength) && (
              <div className="text-xs text-muted-foreground">
                {equivalents.bust && <span>{language === "ar" ? "الصدر: " : "Bust: "}{equivalents.bust}</span>}
                {equivalents.bust && equivalents.waist && <span> | </span>}
                {equivalents.waist && <span>{language === "ar" ? "الخصر: " : "Waist: "}{equivalents.waist}</span>}
                {equivalents.hips && <span> | {language === "ar" ? "الأرداف: " : "Hips: "}{equivalents.hips}</span>}
                {equivalents.footLength && <span>{language === "ar" ? "طول القدم: " : "Foot: "}{equivalents.footLength}</span>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Admin Size Input - Smart auto-complete
export function AdminSizeInput({
  value,
  category,
  subCategory,
  onChange,
  language,
}: {
  value: string;
  category: string;
  subCategory?: string;
  onChange: (size: string) => void;
  language: string;
}) {
  const [inputValue, setInputValue] = useState(value);
  const equivalents = useMemo(() => getEquivalentSizes(value, category, subCategory), [value, category, subCategory]);
  
  const quickSizes = [
    { label: "XS", value: "XS" },
    { label: "S", value: "S" },
    { label: "M", value: "M" },
    { label: "L", value: "L" },
    { label: "XL", value: "XL" },
    { label: "XXL", value: "XXL" },
    { label: "3XL", value: "3XL" },
    { label: "4XL", value: "4XL" },
  ];
  
  const numberSizes = ["28", "30", "32", "34", "36", "38", "40", "42", "44"];
  const shoeSizes = ["EU 36", "EU 37", "EU 38", "EU 39", "EU 40", "EU 41", "EU 42", "EU 43", "EU 44", "EU 45", "EU 46"];
  
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">
          {language === "ar" ? "اختيار سريع:" : "Quick select:"}
        </p>
        <div className="flex flex-wrap gap-1">
          {quickSizes.map(s => (
            <Button
              key={s.value}
              type="button"
              variant={value === s.value ? "default" : "outline"}
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => {
                setInputValue(s.value);
                onChange(s.value);
              }}
            >
              {s.label}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {numberSizes.map(s => (
            <Button
              key={s}
              type="button"
              variant={value === s ? "default" : "outline"}
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => {
                setInputValue(s);
                onChange(s);
              }}
            >
              {s}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          {language === "ar" ? "أحذية:" : "Shoes:"}
        </p>
        <div className="flex flex-wrap gap-1">
          {shoeSizes.map(s => (
            <Button
              key={s}
              type="button"
              variant={value === s ? "default" : "outline"}
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => {
                setInputValue(s);
                onChange(s);
              }}
            >
              {s}
            </Button>
          ))}
        </div>
      </div>
      
      {equivalents && (equivalents.standard || equivalents.eu || equivalents.uk) && (
        <div className="bg-muted/50 rounded-lg p-2">
          <p className="text-xs text-muted-foreground mb-1">
            {language === "ar" ? "المقاسات المكافئة (ستظهر للعميل):" : "Equivalent sizes (will show to customer):"}
          </p>
          <div className="flex flex-wrap gap-1">
            {equivalents.standard && <Badge variant="secondary" className="text-xs">{equivalents.standard}</Badge>}
            {equivalents.eu && <Badge variant="secondary" className="text-xs">{equivalents.eu}</Badge>}
            {equivalents.uk && <Badge variant="secondary" className="text-xs">{equivalents.uk}</Badge>}
            {equivalents.us && <Badge variant="secondary" className="text-xs">{equivalents.us}</Badge>}
          </div>
          {(equivalents.bust || equivalents.waist || equivalents.footLength) && (
            <p className="text-xs text-muted-foreground mt-1">
              {equivalents.bust && `${language === "ar" ? "صدر" : "Bust"}: ${equivalents.bust}`}
              {equivalents.waist && ` | ${language === "ar" ? "خصر" : "Waist"}: ${equivalents.waist}`}
              {equivalents.footLength && `${language === "ar" ? "قدم" : "Foot"}: ${equivalents.footLength}`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// Height/Weight based size recommendation system
// Based on clothing industry standards and body measurement correlations
// The key insight: size depends more on BMI (weight relative to height) than absolute values
const HEIGHT_WEIGHT_SIZE_MAP = {
  men: [
    // XS: Very slim build, BMI 17-19
    { size: "XS", minHeight: 160, maxHeight: 175, minWeight: 48, maxWeight: 58 },
    // S: Slim build, BMI 18-21 (e.g., 175cm/60kg or 180cm/65kg)
    { size: "S", minHeight: 165, maxHeight: 182, minWeight: 55, maxWeight: 68 },
    // M: Average build, BMI 20-23 (e.g., 175cm/68kg or 180cm/72kg)
    { size: "M", minHeight: 168, maxHeight: 185, minWeight: 65, maxWeight: 78 },
    // L: Athletic/medium build, BMI 22-25 (e.g., 180cm/78kg or 175cm/72kg)
    { size: "L", minHeight: 170, maxHeight: 190, minWeight: 75, maxWeight: 90 },
    // XL: Larger build, BMI 24-28
    { size: "XL", minHeight: 172, maxHeight: 195, minWeight: 85, maxWeight: 105 },
    // XXL: Heavy build, BMI 27-32
    { size: "XXL", minHeight: 175, maxHeight: 200, minWeight: 100, maxWeight: 120 },
    // 3XL/4XL: Very large build
    { size: "3XL", minHeight: 175, maxHeight: 205, minWeight: 115, maxWeight: 140 },
    { size: "4XL", minHeight: 178, maxHeight: 210, minWeight: 130, maxWeight: 165 },
  ],
  women: [
    // XS: Very petite, BMI 17-19
    { size: "XS", minHeight: 150, maxHeight: 165, minWeight: 42, maxWeight: 50 },
    // S: Petite/slim, BMI 18-21
    { size: "S", minHeight: 155, maxHeight: 170, minWeight: 48, maxWeight: 58 },
    // M: Average, BMI 20-23
    { size: "M", minHeight: 158, maxHeight: 175, minWeight: 55, maxWeight: 68 },
    // L: Medium/curvy, BMI 22-26
    { size: "L", minHeight: 160, maxHeight: 180, minWeight: 65, maxWeight: 80 },
    // XL: Larger, BMI 25-30
    { size: "XL", minHeight: 162, maxHeight: 185, minWeight: 75, maxWeight: 95 },
    // XXL/3XL
    { size: "XXL", minHeight: 165, maxHeight: 188, minWeight: 90, maxWeight: 110 },
    { size: "3XL", minHeight: 165, maxHeight: 192, minWeight: 105, maxWeight: 130 },
  ],
};

function calculateRecommendedSize(
  height: number,
  weight: number,
  gender: "men" | "women"
): { size: string; confidence: "perfect" | "good" | "okay" | "tight" } {
  const sizeMap = HEIGHT_WEIGHT_SIZE_MAP[gender];
  
  let bestMatch = { size: "M", score: 0 };
  
  for (const sizeData of sizeMap) {
    let heightScore = 0;
    let weightScore = 0;
    
    // Height score
    if (height >= sizeData.minHeight && height <= sizeData.maxHeight) {
      const midHeight = (sizeData.minHeight + sizeData.maxHeight) / 2;
      heightScore = 100 - Math.abs(height - midHeight) * 2;
    } else if (height < sizeData.minHeight) {
      heightScore = Math.max(0, 50 - (sizeData.minHeight - height) * 5);
    } else {
      heightScore = Math.max(0, 50 - (height - sizeData.maxHeight) * 5);
    }
    
    // Weight score
    if (weight >= sizeData.minWeight && weight <= sizeData.maxWeight) {
      const midWeight = (sizeData.minWeight + sizeData.maxWeight) / 2;
      weightScore = 100 - Math.abs(weight - midWeight) * 2;
    } else if (weight < sizeData.minWeight) {
      weightScore = Math.max(0, 50 - (sizeData.minWeight - weight) * 5);
    } else {
      weightScore = Math.max(0, 50 - (weight - sizeData.maxWeight) * 5);
    }
    
    const totalScore = (heightScore * 0.4 + weightScore * 0.6); // Weight matters more
    
    if (totalScore > bestMatch.score) {
      bestMatch = { size: sizeData.size, score: totalScore };
    }
  }
  
  let confidence: "perfect" | "good" | "okay" | "tight";
  if (bestMatch.score >= 80) confidence = "perfect";
  else if (bestMatch.score >= 60) confidence = "good";
  else if (bestMatch.score >= 40) confidence = "okay";
  else confidence = "tight";
  
  return { size: bestMatch.size, confidence };
}

// Check if product is pants based on subCategory
function isPantsProduct(subCategory?: string): boolean {
  if (!subCategory) return false;
  const pantsKeywords = [
    'pants', 'jeans', 'trousers', 'shorts', 'bottoms', 'skirt',
    'بنطلون', 'بنطال', 'جينز', 'شورت', 'تنورة', 'سروال'
  ];
  const lower = subCategory.toLowerCase();
  return pantsKeywords.some(keyword => lower.includes(keyword));
}

// Check fit for letter sizes (S, M, L, etc.)
function checkSizeFit(
  productSize: string,
  recommendedSize: string,
  gender: "men" | "women"
): { fits: boolean; message: string; messageAr: string; level: "perfect" | "good" | "loose" | "tight" | "no" } {
  const sizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];
  const productIndex = sizes.indexOf(productSize.toUpperCase());
  const recommendedIndex = sizes.indexOf(recommendedSize.toUpperCase());
  
  if (productIndex === -1 || recommendedIndex === -1) {
    return { fits: true, message: "Size format not comparable", messageAr: "لا يمكن مقارنة المقاس", level: "good" };
  }
  
  const diff = productIndex - recommendedIndex;
  
  if (diff === 0) {
    return { fits: true, message: "Perfect fit for you!", messageAr: "مقاسك المثالي!", level: "perfect" };
  } else if (diff === 1) {
    return { fits: true, message: "Slightly loose, comfortable fit", messageAr: "واسع قليلاً، مريح", level: "loose" };
  } else if (diff === -1) {
    return { fits: true, message: "Slightly fitted, may be snug", messageAr: "ضيق قليلاً، قد يكون ملتصق", level: "tight" };
  } else if (diff >= 2) {
    return { fits: false, message: "Too large for you", messageAr: "كبير جداً عليك", level: "no" };
  } else {
    return { fits: false, message: "Too small for you", messageAr: "صغير جداً عليك", level: "no" };
  }
}

// Check fit for pants sizes (numeric: 28, 30, 32, W32, EU 38, etc.)
function checkPantsSizeFit(
  productSize: string,
  recommendedMin: number,
  recommendedMax: number,
  recommendedPrimary: number
): { fits: boolean; message: string; messageAr: string; level: "perfect" | "good" | "loose" | "tight" | "no" } {
  // Parse the product size - handle formats like "32", "W32", "EU 38"
  const cleanSize = productSize.replace(/[WEU\s]/gi, '').trim();
  const productNum = parseInt(cleanSize);
  
  if (isNaN(productNum)) {
    return { fits: true, message: "Size format not comparable", messageAr: "لا يمكن مقارنة المقاس", level: "good" };
  }
  
  // Check if product size is within the recommended range
  if (productNum === recommendedPrimary) {
    return { fits: true, message: "Perfect fit for you!", messageAr: "مقاسك المثالي!", level: "perfect" };
  } else if (productNum >= recommendedMin && productNum <= recommendedMax) {
    if (productNum > recommendedPrimary) {
      return { fits: true, message: "Slightly loose, comfortable fit", messageAr: "واسع قليلاً، مريح", level: "loose" };
    } else {
      return { fits: true, message: "Slightly fitted, may be snug", messageAr: "ضيق قليلاً، قد يكون ملتصق", level: "tight" };
    }
  } else if (productNum > recommendedMax) {
    const diff = productNum - recommendedMax;
    if (diff <= 2) {
      return { fits: true, message: "Loose fit", messageAr: "واسع", level: "loose" };
    }
    return { fits: false, message: "Too large for you", messageAr: "كبير جداً عليك", level: "no" };
  } else {
    const diff = recommendedMin - productNum;
    if (diff <= 2) {
      return { fits: true, message: "Tight fit", messageAr: "ضيق", level: "tight" };
    }
    return { fits: false, message: "Too small for you", messageAr: "صغير جداً عليك", level: "no" };
  }
}

interface HeightWeightCalculatorProps {
  productSize: string;
  category: "men" | "women" | "free";
  subCategory?: string;
  onResult?: (fits: boolean) => void;
}

export function HeightWeightCalculator({ productSize, category, subCategory, onResult }: HeightWeightCalculatorProps) {
  const { language } = useLanguage();
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [gender, setGender] = useState<"men" | "women">(category === "women" ? "women" : "men");
  const [result, setResult] = useState<{
    recommendedSize: string;
    fit: ReturnType<typeof checkSizeFit>;
    confidence: string;
    isPants: boolean;
  } | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  
  // Detect if product is pants
  const isPants = isPantsProduct(subCategory);

  const handleCalculate = () => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    
    if (isNaN(h) || isNaN(w) || h < 100 || h > 250 || w < 30 || w > 200) {
      return;
    }
    
    if (isPants) {
      // Use new pants sizing algorithm
      if (gender === "men") {
        const pantsSize = getMensPantsSize(h, w);
        const fit = checkPantsSizeFit(productSize, pantsSize.waist - 2, pantsSize.waist + 2, pantsSize.waist);
        
        setResult({
          recommendedSize: `W${pantsSize.waist} ${pantsSize.length}`,
          fit,
          confidence: "high",
          isPants: true,
        });
        
        onResult?.(fit.fits);
      } else {
        const pantsSize = getWomensPantsSize(h, w);
        // Convert EU size to approximate waist for comparison
        const approxWaist = (pantsSize.euSize - 6) / 2 + 24; // EU 38 ≈ W30
        const fit = checkPantsSizeFit(productSize, approxWaist - 2, approxWaist + 2, approxWaist);
        
        setResult({
          recommendedSize: `EU ${pantsSize.euSize} ${pantsSize.length}`,
          fit,
          confidence: "high",
          isPants: true,
        });
        
        onResult?.(fit.fits);
      }
    } else {
      // Use new tops sizing algorithm
      const topSize = getTopSize(h, w, gender);
      const fit = checkSizeFit(productSize, topSize.size, gender);
      
      setResult({
        recommendedSize: topSize.sizeRange,
        fit,
        confidence: "high",
        isPants: false,
      });
      
      onResult?.(fit.fits);
    }
  };

  const isValidInput = () => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    return !isNaN(h) && !isNaN(w) && h >= 100 && h <= 250 && w >= 30 && w <= 200;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="default" 
          size="lg" 
          className="w-full gap-3 py-6 text-lg font-semibold shadow-lg hover:shadow-xl transition-all"
        >
          <Ruler className="w-5 h-5" />
          {language === "ar" ? "🔍 هل يناسبني؟ اكتشف الآن" : "🔍 Will it fit me? Find out now"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {language === "ar" ? "اكتشف إذا اللبس يناسبك" : "Find out if it fits you"}
          </DialogTitle>
          <DialogDescription>
            {language === "ar" 
              ? "أدخل طولك ووزنك وسنخبرك إذا هذا المقاس مناسب لك"
              : "Enter your height and weight to see if this size fits you"
            }
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          {/* Gender Selection */}
          {category === "free" && (
            <div className="space-y-2">
              <Label>{language === "ar" ? "الجنس" : "Gender"}</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={gender === "men" ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setGender("men")}
                >
                  {language === "ar" ? "رجال" : "Men"}
                </Button>
                <Button
                  type="button"
                  variant={gender === "women" ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setGender("women")}
                >
                  {language === "ar" ? "نساء" : "Women"}
                </Button>
              </div>
            </div>
          )}
          
          {/* Height Input */}
          <div className="space-y-2">
            <Label htmlFor="height">{language === "ar" ? "الطول (سم)" : "Height (cm)"}</Label>
            <Input
              id="height"
              type="number"
              placeholder={language === "ar" ? "مثال: 170" : "e.g. 170"}
              value={height}
              onChange={(e) => {
                setHeight(e.target.value);
                setResult(null);
              }}
              min={100}
              max={250}
            />
          </div>
          
          {/* Weight Input */}
          <div className="space-y-2">
            <Label htmlFor="weight">{language === "ar" ? "الوزن (كغ)" : "Weight (kg)"}</Label>
            <Input
              id="weight"
              type="number"
              placeholder={language === "ar" ? "مثال: 70" : "e.g. 70"}
              value={weight}
              onChange={(e) => {
                setWeight(e.target.value);
                setResult(null);
              }}
              min={30}
              max={200}
            />
          </div>
          
          <Button 
            onClick={handleCalculate} 
            className="w-full gap-2"
            disabled={!isValidInput()}
          >
            <Calculator className="w-4 h-4" />
            {language === "ar" ? "اعرف النتيجة" : "Check if it fits"}
          </Button>
          
          {/* Result */}
          {result && (
            <Card className={cn(
              "border-2 transition-all",
              result.fit.level === "perfect" && "border-green-500 bg-green-500/5",
              result.fit.level === "good" && "border-blue-500 bg-blue-500/5",
              result.fit.level === "loose" && "border-yellow-500 bg-yellow-500/5",
              result.fit.level === "tight" && "border-orange-500 bg-orange-500/5",
              result.fit.level === "no" && "border-red-500 bg-red-500/5"
            )}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {language === "ar" ? "مقاسك المناسب:" : "Your recommended size:"}
                  </span>
                  <Badge variant="secondary" className="text-lg px-3">
                    {result.recommendedSize}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {language === "ar" ? "مقاس المنتج:" : "Product size:"}
                  </span>
                  <Badge variant="outline" className="text-lg px-3">
                    {productSize}
                  </Badge>
                </div>
                
                <div className={cn(
                  "flex items-center gap-2 p-3 rounded-lg text-center justify-center",
                  result.fit.level === "perfect" && "bg-green-500/10 text-green-700 dark:text-green-400",
                  result.fit.level === "good" && "bg-blue-500/10 text-blue-700 dark:text-blue-400",
                  result.fit.level === "loose" && "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
                  result.fit.level === "tight" && "bg-orange-500/10 text-orange-700 dark:text-orange-400",
                  result.fit.level === "no" && "bg-red-500/10 text-red-700 dark:text-red-400"
                )}>
                  {result.fit.level === "perfect" && <Check className="w-5 h-5" />}
                  {result.fit.level === "good" && <Check className="w-5 h-5" />}
                  {result.fit.level === "loose" && <HelpCircle className="w-5 h-5" />}
                  {result.fit.level === "tight" && <HelpCircle className="w-5 h-5" />}
                  {result.fit.level === "no" && <X className="w-5 h-5" />}
                  <span className="font-semibold">
                    {language === "ar" ? result.fit.messageAr : result.fit.message}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// =====================================================
// NEW ALGORITHM - Based on practical height/weight tables
// =====================================================

// Men's Tops Size Chart (T-shirts, shirts, blouses)
const MENS_TOPS_SIZES: { heightRange: [number, number]; weights: { min: number; max: number; size: string }[] }[] = [
  { 
    heightRange: [155, 169], // Short
    weights: [
      { min: 45, max: 56, size: "S" },
      { min: 57, max: 67, size: "M" },
      { min: 68, max: 78, size: "L" },
      { min: 79, max: 92, size: "XL" },
      { min: 93, max: 110, size: "XXL" },
    ]
  },
  { 
    heightRange: [170, 179], // Medium
    weights: [
      { min: 50, max: 62, size: "S" },
      { min: 63, max: 72, size: "M" },
      { min: 73, max: 82, size: "L" },
      { min: 83, max: 95, size: "XL" },
      { min: 96, max: 115, size: "XXL" },
    ]
  },
  { 
    heightRange: [180, 189], // Tall
    weights: [
      { min: 55, max: 67, size: "M" },
      { min: 68, max: 77, size: "L" },
      { min: 78, max: 90, size: "XL" },
      { min: 91, max: 105, size: "XXL" },
      { min: 106, max: 125, size: "3XL" },
    ]
  },
  { 
    heightRange: [190, 200], // Very Tall
    weights: [
      { min: 65, max: 75, size: "L" },
      { min: 76, max: 88, size: "XL" },
      { min: 89, max: 103, size: "XXL" },
      { min: 104, max: 120, size: "3XL" },
      { min: 121, max: 140, size: "4XL" },
    ]
  },
];

// Women's Tops Size Chart (blouses, shirts)
const WOMENS_TOPS_SIZES: { heightRange: [number, number]; weights: { min: number; max: number; size: string }[] }[] = [
  { 
    heightRange: [145, 154], // Short
    weights: [
      { min: 40, max: 48, size: "XS" },
      { min: 49, max: 56, size: "S" },
      { min: 57, max: 65, size: "M" },
      { min: 66, max: 75, size: "L" },
      { min: 76, max: 90, size: "XL" },
    ]
  },
  { 
    heightRange: [155, 164], // Medium
    weights: [
      { min: 42, max: 51, size: "XS" },
      { min: 52, max: 59, size: "S" },
      { min: 60, max: 68, size: "M" },
      { min: 69, max: 78, size: "L" },
      { min: 79, max: 95, size: "XL" },
    ]
  },
  { 
    heightRange: [165, 174], // Tall
    weights: [
      { min: 45, max: 55, size: "S" },
      { min: 56, max: 64, size: "M" },
      { min: 65, max: 74, size: "L" },
      { min: 75, max: 88, size: "XL" },
      { min: 89, max: 110, size: "XXL" },
    ]
  },
  { 
    heightRange: [175, 185], // Very Tall
    weights: [
      { min: 50, max: 60, size: "M" },
      { min: 61, max: 70, size: "L" },
      { min: 71, max: 85, size: "XL" },
      { min: 86, max: 105, size: "XXL" },
      { min: 106, max: 125, size: "3XL" },
    ]
  },
];

// Men's Pants - Waist (W) based on height and weight
const MENS_PANTS_WAIST: { heightRange: [number, number]; weights: { min: number; max: number; waist: number }[] }[] = [
  { 
    heightRange: [160, 169],
    weights: [
      { min: 50, max: 56, waist: 28 },
      { min: 57, max: 65, waist: 30 },
      { min: 66, max: 74, waist: 32 },
      { min: 75, max: 85, waist: 34 },
      { min: 86, max: 98, waist: 36 },
      { min: 99, max: 112, waist: 38 },
    ]
  },
  { 
    heightRange: [170, 179],
    weights: [
      { min: 55, max: 62, waist: 28 },
      { min: 63, max: 70, waist: 30 },
      { min: 71, max: 78, waist: 32 },
      { min: 79, max: 88, waist: 34 },
      { min: 89, max: 100, waist: 36 },
      { min: 101, max: 115, waist: 38 },
    ]
  },
  { 
    heightRange: [180, 189],
    weights: [
      { min: 60, max: 67, waist: 30 },
      { min: 68, max: 75, waist: 32 },
      { min: 76, max: 85, waist: 34 },
      { min: 86, max: 97, waist: 36 },
      { min: 98, max: 110, waist: 38 },
      { min: 111, max: 125, waist: 40 },
    ]
  },
  { 
    heightRange: [190, 200],
    weights: [
      { min: 70, max: 78, waist: 32 },
      { min: 79, max: 88, waist: 34 },
      { min: 89, max: 100, waist: 36 },
      { min: 101, max: 112, waist: 38 },
      { min: 113, max: 130, waist: 40 },
      { min: 131, max: 145, waist: 42 },
    ]
  },
];

// Men's Pants Length (Inseam) based on height
function getMensPantsLength(height: number): string {
  if (height >= 196) return "L38";
  if (height >= 186) return "L36";
  if (height >= 178) return "L34";
  if (height >= 170) return "L32";
  return "L30";
}

// Women's Pants - EU Size based on height and weight
const WOMENS_PANTS_SIZE: { heightRange: [number, number]; weights: { min: number; max: number; euSize: number }[] }[] = [
  { 
    heightRange: [145, 154],
    weights: [
      { min: 40, max: 46, euSize: 32 },
      { min: 47, max: 52, euSize: 34 },
      { min: 53, max: 58, euSize: 36 },
      { min: 59, max: 66, euSize: 38 },
      { min: 67, max: 75, euSize: 40 },
      { min: 76, max: 88, euSize: 42 },
    ]
  },
  { 
    heightRange: [155, 164],
    weights: [
      { min: 45, max: 52, euSize: 34 },
      { min: 53, max: 58, euSize: 36 },
      { min: 59, max: 65, euSize: 38 },
      { min: 66, max: 73, euSize: 40 },
      { min: 74, max: 82, euSize: 42 },
      { min: 83, max: 95, euSize: 44 },
    ]
  },
  { 
    heightRange: [165, 174],
    weights: [
      { min: 48, max: 55, euSize: 36 },
      { min: 56, max: 62, euSize: 38 },
      { min: 63, max: 70, euSize: 40 },
      { min: 71, max: 80, euSize: 42 },
      { min: 81, max: 92, euSize: 44 },
      { min: 93, max: 110, euSize: 46 },
    ]
  },
  { 
    heightRange: [175, 185],
    weights: [
      { min: 52, max: 60, euSize: 38 },
      { min: 61, max: 68, euSize: 40 },
      { min: 69, max: 78, euSize: 42 },
      { min: 79, max: 90, euSize: 44 },
      { min: 91, max: 105, euSize: 46 },
      { min: 106, max: 125, euSize: 48 },
    ]
  },
];

// Women's Pants Length based on height
function getWomensPantsLength(height: number): string {
  if (height >= 181) return "L36";
  if (height >= 173) return "L34";
  if (height >= 165) return "L32";
  if (height >= 155) return "L30";
  return "L28";
}

// W to letter size conversion for men's pants
function waistToLetterSize(waist: number): string {
  if (waist === 28) return "S";
  if (waist >= 30 && waist <= 32) return "M";
  if (waist === 34) return "L";
  if (waist === 36) return "XL";
  if (waist === 38) return "XXL";
  if (waist === 40) return "3XL";
  if (waist === 42) return "4XL";
  return "M";
}

// EU size to letter size conversion for women's pants  
function euToLetterSize(euSize: number): string {
  if (euSize === 32) return "XS";
  if (euSize === 34) return "S";
  if (euSize === 36) return "S";
  if (euSize === 38) return "M";
  if (euSize === 40) return "M";
  if (euSize === 42) return "L";
  if (euSize === 44) return "XL";
  if (euSize === 46) return "XXL";
  if (euSize === 48) return "3XL";
  return "M";
}

// Get size from lookup table
function findSizeInTable<T>(
  table: { heightRange: [number, number]; weights: T[] }[],
  height: number, 
  weight: number,
  getSizeFromWeight: (entry: T) => { min: number; max: number }
): T | null {
  // Find height range (extend boundaries for edge cases)
  let heightEntry = table.find(e => height >= e.heightRange[0] && height <= e.heightRange[1]);
  
  // If not found, use closest range
  if (!heightEntry) {
    if (height < table[0].heightRange[0]) {
      heightEntry = table[0];
    } else {
      heightEntry = table[table.length - 1];
    }
  }
  
  // Find weight range
  for (const weightEntry of heightEntry.weights) {
    const { min, max } = getSizeFromWeight(weightEntry);
    if (weight >= min && weight <= max) {
      return weightEntry;
    }
  }
  
  // If weight out of range, use closest
  const weights = heightEntry.weights;
  const firstWeight = getSizeFromWeight(weights[0]);
  const lastWeight = getSizeFromWeight(weights[weights.length - 1]);
  
  if (weight < firstWeight.min) return weights[0];
  if (weight > lastWeight.max) return weights[weights.length - 1];
  
  return null;
}

// Main function to get top size (shirts, blouses)
function getTopSize(height: number, weight: number, gender: "men" | "women"): { size: string; sizeRange: string } {
  const table = gender === "men" ? MENS_TOPS_SIZES : WOMENS_TOPS_SIZES;
  const result = findSizeInTable(table, height, weight, (e) => ({ min: e.min, max: e.max }));
  
  if (!result) return { size: "M", sizeRange: "M - L" };
  
  const size = result.size;
  const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];
  const idx = sizeOrder.indexOf(size);
  
  // Get range: current size and next size up (for flexibility)
  const nextSize = idx < sizeOrder.length - 1 ? sizeOrder[idx + 1] : size;
  
  return { 
    size, 
    sizeRange: size === nextSize ? size : `${size} - ${nextSize}` 
  };
}

// Main function to get men's pants size
function getMensPantsSize(height: number, weight: number): { waist: number; length: string; letterSize: string; sizeRange: string } {
  const result = findSizeInTable(MENS_PANTS_WAIST, height, weight, (e) => ({ min: e.min, max: e.max }));
  
  const waist = result?.waist || 32;
  const length = getMensPantsLength(height);
  const letterSize = waistToLetterSize(waist);
  
  // Next waist size for range
  const nextWaist = waist + 2;
  const nextLetter = waistToLetterSize(nextWaist);
  const sizeRange = letterSize === nextLetter ? `W${waist}` : `W${waist} - W${nextWaist}`;
  
  return { waist, length, letterSize, sizeRange };
}

// Main function to get women's pants size
function getWomensPantsSize(height: number, weight: number): { euSize: number; length: string; letterSize: string; sizeRange: string } {
  const result = findSizeInTable(WOMENS_PANTS_SIZE, height, weight, (e) => ({ min: e.min, max: e.max }));
  
  const euSize = result?.euSize || 38;
  const length = getWomensPantsLength(height);
  const letterSize = euToLetterSize(euSize);
  
  // Next EU size for range
  const nextEU = euSize + 2;
  const nextLetter = euToLetterSize(nextEU);
  const sizeRange = letterSize === nextLetter ? `EU ${euSize}` : `EU ${euSize} - EU ${nextEU}`;
  
  return { euSize, length, letterSize, sizeRange };
}

// Legacy function for body measurements (still used in some places)
function estimateBodyMeasurements(height: number, weight: number, gender: "men" | "women") {
  const bmi = weight / Math.pow(height / 100, 2);
  
  if (gender === "women") {
    const bust = Math.round(50 + weight * 0.50 + height * 0.08);
    const whtr = 0.20 + 0.01 * bmi;
    const waist = Math.round(height * whtr);
    const hips = Math.round(waist + 18 + bmi * 0.4);
    return { bust, waist, hips };
  } else {
    const chest = Math.round(44 + height * 0.10 + weight * 0.50);
    const whtr = 0.22 + 0.01 * bmi;
    const waist = Math.round(height * whtr);
    const hips = Math.round(waist + 6 + bmi * 0.3);
    return { chest, waist, hips };
  }
}

// Find best matching size range from our size database using body measurements
function findBestSizeFromMeasurements(
  measurements: { bust?: number; chest?: number; waist: number; hips: number },
  gender: "men" | "women"
): { size: string; minSize: string; maxSize: string; confidence: "high" | "medium" | "low"; matchDetails: string } {
  const sizeData = gender === "women" ? SIZE_DATABASE.women.clothing : SIZE_DATABASE.men.clothing;
  const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
  
  // Calculate scores for all sizes
  const sizeScores: { size: string; score: number; details: string }[] = [];
  
  for (const sizeEntry of sizeData) {
    let score = 0;
    const details: string[] = [];
    
    if (gender === "women" && measurements.bust && 'bust' in sizeEntry) {
      const bustRange = sizeEntry.bust as number[];
      const bustMid = (bustRange[0] + bustRange[1]) / 2;
      const bustDiff = Math.abs(measurements.bust - bustMid);
      score += bustDiff * 2;
      if (measurements.bust >= bustRange[0] && measurements.bust <= bustRange[1]) {
        details.push("bust:perfect");
      }
    }
    
    if (gender === "men" && measurements.chest && 'chest' in sizeEntry) {
      const chestRange = sizeEntry.chest as number[];
      const chestMid = (chestRange[0] + chestRange[1]) / 2;
      const chestDiff = Math.abs(measurements.chest - chestMid);
      score += chestDiff * 2;
      if (measurements.chest >= chestRange[0] && measurements.chest <= chestRange[1]) {
        details.push("chest:perfect");
      }
    }
    
    const waistRange = sizeEntry.waist;
    const waistMid = (waistRange[0] + waistRange[1]) / 2;
    const waistDiff = Math.abs(measurements.waist - waistMid);
    score += waistDiff * 1.5;
    if (measurements.waist >= waistRange[0] && measurements.waist <= waistRange[1]) {
      details.push("waist:perfect");
    }
    
    const hipsRange = sizeEntry.hips;
    const hipsMid = (hipsRange[0] + hipsRange[1]) / 2;
    const hipsDiff = Math.abs(measurements.hips - hipsMid);
    score += hipsDiff;
    if (measurements.hips >= hipsRange[0] && measurements.hips <= hipsRange[1]) {
      details.push("hips:perfect");
    }
    
    sizeScores.push({
      size: sizeEntry.standard,
      score,
      details: details.join(", ")
    });
  }
  
  // Sort by score (lowest = best fit)
  sizeScores.sort((a, b) => a.score - b.score);
  
  const bestMatch = sizeScores[0];
  const bestIndex = sizeOrder.indexOf(bestMatch.size);
  
  // Get the top 3 best matching sizes and find their range
  const topMatches = sizeScores.slice(0, 3);
  const topSizes = topMatches.map(m => sizeOrder.indexOf(m.size)).filter(i => i !== -1);
  
  // Only include sizes with reasonable scores (within 50% of best score or absolute threshold)
  const scoreThreshold = Math.max(bestMatch.score * 2, 20);
  const viableSizes = sizeScores.filter(s => s.score <= scoreThreshold);
  const viableIndices = viableSizes.map(s => sizeOrder.indexOf(s.size)).filter(i => i !== -1);
  
  // Calculate range based on viable sizes, not just adjacent
  let minIndex = bestIndex;
  let maxIndex = bestIndex;
  
  if (viableIndices.length > 0) {
    // Find the range of viable sizes, but don't go below the best match
    // This prevents showing XS when the best is S
    minIndex = Math.min(...viableIndices);
    maxIndex = Math.max(...viableIndices);
    
    // Important: Don't show sizes smaller than best if they're not actually a good fit
    // Only allow one size smaller if the score is very close
    const sizeSmallerIndex = bestIndex - 1;
    if (minIndex < bestIndex) {
      const smallerSizeScore = sizeScores.find(s => sizeOrder.indexOf(s.size) === sizeSmallerIndex);
      if (smallerSizeScore && smallerSizeScore.score > bestMatch.score * 1.5) {
        minIndex = bestIndex; // Don't include the smaller size
      }
    }
  }
  
  // Limit range to one size in each direction maximum
  minIndex = Math.max(minIndex, bestIndex - 1);
  maxIndex = Math.min(maxIndex, bestIndex + 1);
  
  // Make sure indices are valid
  minIndex = Math.max(0, minIndex);
  maxIndex = Math.min(sizeOrder.length - 1, maxIndex);
  
  // Always show a range of at least 2 sizes for flexibility
  // If min equals max (e.g., S-S), extend to include next size up
  if (minIndex === maxIndex && maxIndex < sizeOrder.length - 1) {
    maxIndex = maxIndex + 1;
  }
  // If still same (at the end of sizes), try to extend down
  if (minIndex === maxIndex && minIndex > 0) {
    minIndex = minIndex - 1;
  }
  
  const confidence = bestMatch.score < 10 ? "high" : bestMatch.score < 25 ? "medium" : "low";
  
  return { 
    size: bestMatch.size,
    minSize: sizeOrder[minIndex],
    maxSize: sizeOrder[maxIndex],
    confidence, 
    matchDetails: bestMatch.details || "approximate" 
  };
}

// Calculate pants size range from waist measurement
// Returns min and max sizes that would fit
function calculatePantsSizeRange(waistCm: number): { min: number; max: number; primary: number } {
  // Convert waist cm to approximate pants size (inches-based)
  // Pants sizes are typically waist in inches: 28, 30, 32, 34, 36, 38, 40, 42, 44
  const waistInches = waistCm / 2.54;
  const sizes = [28, 30, 32, 34, 36, 38, 40, 42, 44];
  
  // Find the primary (closest) size
  let primaryIndex = 0;
  let minDiff = Math.abs(waistInches - sizes[0]);
  
  for (let i = 0; i < sizes.length; i++) {
    const diff = Math.abs(waistInches - sizes[i]);
    if (diff < minDiff) {
      minDiff = diff;
      primaryIndex = i;
    }
  }
  
  // Calculate range based on where waist falls
  // If waist is close to a size boundary, include adjacent size
  const primary = sizes[primaryIndex];
  
  // Determine range - usually current size ± 1 step (2 inches)
  // This accounts for different brands/cuts and personal preference
  let minSize = primary;
  let maxSize = primary;
  
  // If waist is smaller than primary, can potentially fit one size down
  if (waistInches < primary && primaryIndex > 0) {
    minSize = sizes[primaryIndex - 1];
  }
  
  // If waist is close to primary or larger, can potentially fit one size up for looser fit
  if (waistInches >= primary - 1 && primaryIndex < sizes.length - 1) {
    maxSize = sizes[primaryIndex + 1];
  }
  
  // Always show at least 2 sizes for flexibility
  if (minSize === maxSize && primaryIndex > 0) {
    minSize = sizes[primaryIndex - 1];
  } else if (minSize === maxSize && primaryIndex < sizes.length - 1) {
    maxSize = sizes[primaryIndex + 1];
  }
  
  return { min: minSize, max: maxSize, primary };
}

// Body Size Search Component - Find products by height and weight
interface BodySizeSearchProps {
  onSearch: (recommendedSize: string, gender: "men" | "women", measurements: { chest?: number; bust?: number; waist: number; hips: number }) => void;
}

export function BodySizeSearch({ onSearch }: BodySizeSearchProps) {
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [gender, setGender] = useState<"men" | "women">("men");
  const [clothingType, setClothingType] = useState<"tops" | "pants">("tops");

  const isValidInput = () => {
    const h = parseInt(height);
    const w = parseInt(weight);
    return h >= 100 && h <= 250 && w >= 30 && w <= 200;
  };

  const getCalculatedData = () => {
    if (!isValidInput()) return null;
    const h = parseInt(height);
    const w = parseInt(weight);
    
    // Get top size using new algorithm
    const topSize = getTopSize(h, w, gender);
    
    // Get pants size using new algorithm (different for men vs women)
    const pantsSize = gender === "men" 
      ? getMensPantsSize(h, w)
      : getWomensPantsSize(h, w);
    
    return { topSize, pantsSize, height: h, weight: w };
  };

  const handleSearch = () => {
    const data = getCalculatedData();
    if (data) {
      // Use pants letter size or top size based on selection
      const sizeToUse = clothingType === "pants" 
        ? (gender === "men" ? (data.pantsSize as ReturnType<typeof getMensPantsSize>).waist.toString() : data.pantsSize.letterSize)
        : data.topSize.size;
      onSearch(sizeToUse, gender, { waist: 0, hips: 0 });
      setIsOpen(false);
    }
  };

  const calcData = getCalculatedData();

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="lg"
          className="gap-3 py-6 px-6 text-base font-semibold bg-gradient-to-r from-primary/10 to-accent/10 border-2 border-primary/30 hover:border-primary/50 shadow-md hover:shadow-lg transition-all"
          data-testid="button-body-size-search"
        >
          <Ruler className="w-5 h-5 text-primary" />
          {language === "ar" ? "🔍 ابحث حسب مقاسك" : "🔍 Find My Size"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {language === "ar" ? "ابحث عن ملابس تناسبك" : "Find clothes that fit you"}
          </DialogTitle>
          <DialogDescription>
            {language === "ar" 
              ? "أدخل طولك ووزنك وسنحسب مقاساتك ونعرض لك الملابس المناسبة"
              : "Enter your height and weight - we'll calculate your measurements and show matching clothes"
            }
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          {/* Gender Selection */}
          <div className="space-y-2">
            <Label>{language === "ar" ? "أبحث في قسم" : "Search in"}</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={gender === "men" ? "default" : "outline"}
                size="lg"
                className="flex-1 py-4"
                onClick={() => setGender("men")}
              >
                {language === "ar" ? "👔 رجالي" : "👔 Men's"}
              </Button>
              <Button
                type="button"
                variant={gender === "women" ? "default" : "outline"}
                size="lg"
                className="flex-1 py-4"
                onClick={() => setGender("women")}
              >
                {language === "ar" ? "👗 نسائي" : "👗 Women's"}
              </Button>
            </div>
          </div>
          
          {/* Clothing Type Selection */}
          <div className="space-y-2">
            <Label>{language === "ar" ? "نوع القطعة" : "Clothing type"}</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={clothingType === "tops" ? "default" : "outline"}
                size="sm"
                className="flex-1"
                onClick={() => setClothingType("tops")}
              >
                {language === "ar" ? "👕 قمصان/بلوزات" : "👕 Tops/Shirts"}
              </Button>
              <Button
                type="button"
                variant={clothingType === "pants" ? "default" : "outline"}
                size="sm"
                className="flex-1"
                onClick={() => setClothingType("pants")}
              >
                {language === "ar" ? "👖 بناطيل" : "👖 Pants"}
              </Button>
            </div>
          </div>
          
          {/* Height Input */}
          <div className="space-y-2">
            <Label htmlFor="search-height" className="text-base">
              {language === "ar" ? "الطول (سم)" : "Height (cm)"}
            </Label>
            <Input
              id="search-height"
              type="number"
              placeholder={language === "ar" ? "مثال: 170" : "e.g. 170"}
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              min={100}
              max={250}
              className="h-12 text-lg"
            />
          </div>
          
          {/* Weight Input */}
          <div className="space-y-2">
            <Label htmlFor="search-weight" className="text-base">
              {language === "ar" ? "الوزن (كغ)" : "Weight (kg)"}
            </Label>
            <Input
              id="search-weight"
              type="number"
              placeholder={language === "ar" ? "مثال: 70" : "e.g. 70"}
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              min={30}
              max={200}
              className="h-12 text-lg"
            />
          </div>
          
          {/* Show calculated size */}
          {calcData && (
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <Calculator className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-sm">
                    {language === "ar" ? "مقاسك المناسب:" : "Your recommended size:"}
                  </span>
                </div>
                
                {/* Show size based on clothing type */}
                {clothingType === "tops" ? (
                  <div className="flex flex-col items-center gap-2">
                    <Badge className="text-2xl px-8 py-3 bg-green-600">
                      {calcData.topSize.sizeRange}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {language === "ar" 
                        ? `المقاس الأمثل: ${calcData.topSize.size}` 
                        : `Best fit: ${calcData.topSize.size}`}
                    </span>
                    <div className="text-xs text-muted-foreground mt-1">
                      {language === "ar" 
                        ? `(${calcData.height}سم / ${calcData.weight}كغ)`
                        : `(${calcData.height}cm / ${calcData.weight}kg)`}
                    </div>
                  </div>
                ) : gender === "men" ? (
                  <div className="flex flex-col items-center gap-2">
                    <Badge className="text-2xl px-8 py-3 bg-blue-600">
                      W{(calcData.pantsSize as ReturnType<typeof getMensPantsSize>).waist} {(calcData.pantsSize as ReturnType<typeof getMensPantsSize>).length}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {language === "ar" 
                        ? `بالحروف: ${calcData.pantsSize.letterSize}` 
                        : `Letter size: ${calcData.pantsSize.letterSize}`}
                    </span>
                    <div className="text-xs text-muted-foreground mt-1">
                      {language === "ar" 
                        ? `(${calcData.height}سم / ${calcData.weight}كغ)`
                        : `(${calcData.height}cm / ${calcData.weight}kg)`}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Badge className="text-2xl px-8 py-3 bg-pink-600">
                      EU {(calcData.pantsSize as ReturnType<typeof getWomensPantsSize>).euSize} {(calcData.pantsSize as ReturnType<typeof getWomensPantsSize>).length}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {language === "ar" 
                        ? `بالحروف: ${calcData.pantsSize.letterSize}` 
                        : `Letter size: ${calcData.pantsSize.letterSize}`}
                    </span>
                    <div className="text-xs text-muted-foreground mt-1">
                      {language === "ar" 
                        ? `(${calcData.height}سم / ${calcData.weight}كغ)`
                        : `(${calcData.height}cm / ${calcData.weight}kg)`}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
          
          <Button 
            onClick={handleSearch} 
            size="lg"
            className="w-full gap-2 py-6 text-lg"
            disabled={!isValidInput()}
          >
            <Search className="w-5 h-5" />
            {language === "ar" ? "اعرض الملابس المناسبة" : "Show matching clothes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
