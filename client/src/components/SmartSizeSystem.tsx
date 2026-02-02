import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Ruler, Calculator, HelpCircle, Sparkles, Check } from "lucide-react";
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
  pants: [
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
export function getEquivalentSizes(
  sizeInput: string,
  category: string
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
  
  // Check pants sizes
  if (parsed.type === "number" && !parsed.isShoe) {
    const num = parseInt(parsed.value);
    const pants = SIZE_DATABASE.pants.find(p => p.size === num);
    if (pants) {
      return {
        original: sizeInput,
        waist: `${pants.waist} سم`,
        hips: `${pants.hips[0]}-${pants.hips[1]} سم`,
      };
    }
  }
  
  // Check clothing sizes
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
    const bustOrChest = gender === "women" ? match.bust : (match as any).chest;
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
      
      const bustRange = gender === "women" ? size.bust : (size as any).chest;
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
  showCalculator = false 
}: { 
  size: string; 
  category: string;
  showCalculator?: boolean;
}) {
  const { language, isRTL } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  
  const equivalents = useMemo(() => getEquivalentSizes(size, category), [size, category]);
  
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
  onChange,
  language,
}: {
  value: string;
  category: string;
  onChange: (size: string) => void;
  language: string;
}) {
  const [inputValue, setInputValue] = useState(value);
  const equivalents = useMemo(() => getEquivalentSizes(value, category), [value, category]);
  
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
        <Label>{language === "ar" ? "المقاس (اكتب أو اختر)" : "Size (type or select)"}</Label>
        <Input
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            const parsed = parseSize(e.target.value);
            onChange(parsed.value || e.target.value);
          }}
          placeholder={language === "ar" ? "مثال: M أو EU 40 أو UK 12" : "e.g., M or EU 40 or UK 12"}
          data-testid="input-size"
        />
      </div>
      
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
