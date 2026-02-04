import { useState, useRef, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/language-context";
import { useAdmin } from "@/contexts/admin-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { 
  Plus, Pencil, Trash2, Package, Users, Gift, ShoppingBag, 
  LayoutDashboard, LogOut, Menu, X, Settings, ChevronLeft, ChevronRight, Upload, Loader2, Download,
  ShoppingCart, TrendingUp, Clock, Truck, CheckCircle2, XCircle, Eye, BarChart3, DollarSign, MapPin, Calendar, Sparkles,
  Search, ChevronsLeft, ChevronsRight, Filter, ExternalLink, ImageIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product, InsertProduct, SubCategory, Order, OrderStatus, OrderWithItems, OrderItem } from "@shared/schema";
import { AdminSizeInput, getEquivalentSizes } from "@/components/SmartSizeSystem";

const subCategoriesByCategory = {
  men: ["pants", "tshirts", "shirts", "jackets"],
  women: ["dresses", "blouses", "shirts", "skirts", "pants", "jackets", "khaleeji"],
  free: ["pants", "tshirts", "shirts", "jackets", "dresses", "blouses", "skirts", "khaleeji", "accessories"],
};

// Clothing size systems
// Only letter sizes are used (AI converts numeric to letters)
const sizeTypes = [
  { value: "standard", labelAr: "المقاسات", labelEn: "Sizes" },
];

// Standard letter sizes
// Letter sizes only (AI converts numeric sizes to letters)
const standardSizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];

// Pants sizes (waist measurements with optional length)
const pantsSizes = [
  "W28", "W29", "W30", "W31", "W32", "W33", "W34", "W36", "W38", "W40", "W42", "W44"
];

// Combined sizes for filtering and display
const sizes = [...standardSizes, ...pantsSizes];
const conditions = ["excellent", "good", "fair"] as const;
const colors = [
  { value: "#000000", labelAr: "أسود", labelEn: "Black" },
  { value: "#FFFFFF", labelAr: "أبيض", labelEn: "White" },
  { value: "#1E3A5F", labelAr: "كحلي", labelEn: "Navy" },
  { value: "#808080", labelAr: "رمادي", labelEn: "Gray" },
  { value: "#C0C0C0", labelAr: "فضي", labelEn: "Silver" },
  { value: "#8B4513", labelAr: "بني", labelEn: "Brown" },
  { value: "#D2691E", labelAr: "بني فاتح", labelEn: "Light Brown" },
  { value: "#F5DEB3", labelAr: "بيج", labelEn: "Beige" },
  { value: "#DEB887", labelAr: "بني رملي", labelEn: "Tan" },
  { value: "#FFE4C4", labelAr: "خوخي", labelEn: "Peach" },
  { value: "#FF69B4", labelAr: "وردي", labelEn: "Pink" },
  { value: "#FFB6C1", labelAr: "وردي فاتح", labelEn: "Light Pink" },
  { value: "#FF1493", labelAr: "وردي غامق", labelEn: "Hot Pink" },
  { value: "#C71585", labelAr: "أرجواني وردي", labelEn: "Magenta" },
  { value: "#FF0000", labelAr: "أحمر", labelEn: "Red" },
  { value: "#DC143C", labelAr: "قرمزي", labelEn: "Crimson" },
  { value: "#8B0000", labelAr: "أحمر داكن", labelEn: "Dark Red" },
  { value: "#800000", labelAr: "كستنائي", labelEn: "Maroon" },
  { value: "#FF4500", labelAr: "برتقالي أحمر", labelEn: "Orange Red" },
  { value: "#FFA500", labelAr: "برتقالي", labelEn: "Orange" },
  { value: "#FFD700", labelAr: "ذهبي", labelEn: "Gold" },
  { value: "#FFFF00", labelAr: "أصفر", labelEn: "Yellow" },
  { value: "#FFFACD", labelAr: "أصفر فاتح", labelEn: "Light Yellow" },
  { value: "#F0E68C", labelAr: "كاكي", labelEn: "Khaki" },
  { value: "#BDB76B", labelAr: "زيتوني", labelEn: "Olive" },
  { value: "#00FF00", labelAr: "أخضر ليموني", labelEn: "Lime" },
  { value: "#32CD32", labelAr: "أخضر فاتح", labelEn: "Lime Green" },
  { value: "#008000", labelAr: "أخضر", labelEn: "Green" },
  { value: "#006400", labelAr: "أخضر داكن", labelEn: "Dark Green" },
  { value: "#2E8B57", labelAr: "أخضر بحري", labelEn: "Sea Green" },
  { value: "#008080", labelAr: "تركواز غامق", labelEn: "Teal" },
  { value: "#00FFFF", labelAr: "سماوي", labelEn: "Cyan" },
  { value: "#40E0D0", labelAr: "تركواز", labelEn: "Turquoise" },
  { value: "#87CEEB", labelAr: "أزرق سماوي", labelEn: "Sky Blue" },
  { value: "#ADD8E6", labelAr: "أزرق فاتح", labelEn: "Light Blue" },
  { value: "#0000FF", labelAr: "أزرق", labelEn: "Blue" },
  { value: "#4169E1", labelAr: "أزرق ملكي", labelEn: "Royal Blue" },
  { value: "#00008B", labelAr: "أزرق داكن", labelEn: "Dark Blue" },
  { value: "#4B0082", labelAr: "نيلي", labelEn: "Indigo" },
  { value: "#800080", labelAr: "بنفسجي", labelEn: "Purple" },
  { value: "#9400D3", labelAr: "بنفسجي غامق", labelEn: "Dark Violet" },
  { value: "#DA70D6", labelAr: "أوركيد", labelEn: "Orchid" },
  { value: "#DDA0DD", labelAr: "خوخي بنفسجي", labelEn: "Plum" },
  { value: "#E6E6FA", labelAr: "لافندر", labelEn: "Lavender" },
  { value: "#FFFFF0", labelAr: "عاجي", labelEn: "Ivory" },
  { value: "#F5F5DC", labelAr: "كريمي", labelEn: "Cream" },
  { value: "#708090", labelAr: "رمادي أردوازي", labelEn: "Slate Gray" },
  { value: "#2F4F4F", labelAr: "رمادي داكن", labelEn: "Dark Slate" },
  { value: "#A52A2A", labelAr: "نبيتي", labelEn: "Burgundy" },
  { value: "#CD853F", labelAr: "جملي", labelEn: "Camel" },
  { value: "#BC8F8F", labelAr: "وردي مغبر", labelEn: "Dusty Rose" },
  { value: "#E0FFFF", labelAr: "أزرق ثلجي", labelEn: "Ice Blue" },
  { value: "#98FB98", labelAr: "أخضر فاتح نعناعي", labelEn: "Mint Green" },
  { value: "#FF7F50", labelAr: "مرجاني", labelEn: "Coral" },
  { value: "#FA8072", labelAr: "سلموني", labelEn: "Salmon" },
  { value: "#FAEBD7", labelAr: "أنتيك أبيض", labelEn: "Antique White" },
  { value: "#D3D3D3", labelAr: "رمادي فاتح", labelEn: "Light Gray" },
  { value: "#A9A9A9", labelAr: "رمادي متوسط", labelEn: "Medium Gray" },
  { value: "#696969", labelAr: "رمادي غامق", labelEn: "Dim Gray" },
  { value: "#MULTI", labelAr: "متعدد الألوان", labelEn: "Multicolor" },
];

const brands = [
  "Adidas", "Aeropostale", "ASOS", "Balenciaga", "Banana Republic", "Bershka",
  "Burberry", "Calvin Klein", "Chanel", "Coach", "Columbia", "Converse",
  "Diesel", "Dior", "DKNY", "Dolce & Gabbana", "Express", "Fendi",
  "Forever 21", "Gap", "Givenchy", "Guess", "Gucci", "H&M",
  "Hermès", "Hollister", "Hugo Boss", "Jack & Jones", "Kiabi", "Lacoste",
  "LC Waikiki", "Lee", "Levi's", "Louis Vuitton", "Mango", "Marc Jacobs",
  "Massimo Dutti", "Michael Kors", "New Balance", "New Look", "Nike", "Old Navy",
  "Only", "Prada", "Primark", "Pull & Bear", "Puma", "Ralph Lauren",
  "Reebok", "Reserved", "River Island", "Sandro", "Shein", "Springfield",
  "Stradivarius", "Superdry", "Ted Baker", "The North Face", "Tommy Hilfiger", "Topman",
  "Topshop", "Under Armour", "Uniqlo", "United Colors of Benetton", "Valentino", "Vans",
  "Versace", "Victoria's Secret", "Wrangler", "Zara", "أخرى / Other"
];

const defaultProduct: Omit<InsertProduct, "id"> = {
  name: "",
  nameAr: "",
  brand: "",
  description: "",
  descriptionAr: "",
  price: 0,
  originalPrice: undefined,
  category: "men",
  subCategory: "pants",
  forGender: undefined,
  size: "M",
  color: "#000000",
  colorAr: "أسود",
  availableSizes: null,
  availableColors: null,
  isNew: false,
  condition: "excellent",
  imageUrl: "",
  images: null,
  inStock: true,
};

type ActiveSection = "dashboard" | "orders" | "sales" | "products" | "freeCodes" | "settings";

interface FreeCode {
  code: string;
  createdAt: number;
  used: boolean;
}

interface ProductFormProps {
  data: Omit<InsertProduct, "id"> | Product;
  onChange: (field: keyof InsertProduct, value: unknown) => void;
  onBatchUpdate: (updates: Partial<InsertProduct>) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  submitLabel: string;
  language: string;
  t: ReturnType<typeof useLanguage>["t"];
  toast: ReturnType<typeof useToast>["toast"];
}

function ProductForm({ 
  data, 
  onChange, 
  onBatchUpdate,
  onSubmit, 
  isSubmitting,
  submitLabel,
  language,
  t,
  toast
}: ProductFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [brandOpen, setBrandOpen] = useState(false);

  // Parse images from JSON string
  const imagesList: string[] = data.images ? (typeof data.images === 'string' ? JSON.parse(data.images) : data.images) : [];
  const allImages = data.imageUrl ? [data.imageUrl, ...imagesList] : imagesList;

  const handleAIAnalyze = async () => {
    if (allImages.length === 0) {
      toast({ 
        title: language === "ar" ? "يرجى رفع صورة أولاً" : "Please upload an image first", 
        variant: "destructive" 
      });
      return;
    }

    const validCategories = ["men", "women"];
    const validSubCategoriesMap: Record<string, string[]> = {
      men: ["pants", "tshirts", "shirts", "jackets"],
      women: ["dresses", "blouses", "shirts", "skirts", "pants", "jackets", "khaleeji"],
    };
    const validConditions = ["excellent", "good", "fair"];
    const validColorHexes = colors.map(c => c.value);

    setIsAnalyzing(true);
    try {
      const response = await apiRequest("POST", "/api/analyze-images", { imageUrls: allImages });
      const analysis = await response.json();
      
      // Build all updates first, then apply them all at once to avoid state batching issues
      const updates: Partial<InsertProduct> = {};
      let fieldsApplied = 0;
      
      if (analysis.brand && typeof analysis.brand === "string") {
        updates.brand = analysis.brand;
        fieldsApplied++;
      }
      
      let appliedCategory = data.category;
      if (analysis.category && validCategories.includes(analysis.category)) {
        updates.category = analysis.category;
        appliedCategory = analysis.category;
        fieldsApplied++;
      }
      
      if (analysis.colorHex && validColorHexes.includes(analysis.colorHex)) {
        updates.color = analysis.colorHex;
        fieldsApplied++;
      }
      if (analysis.colorAr) {
        updates.colorAr = analysis.colorAr;
      }
      
      const validSubs = validSubCategoriesMap[appliedCategory] || [];
      console.log("AI subCategory:", analysis.subCategory, "appliedCategory:", appliedCategory, "validSubs:", validSubs);
      if (analysis.subCategory && validSubs.includes(analysis.subCategory)) {
        updates.subCategory = analysis.subCategory;
        fieldsApplied++;
        console.log("SubCategory applied:", analysis.subCategory);
      } else {
        console.log("SubCategory NOT applied - validation failed");
      }
      
      if (analysis.condition && validConditions.includes(analysis.condition)) {
        updates.condition = analysis.condition;
        fieldsApplied++;
      }
      
      // Apply size if detected from image labels
      if (analysis.size && typeof analysis.size === "string" && analysis.size.trim() !== "") {
        const detectedSize = analysis.size.trim();
        updates.size = detectedSize;
        // Also add to availableSizes array
        updates.availableSizes = JSON.stringify([detectedSize]);
        fieldsApplied++;
      }
      
      // Apply price (1-10 JOD range for thrift store)
      if (analysis.price) {
        const price = typeof analysis.price === "number" ? analysis.price : parseInt(analysis.price);
        if (!isNaN(price) && price >= 1 && price <= 10) {
          updates.price = price;
          fieldsApplied++;
        }
      }
      
      // Apply original price (higher than sale price)
      if (analysis.originalPrice) {
        const originalPrice = typeof analysis.originalPrice === "number" ? analysis.originalPrice : parseInt(analysis.originalPrice);
        if (!isNaN(originalPrice) && originalPrice > 10) {
          updates.originalPrice = originalPrice;
          fieldsApplied++;
        }
      }
      
      if (analysis.descriptionEn) {
        updates.description = analysis.descriptionEn;
        fieldsApplied++;
      }
      if (analysis.descriptionAr) {
        updates.descriptionAr = analysis.descriptionAr;
        fieldsApplied++;
      }
      if (analysis.suggestedNameEn) {
        updates.name = analysis.suggestedNameEn;
        fieldsApplied++;
      }
      if (analysis.suggestedNameAr) {
        updates.nameAr = analysis.suggestedNameAr;
        fieldsApplied++;
      }
      
      // Apply all updates at once using the batch update function
      console.log("Applying batch updates:", updates);
      onBatchUpdate(updates);

      if (fieldsApplied > 0) {
        toast({ 
          title: language === "ar" ? "تم التحليل بنجاح!" : "Analysis complete!",
          description: language === "ar" 
            ? `تم ملء ${fieldsApplied} حقول تلقائياً` 
            : `${fieldsApplied} fields auto-filled`
        });
      } else {
        toast({ 
          title: language === "ar" ? "لم يتم العثور على بيانات" : "No data found",
          description: language === "ar" 
            ? "لم يتمكن الذكاء الاصطناعي من تحليل الصورة" 
            : "AI could not analyze the image",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("AI analysis error:", error);
      toast({ 
        title: language === "ar" ? "فشل التحليل" : "Analysis failed", 
        variant: "destructive" 
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const formData = new FormData();
        formData.append("image", file);

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Upload failed");
        }

        const result = await response.json();
        return result.url;
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      
      // First image becomes the main imageUrl, rest go to images array
      if (!data.imageUrl && uploadedUrls.length > 0) {
        onChange("imageUrl", uploadedUrls[0]);
        if (uploadedUrls.length > 1) {
          const newImagesList = [...imagesList, ...uploadedUrls.slice(1)];
          onChange("images", JSON.stringify(newImagesList));
        }
      } else {
        const newImagesList = [...imagesList, ...uploadedUrls];
        onChange("images", JSON.stringify(newImagesList));
      }
      
      toast({ 
        title: language === "ar" ? "تم رفع الصور بنجاح" : "Images uploaded successfully",
        description: language === "ar" ? `تم رفع ${uploadedUrls.length} صورة` : `${uploadedUrls.length} images uploaded`
      });
    } catch (error) {
      console.error("Upload error:", error);
      toast({ 
        title: language === "ar" ? "فشل رفع الصورة" : "Image upload failed", 
        variant: "destructive" 
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveImage = (index: number) => {
    if (index === 0 && data.imageUrl) {
      // Remove main image - promote first from images list
      if (imagesList.length > 0) {
        onChange("imageUrl", imagesList[0]);
        onChange("images", JSON.stringify(imagesList.slice(1)));
      } else {
        onChange("imageUrl", "");
      }
    } else {
      // Remove from images list
      const adjustedIndex = data.imageUrl ? index - 1 : index;
      const newImagesList = imagesList.filter((_, i) => i !== adjustedIndex);
      onChange("images", newImagesList.length > 0 ? JSON.stringify(newImagesList) : null);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
  <form onSubmit={handleFormSubmit} className="grid gap-4 py-4">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>{t.admin.productNameAr}</Label>
        <Input
          value={data.nameAr}
          onChange={e => onChange("nameAr", e.target.value)}
          placeholder="اسم المنتج بالعربي"
          dir="rtl"
          data-testid="input-product-name-ar"
        />
      </div>
      <div className="space-y-2">
        <Label>{t.admin.productNameEn}</Label>
        <Input
          value={data.name}
          onChange={e => onChange("name", e.target.value)}
          placeholder="Product name in English"
          dir="ltr"
          data-testid="input-product-name-en"
        />
      </div>
    </div>

    <div className="space-y-2">
      <Label>{language === "ar" ? "البراند" : "Brand"}</Label>
      <Popover open={brandOpen} onOpenChange={setBrandOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={brandOpen}
            className="w-full justify-between font-normal"
            data-testid="select-brand"
          >
            {data.brand || (language === "ar" ? "اختر البراند..." : "Select brand...")}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder={language === "ar" ? "ابحث عن البراند..." : "Search brand..."} />
            <CommandList className="max-h-[200px]">
              <CommandEmpty>{language === "ar" ? "لا يوجد براند بهذا الاسم" : "No brand found"}</CommandEmpty>
              <CommandGroup>
                <CommandItem
                  value=""
                  onSelect={() => {
                    onChange("brand", "");
                    setBrandOpen(false);
                  }}
                >
                  <Check className={cn("mr-2 h-4 w-4", !data.brand ? "opacity-100" : "opacity-0")} />
                  {language === "ar" ? "بدون براند" : "No brand"}
                </CommandItem>
                {brands.map((brand) => (
                  <CommandItem
                    key={brand}
                    value={brand}
                    onSelect={() => {
                      onChange("brand", brand);
                      setBrandOpen(false);
                    }}
                  >
                    <Check className={cn("mr-2 h-4 w-4", data.brand === brand ? "opacity-100" : "opacity-0")} />
                    {brand}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>{t.admin.descriptionAr}</Label>
        <Textarea
          value={data.descriptionAr}
          onChange={e => onChange("descriptionAr", e.target.value)}
          placeholder="وصف المنتج بالعربي"
          dir="rtl"
          data-testid="input-description-ar"
        />
      </div>
      <div className="space-y-2">
        <Label>{t.admin.descriptionEn}</Label>
        <Textarea
          value={data.description}
          onChange={e => onChange("description", e.target.value)}
          placeholder="Product description in English"
          dir="ltr"
          data-testid="input-description-en"
        />
      </div>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="space-y-2">
        <Label>{t.admin.price}</Label>
        <Input
          type="number"
          value={data.category === "free" ? 0 : data.price}
          onChange={e => {
            const newPrice = parseFloat(e.target.value) || 0;
            onChange("price", newPrice);
            if (newPrice === 0 && data.category !== "free") {
              onChange("category", "free");
              onChange("forGender", "men");
            }
          }}
          min={0}
          step={0.5}
          disabled={data.category === "free"}
          className={data.category === "free" ? "bg-muted" : ""}
          data-testid="input-price"
        />
        {data.category === "free" && (
          <p className="text-xs text-green-600">{language === "ar" ? "منتج مجاني - السعر 0" : "Free product - Price is 0"}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label>{t.admin.originalPrice}</Label>
        <Input
          type="number"
          value={data.category === "free" ? "" : (data.originalPrice || "")}
          onChange={e => onChange("originalPrice", e.target.value ? parseFloat(e.target.value) : undefined)}
          min={0}
          step={0.5}
          disabled={data.category === "free"}
          className={data.category === "free" ? "bg-muted" : ""}
          data-testid="input-original-price"
        />
      </div>
      <div className="space-y-2">
        <Label>{t.admin.category}</Label>
        <Select 
          value={data.category} 
          onValueChange={v => {
            onChange("category", v);
            if (v === "free") {
              onChange("price", 0);
              onChange("originalPrice", undefined);
            }
          }}
        >
          <SelectTrigger data-testid="select-category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="men">{t.nav.men}</SelectItem>
            <SelectItem value="women">{t.nav.women}</SelectItem>
            <SelectItem value="free">{t.nav.free}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {data.category === "free" && (
        <div className="space-y-2">
          <Label>{language === "ar" ? "القسم (رجال/نساء)" : "For Gender"}</Label>
          <Select 
            value={data.forGender || "men"} 
            onValueChange={v => onChange("forGender", v)}
          >
            <SelectTrigger data-testid="select-for-gender">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="men">{t.nav.men}</SelectItem>
              <SelectItem value="women">{t.nav.women}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="space-y-2">
        <Label>{t.admin.subCategory}</Label>
        <Select 
          key={`${data.category}-${data.subCategory}`}
          value={data.subCategory} 
          onValueChange={v => onChange("subCategory", v)}
        >
          <SelectTrigger data-testid="select-subcategory">
            <SelectValue placeholder={language === "ar" ? "اختر القسم الفرعي" : "Select subcategory"} />
          </SelectTrigger>
          <SelectContent>
            {subCategoriesByCategory[data.category as keyof typeof subCategoriesByCategory].map(sub => (
              <SelectItem key={sub} value={sub}>
                {t.subCategories[sub as keyof typeof t.subCategories]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="col-span-2">
        <AdminSizeInput
          value={data.size}
          category={data.category}
          onChange={(size) => onChange("size", size)}
          language={language}
        />
      </div>
      <div className="space-y-2">
        <Label>{t.common.color}</Label>
        <Select value={data.color} onValueChange={v => onChange("color", v)}>
          <SelectTrigger data-testid="select-color">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {colors.map(color => (
              <SelectItem key={color.value} value={color.value}>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: color.value }} />
                  {language === "ar" ? color.labelAr : color.labelEn}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>{t.common.condition}</Label>
        <Select value={data.condition} onValueChange={v => onChange("condition", v)}>
          <SelectTrigger data-testid="select-condition">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {conditions.map(cond => (
              <SelectItem key={cond} value={cond}>
                {t.condition[cond]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>{t.admin.inStock}</Label>
        <div className="flex items-center h-9 gap-2">
          <Switch
            checked={data.inStock}
            onCheckedChange={v => onChange("inStock", v)}
            data-testid="switch-in-stock"
          />
          <span className="text-sm text-muted-foreground">
            {data.inStock ? t.common.available : t.common.unavailable}
          </span>
        </div>
      </div>
      <div className="space-y-2">
        <Label>{language === "ar" ? "حالة المنتج" : "Product Status"}</Label>
        <div className="flex items-center h-9 gap-2">
          <Switch
            checked={data.isNew || false}
            onCheckedChange={v => onChange("isNew", v)}
            data-testid="switch-is-new"
          />
          <span className="text-sm text-muted-foreground">
            {data.isNew ? (language === "ar" ? "جديد" : "New") : (language === "ar" ? "مستعمل" : "Used")}
          </span>
        </div>
      </div>
    </div>

    <div className="space-y-4">
      <div className="space-y-2">
        <Label>{language === "ar" ? "الأحجام المتوفرة" : "Available Sizes"}</Label>
        <p className="text-xs text-muted-foreground">
          {language === "ar" ? "اضغط لتحديد الأحجام المتوفرة لهذا المنتج" : "Click to select available sizes for this product"}
        </p>
        
        {/* Quick size selection - always show standard sizes, add pants sizes when pants selected */}
        {(() => {
          const selectedSizes: string[] = data.availableSizes ? JSON.parse(data.availableSizes) : [];
          const isPants = data.subCategory === "pants";
          
          const toggleSize = (size: string) => {
            const newSizes = selectedSizes.includes(size) 
              ? selectedSizes.filter(s => s !== size)
              : [...selectedSizes, size];
            onChange("availableSizes", newSizes.length > 0 ? JSON.stringify(newSizes) : null);
          };
          
          return (
            <div className="space-y-3">
              {/* Standard letter sizes - always shown */}
              <div className="flex flex-wrap gap-1">
                {standardSizes.map(size => (
                  <Button
                    key={size}
                    type="button"
                    variant={selectedSizes.includes(size) ? "default" : "outline"}
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => toggleSize(size)}
                    data-testid={`button-size-${size}`}
                  >
                    {size}
                  </Button>
                ))}
              </div>
              
              {/* Pants sizes - shown when pants selected */}
              {isPants && (
                <>
                  <p className="text-xs text-muted-foreground">
                    {language === "ar" ? "مقاسات البناطيل (الخصر)" : "Pants sizes (waist)"}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {pantsSizes.map(size => (
                      <Button
                        key={size}
                        type="button"
                        variant={selectedSizes.includes(size) ? "default" : "outline"}
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => toggleSize(size)}
                        data-testid={`button-size-${size}`}
                      >
                        {size}
                      </Button>
                    ))}
                  </div>
                  <div className="flex gap-2 items-center">
                    <Input
                      type="text"
                      placeholder={language === "ar" ? "مثل: W34 L32" : "e.g., W34 L32"}
                      className="h-8 w-32 text-sm"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const input = e.currentTarget;
                          const value = input.value.trim().toUpperCase();
                          if (value && !selectedSizes.includes(value)) {
                            toggleSize(value);
                            input.value = "";
                          }
                        }
                      }}
                      data-testid="input-custom-pants-size"
                    />
                    <span className="text-xs text-muted-foreground">
                      {language === "ar" ? "اضغط Enter لإضافة" : "Press Enter to add"}
                    </span>
                  </div>
                </>
              )}
            </div>
          );
        })()}
      </div>

      <div className="space-y-2">
        <Label>{language === "ar" ? "الألوان المتوفرة" : "Available Colors"}</Label>
        <Select
          value=""
          onValueChange={(colorValue) => {
            const selectedColors: Array<{hex: string; ar: string; en: string}> = data.availableColors ? JSON.parse(data.availableColors) : [];
            const colorObj = colors.find(c => c.value === colorValue);
            if (!colorObj) return;
            const isSelected = selectedColors.some(c => c.hex === colorValue);
            const newColorObj = { hex: colorValue, ar: colorObj.labelAr, en: colorObj.labelEn };
            const newColors = isSelected 
              ? selectedColors.filter(c => c.hex !== colorValue)
              : [...selectedColors, newColorObj];
            onChange("availableColors", newColors.length > 0 ? JSON.stringify(newColors) : null);
          }}
        >
          <SelectTrigger data-testid="select-available-colors">
            <SelectValue placeholder={language === "ar" ? "اختر الألوان..." : "Select colors..."} />
          </SelectTrigger>
          <SelectContent className="max-h-60">
            {colors.map(color => {
              const selectedColors: Array<{hex: string; ar: string; en: string}> = data.availableColors ? JSON.parse(data.availableColors) : [];
              const isSelected = selectedColors.some(c => c.hex === color.value);
              return (
                <SelectItem key={color.value} value={color.value}>
                  <div className="flex items-center gap-2">
                    <div className={cn("w-4 h-4 rounded-full border", isSelected && "ring-2 ring-primary")} style={{ backgroundColor: color.value }} />
                    {language === "ar" ? color.labelAr : color.labelEn}
                    {isSelected && <span className="text-primary">✓</span>}
                  </div>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        {data.availableColors && JSON.parse(data.availableColors).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {(JSON.parse(data.availableColors) as Array<{hex: string; ar: string; en: string}>).map((c) => (
              <Badge key={c.hex} variant="secondary" className="gap-1 pe-1">
                <div className="w-3 h-3 rounded-full border" style={{ backgroundColor: c.hex }} />
                {language === "ar" ? c.ar : c.en}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="ms-1"
                  onClick={() => {
                    const selectedColors: Array<{hex: string; ar: string; en: string}> = JSON.parse(data.availableColors || "[]");
                    const newColors = selectedColors.filter(col => col.hex !== c.hex);
                    onChange("availableColors", newColors.length > 0 ? JSON.stringify(newColors) : null);
                  }}
                  data-testid={`button-remove-color-${c.hex.replace("#", "")}`}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>

    <div className="space-y-2">
      <Label>{language === "ar" ? "صور المنتج" : "Product Images"}</Label>
      <p className="text-sm text-muted-foreground">
        {language === "ar" ? "يمكنك رفع عدة صور للمنتج" : "You can upload multiple images"}
      </p>
      <div className="flex gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageUpload}
          className="hidden"
          data-testid="input-image-file"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="gap-2"
          data-testid="button-upload-image"
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {language === "ar" ? "رفع صور" : "Upload Images"}
        </Button>
        {allImages.length > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={handleAIAnalyze}
            disabled={isAnalyzing || allImages.length === 0}
            className="gap-2"
            data-testid="button-ai-analyze"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {language === "ar" ? "جاري التحليل..." : "Analyzing..."}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {language === "ar" ? "تحليل بالذكاء الاصطناعي" : "Analyze with AI"}
              </>
            )}
          </Button>
        )}
      </div>
      {allImages.length > 0 && (
        <div className="mt-3 grid grid-cols-4 md:grid-cols-6 gap-2">
          {allImages.map((imgUrl, index) => (
            <div key={index} className="relative group">
              <img
                src={imgUrl}
                alt={`Image ${index + 1}`}
                className={cn(
                  "w-full aspect-square object-cover rounded border",
                  index === 0 && "ring-2 ring-primary"
                )}
                data-testid={`img-preview-${index}`}
              />
              {index === 0 && (
                <span className="absolute top-1 start-1 bg-primary text-primary-foreground text-xs px-1 rounded">
                  {language === "ar" ? "رئيسية" : "Main"}
                </span>
              )}
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-1 end-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleRemoveImage(index)}
                data-testid={`button-remove-image-${index}`}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
      {allImages.length === 0 && (
        <div className="mt-3 border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground">
          <Upload className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p>{language === "ar" ? "لم يتم رفع أي صور بعد" : "No images uploaded yet"}</p>
        </div>
      )}
    </div>

    <Button 
      type="submit"
      disabled={isSubmitting || isUploading || isAnalyzing}
      className="w-full mt-4"
      data-testid="button-submit-product"
    >
      {isSubmitting ? t.common.loading : submitLabel}
    </Button>
  </form>
);
}

export default function AdminPage() {
  const { t, language, isRTL } = useLanguage();
  const { logout } = useAdmin();
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<ActiveSection>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Omit<InsertProduct, "id">>(defaultProduct);
  
  const [productSearch, setProductSearch] = useState("");
  const [productFilterCategory, setProductFilterCategory] = useState<string>("all");
  const [productFilterSize, setProductFilterSize] = useState<string>("all");
  const [productFilterColor, setProductFilterColor] = useState<string>("all");
  const [productFilterStock, setProductFilterStock] = useState<string>("all");
  const [productCurrentPage, setProductCurrentPage] = useState(1);
  const PRODUCTS_PER_PAGE = 12;

  useDocumentTitle(
    language === "ar" ? "لوحة الإدارة - أسد ستور" : "Admin Panel - ASAD STORE",
    language === "ar" ? "إدارة المنتجات في متجر أسد ستور" : "Manage products in ASAD STORE"
  );

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const filteredProducts = useMemo(() => {
    let result = products;
    
    if (productSearch.trim()) {
      const search = productSearch.toLowerCase().trim();
      result = result.filter(p => 
        p.name.toLowerCase().includes(search) ||
        p.nameAr.includes(search) ||
        (p.brand && p.brand.toLowerCase().includes(search)) ||
        (p.description && p.description.toLowerCase().includes(search)) ||
        (p.descriptionAr && p.descriptionAr.includes(search))
      );
    }
    
    if (productFilterCategory !== "all") {
      result = result.filter(p => p.category === productFilterCategory);
    }
    
    if (productFilterSize !== "all") {
      result = result.filter(p => p.size === productFilterSize);
    }
    
    if (productFilterColor !== "all") {
      result = result.filter(p => p.color === productFilterColor);
    }
    
    if (productFilterStock !== "all") {
      result = result.filter(p => productFilterStock === "inStock" ? p.inStock : !p.inStock);
    }
    
    return result;
  }, [products, productSearch, productFilterCategory, productFilterSize, productFilterColor, productFilterStock]);

  const totalProductPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  
  const paginatedProducts = useMemo(() => {
    const start = (productCurrentPage - 1) * PRODUCTS_PER_PAGE;
    const end = start + PRODUCTS_PER_PAGE;
    return filteredProducts.slice(start, end);
  }, [filteredProducts, productCurrentPage]);

  const handleProductPageChange = (page: number) => {
    setProductCurrentPage(page);
  };

  const clearProductFilters = () => {
    setProductSearch("");
    setProductFilterCategory("all");
    setProductFilterSize("all");
    setProductFilterColor("all");
    setProductFilterStock("all");
    setProductCurrentPage(1);
  };

  const addMutation = useMutation({
    mutationFn: async (product: Omit<InsertProduct, "id">) => {
      const res = await apiRequest("POST", "/api/products", product);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: t.admin.productAdded });
      setIsAddDialogOpen(false);
      setFormData(defaultProduct);
    },
    onError: () => {
      toast({ title: t.common.error, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (product: Product) => {
      const res = await apiRequest("PUT", `/api/products/${product.id}`, product);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: t.admin.productUpdated });
      setEditingProduct(null);
    },
    onError: () => {
      toast({ title: t.common.error, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: t.admin.productDeleted });
    },
    onError: () => {
      toast({ title: t.common.error, variant: "destructive" });
    },
  });

  const menCount = products.filter(p => p.category === "men").length;
  const womenCount = products.filter(p => p.category === "women").length;
  const freeCount = products.filter(p => p.category === "free").length;
  const inStockCount = products.filter(p => p.inStock).length;

  const handleFormChange = (field: keyof InsertProduct, value: unknown) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      if (field === "category") {
        const cats = subCategoriesByCategory[value as keyof typeof subCategoriesByCategory];
        updated.subCategory = cats[0] as SubCategory;
      }
      if (field === "color") {
        const colorObj = colors.find(c => c.value === value);
        if (colorObj) {
          updated.colorAr = colorObj.labelAr;
        }
      }
      return updated;
    });
  };

  const handleEditFormChange = (field: keyof Product, value: unknown) => {
    if (!editingProduct) return;
    setEditingProduct(prev => {
      if (!prev) return prev;
      const updated = { ...prev, [field]: value };
      if (field === "category") {
        const cats = subCategoriesByCategory[value as keyof typeof subCategoriesByCategory];
        updated.subCategory = cats[0] as SubCategory;
      }
      if (field === "color") {
        const colorObj = colors.find(c => c.value === value);
        if (colorObj) {
          updated.colorAr = colorObj.labelAr;
        }
      }
      return updated;
    });
  };
  
  // Batch update function for AI analysis (applies all changes at once, no auto-reset)
  const handleFormBatchUpdate = (updates: Partial<InsertProduct>) => {
    console.log("handleFormBatchUpdate called with:", updates);
    setFormData(prev => {
      const newData = { ...prev, ...updates };
      console.log("New formData after batch update:", newData);
      return newData;
    });
  };
  
  const handleEditFormBatchUpdate = (updates: Partial<InsertProduct>) => {
    if (!editingProduct) return;
    setEditingProduct(prev => prev ? { ...prev, ...updates } : prev);
  };

  const handleLogout = async () => {
    await logout();
  };

  const sidebarItems = [
    { id: "dashboard" as const, icon: LayoutDashboard, label: language === "ar" ? "الرئيسية" : "Dashboard" },
    { id: "orders" as const, icon: ShoppingCart, label: language === "ar" ? "الطلبات" : "Orders" },
    { id: "sales" as const, icon: TrendingUp, label: language === "ar" ? "المبيعات" : "Sales" },
    { id: "products" as const, icon: Package, label: t.admin.products },
    { id: "freeCodes" as const, icon: Gift, label: language === "ar" ? "أكواد المجاني" : "Free Codes" },
    { id: "settings" as const, icon: Settings, label: language === "ar" ? "الإعدادات" : "Settings" },
  ];

  // Free codes queries and mutations
  const { data: freeCodes = [], isLoading: isLoadingCodes, refetch: refetchCodes } = useQuery<FreeCode[]>({
    queryKey: ["/api/admin/free-codes"],
    enabled: activeSection === "freeCodes",
  });

  const generateCodesMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/free-codes/batch", { count: 50 });
      return res.json();
    },
    onSuccess: (data) => {
      refetchCodes();
      toast({ 
        title: language === "ar" ? "تم توليد الأكواد" : "Codes generated",
        description: language === "ar" ? `تم توليد ${data.count} كود جديد` : `${data.count} new codes generated`
      });
    },
    onError: () => {
      toast({ title: t.common.error, variant: "destructive" });
    },
  });

  const deleteCodeMutation = useMutation({
    mutationFn: async (code: string) => {
      await apiRequest("DELETE", `/api/admin/free-codes/${code}`);
    },
    onSuccess: () => {
      refetchCodes();
      toast({ title: language === "ar" ? "تم حذف الكود" : "Code deleted" });
    },
    onError: () => {
      toast({ title: t.common.error, variant: "destructive" });
    },
  });

  // Orders queries and mutations
  const { data: ordersList = [], isLoading: isLoadingOrders, refetch: refetchOrders } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
    enabled: activeSection === "orders",
  });

  const { data: salesStats, isLoading: isLoadingSales } = useQuery<{
    totalOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalRevenue: number;
    todayRevenue: number;
    weekRevenue: number;
    monthRevenue: number;
    todayOrdersCount: number;
    weekOrdersCount: number;
    monthOrdersCount: number;
    averageOrderValue: number;
    statusCounts: Record<string, number>;
    dailySales: { date: string; orders: number; revenue: number }[];
    topProducts: { name: string; nameAr: string; count: number; revenue: number }[];
    topCities: { city: string; count: number }[];
  }>({
    queryKey: ["/api/admin/sales/stats"],
    enabled: activeSection === "sales" || activeSection === "dashboard",
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: OrderStatus }) => {
      const res = await apiRequest("PATCH", `/api/admin/orders/${orderId}/status`, { status });
      return res.json();
    },
    onSuccess: () => {
      refetchOrders();
      toast({ title: language === "ar" ? "تم تحديث الحالة" : "Status updated" });
    },
    onError: () => {
      toast({ title: t.common.error, variant: "destructive" });
    },
  });

  const deleteOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      await apiRequest("DELETE", `/api/admin/orders/${orderId}`);
    },
    onSuccess: () => {
      refetchOrders();
      toast({ title: language === "ar" ? "تم حذف الطلب" : "Order deleted" });
    },
    onError: () => {
      toast({ title: t.common.error, variant: "destructive" });
    },
  });

  const unusedCodesCount = freeCodes.filter(c => !c.used).length;
  const usedCodesCount = freeCodes.filter(c => c.used).length;

  const downloadCodes = (onlyUnused: boolean = false) => {
    const codesToDownload = onlyUnused 
      ? freeCodes.filter(c => !c.used) 
      : freeCodes;
    
    const content = codesToDownload.map(c => c.code).join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = onlyUnused ? 'available-codes.txt' : 'all-codes.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

const DashboardContent = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">
          {language === "ar" ? "مرحباً بك في لوحة الإدارة" : "Welcome to Admin Panel"}
        </h2>
        <p className="text-muted-foreground">
          {language === "ar" ? "إدارة شاملة لمتجر أسد ستور" : "Complete management for ASAD STORE"}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-card-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">{t.admin.totalProducts}</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-products">{products.length}</div>
            <p className="text-xs text-muted-foreground">
              {inStockCount} {language === "ar" ? "متوفر" : "in stock"}
            </p>
          </CardContent>
        </Card>
        <Card className="border-card-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">{t.admin.menProducts}</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600" data-testid="text-men-products">{menCount}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((menCount / products.length) * 100) || 0}% {language === "ar" ? "من المنتجات" : "of products"}
            </p>
          </CardContent>
        </Card>
        <Card className="border-card-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">{t.admin.womenProducts}</CardTitle>
            <ShoppingBag className="h-4 w-4 text-pink-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-pink-600" data-testid="text-women-products">{womenCount}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((womenCount / products.length) * 100) || 0}% {language === "ar" ? "من المنتجات" : "of products"}
            </p>
          </CardContent>
        </Card>
        <Card className="border-card-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">{t.admin.freeProducts}</CardTitle>
            <Gift className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-free-products">{freeCount}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((freeCount / products.length) * 100) || 0}% {language === "ar" ? "من المنتجات" : "of products"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-card-border">
          <CardHeader>
            <CardTitle>{language === "ar" ? "أحدث المنتجات" : "Recent Products"}</CardTitle>
            <CardDescription>{language === "ar" ? "آخر 5 منتجات تمت إضافتها" : "Last 5 products added"}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {products.slice(-5).reverse().map(product => (
                <div key={product.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                  <img
                    src={product.imageUrl}
                    alt={language === "ar" ? product.nameAr : product.name}
                    className="w-10 h-10 rounded object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{language === "ar" ? product.nameAr : product.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {product.category === "free" ? t.common.free : `${product.price} ${t.common.currency}`}
                    </p>
                  </div>
                  <Badge variant="outline">{t.nav[product.category as keyof typeof t.nav]}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-card-border">
          <CardHeader>
            <CardTitle>{language === "ar" ? "إحصائيات سريعة" : "Quick Stats"}</CardTitle>
            <CardDescription>{language === "ar" ? "نظرة عامة على المتجر" : "Store overview"}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{language === "ar" ? "المنتجات المتوفرة" : "Products in Stock"}</span>
                <span className="font-semibold text-green-600">{inStockCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{language === "ar" ? "المنتجات غير المتوفرة" : "Out of Stock"}</span>
                <span className="font-semibold text-red-600">{products.length - inStockCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{language === "ar" ? "متوسط السعر" : "Average Price"}</span>
                <span className="font-semibold">
                  {products.length > 0 
                    ? Math.round(products.filter(p => p.category !== "free").reduce((a, b) => a + b.price, 0) / products.filter(p => p.category !== "free").length || 0) 
                    : 0} {t.common.currency}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case "pending": return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
      case "confirmed": return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      case "processing": return "bg-orange-500/10 text-orange-600 border-orange-500/20";
      case "shipped": return "bg-purple-500/10 text-purple-600 border-purple-500/20";
      case "delivered": return "bg-green-500/10 text-green-600 border-green-500/20";
      case "cancelled": return "bg-red-500/10 text-red-600 border-red-500/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusLabel = (status: OrderStatus) => {
    const labels: Record<OrderStatus, { ar: string; en: string }> = {
      pending: { ar: "قيد الانتظار", en: "Pending" },
      confirmed: { ar: "مؤكد", en: "Confirmed" },
      processing: { ar: "قيد التجهيز", en: "Processing" },
      shipped: { ar: "تم الشحن", en: "Shipped" },
      delivered: { ar: "تم التوصيل", en: "Delivered" },
      cancelled: { ar: "ملغي", en: "Cancelled" },
    };
    return language === "ar" ? labels[status].ar : labels[status].en;
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case "pending": return Clock;
      case "confirmed": return CheckCircle2;
      case "processing": return Package;
      case "shipped": return Truck;
      case "delivered": return CheckCircle2;
      case "cancelled": return XCircle;
      default: return Clock;
    }
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toLocaleString(language === "ar" ? "ar-EG" : "en-US")} ${t.common.currency}`;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const OrdersContent = () => {
    const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);

    const statusCounts = {
      total: ordersList.length,
      pending: ordersList.filter(o => o.status === "pending").length,
      confirmed: ordersList.filter(o => o.status === "confirmed").length,
      processing: ordersList.filter(o => o.status === "processing").length,
      shipped: ordersList.filter(o => o.status === "shipped").length,
      delivered: ordersList.filter(o => o.status === "delivered").length,
      cancelled: ordersList.filter(o => o.status === "cancelled").length,
    };

    const filteredOrders = statusFilter === "all" 
      ? ordersList 
      : ordersList.filter(o => o.status === statusFilter);

    const statuses: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">
              {language === "ar" ? "إدارة الطلبات" : "Orders Management"}
            </h2>
            <p className="text-muted-foreground">
              {language === "ar" 
                ? "عرض وإدارة جميع الطلبات"
                : "View and manage all orders"
              }
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button 
              variant="outline" 
              size="sm"
              onClick={async () => {
                try {
                  const res = await apiRequest("POST", "/api/orders/fix-images");
                  const data = await res.json();
                  toast({
                    title: language === "ar" ? "تم الإصلاح" : "Fixed",
                    description: data.message,
                  });
                  queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
                } catch (error) {
                  toast({
                    title: language === "ar" ? "خطأ" : "Error",
                    description: language === "ar" ? "فشل في إصلاح الصور" : "Failed to fix images",
                    variant: "destructive",
                  });
                }
              }}
              data-testid="button-fix-images"
            >
              <ImageIcon className="w-4 h-4 me-1" />
              {language === "ar" ? "إصلاح صور الطلبات" : "Fix Order Images"}
            </Button>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-order-filter">
                <SelectValue placeholder={language === "ar" ? "تصفية حسب الحالة" : "Filter by status"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{language === "ar" ? "جميع الطلبات" : "All Orders"}</SelectItem>
                {statuses.map(status => (
                  <SelectItem key={status} value={status}>{getStatusLabel(status)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card className="border-card-border hover-elevate cursor-pointer" onClick={() => setStatusFilter("all")}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10">
                  <ShoppingCart className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    {language === "ar" ? "إجمالي" : "Total"}
                  </p>
                  <p className="text-xl font-bold">{statusCounts.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-card-border hover-elevate cursor-pointer" onClick={() => setStatusFilter("pending")}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-yellow-500/10">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    {language === "ar" ? "انتظار" : "Pending"}
                  </p>
                  <p className="text-xl font-bold text-yellow-600">{statusCounts.pending}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-card-border hover-elevate cursor-pointer" onClick={() => setStatusFilter("processing")}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-orange-500/10">
                  <Package className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    {language === "ar" ? "تجهيز" : "Processing"}
                  </p>
                  <p className="text-xl font-bold text-orange-600">{statusCounts.processing + statusCounts.confirmed}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-card-border hover-elevate cursor-pointer" onClick={() => setStatusFilter("shipped")}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-purple-500/10">
                  <Truck className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    {language === "ar" ? "شحن" : "Shipped"}
                  </p>
                  <p className="text-xl font-bold text-purple-600">{statusCounts.shipped}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-card-border hover-elevate cursor-pointer" onClick={() => setStatusFilter("delivered")}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-green-500/10">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    {language === "ar" ? "مكتمل" : "Delivered"}
                  </p>
                  <p className="text-xl font-bold text-green-600">{statusCounts.delivered}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-card-border hover-elevate cursor-pointer" onClick={() => setStatusFilter("cancelled")}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-red-500/10">
                  <XCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    {language === "ar" ? "ملغي" : "Cancelled"}
                  </p>
                  <p className="text-xl font-bold text-red-600">{statusCounts.cancelled}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-card-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              {language === "ar" ? "قائمة الطلبات" : "Orders List"}
            </CardTitle>
            <CardDescription>
              {statusFilter === "all" 
                ? (language === "ar" ? "جميع الطلبات" : "All orders")
                : getStatusLabel(statusFilter as OrderStatus)
              } ({filteredOrders.length})
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingOrders ? (
              <div className="space-y-2">
                {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <ShoppingCart className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">
                  {language === "ar" ? "لا توجد طلبات" : "No orders found"}
                </p>
                <p className="text-sm">
                  {language === "ar" 
                    ? "سيظهر هنا الطلبات عند وصولها"
                    : "Orders will appear here when they arrive"
                  }
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-start p-3 font-medium">{language === "ar" ? "رقم الطلب" : "Order #"}</th>
                      <th className="text-start p-3 font-medium">{language === "ar" ? "العميل" : "Customer"}</th>
                      <th className="text-start p-3 font-medium">{language === "ar" ? "المنتجات" : "Items"}</th>
                      <th className="text-start p-3 font-medium">{language === "ar" ? "المجموع" : "Total"}</th>
                      <th className="text-start p-3 font-medium">{language === "ar" ? "المدينة" : "City"}</th>
                      <th className="text-start p-3 font-medium">{language === "ar" ? "الحالة" : "Status"}</th>
                      <th className="text-start p-3 font-medium">{language === "ar" ? "التاريخ" : "Date"}</th>
                      <th className="text-start p-3 font-medium">{language === "ar" ? "إجراءات" : "Actions"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => {
                      const StatusIcon = getStatusIcon(order.status);
                      return (
                        <tr key={order.id} className="border-b hover:bg-muted/30" data-testid={`row-order-${order.id}`}>
                          <td className="p-3">
                            <code className="bg-muted px-2 py-1 rounded font-mono text-sm font-bold">
                              {order.orderNumber}
                            </code>
                          </td>
                          <td className="p-3">
                            <div>
                              <p className="font-medium">{order.customerName}</p>
                              <p className="text-sm text-muted-foreground">{order.customerPhone}</p>
                            </div>
                          </td>
                          <td className="p-3">
                            <Badge variant="secondary">{order.items.length} {language === "ar" ? "منتج" : "items"}</Badge>
                          </td>
                          <td className="p-3 font-semibold">{formatCurrency(order.total)}</td>
                          <td className="p-3">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-muted-foreground" />
                              <span className="text-sm">{order.city}</span>
                            </div>
                          </td>
                          <td className="p-3">
                            <Badge variant="secondary" className={cn("gap-1", getStatusColor(order.status))}>
                              <StatusIcon className="w-3 h-3" />
                              {getStatusLabel(order.status)}
                            </Badge>
                          </td>
                          <td className="p-3 text-sm text-muted-foreground">
                            {formatDate(order.createdAt)}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  const parsedOrder: OrderWithItems = {
                                    ...order,
                                    items: typeof order.items === 'string' ? JSON.parse(order.items) : order.items
                                  };
                                  setSelectedOrder(parsedOrder);
                                }}
                                data-testid={`button-view-order-${order.id}`}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Select
                                value={order.status}
                                onValueChange={(value) => updateOrderStatusMutation.mutate({ orderId: order.id, status: value as OrderStatus })}
                              >
                                <SelectTrigger className="w-[130px] h-8 text-xs" data-testid={`select-status-${order.id}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {statuses.map(status => (
                                    <SelectItem key={status} value={status}>{getStatusLabel(status)}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive"
                                    data-testid={`button-delete-order-${order.id}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>{language === "ar" ? "حذف الطلب" : "Delete Order"}</DialogTitle>
                                  </DialogHeader>
                                  <p className="py-4">
                                    {language === "ar" 
                                      ? `هل أنت متأكد من حذف الطلب ${order.orderNumber}؟`
                                      : `Are you sure you want to delete order ${order.orderNumber}?`
                                    }
                                  </p>
                                  <DialogFooter className="gap-2">
                                    <DialogClose asChild>
                                      <Button variant="outline">{t.common.cancel}</Button>
                                    </DialogClose>
                                    <DialogClose asChild>
                                      <Button 
                                        variant="destructive"
                                        onClick={() => deleteOrderMutation.mutate(order.id)}
                                        data-testid={`button-confirm-delete-order-${order.id}`}
                                      >
                                        {t.common.delete}
                                      </Button>
                                    </DialogClose>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {selectedOrder && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5" />
                    {language === "ar" ? "تفاصيل الطلب" : "Order Details"} - {selectedOrder.orderNumber}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className={cn("gap-1 text-sm", getStatusColor(selectedOrder.status))}>
                      {(() => { const Icon = getStatusIcon(selectedOrder.status); return <Icon className="w-4 h-4" />; })()}
                      {getStatusLabel(selectedOrder.status)}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {formatDate(selectedOrder.createdAt)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="border-card-border">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          {language === "ar" ? "معلومات العميل" : "Customer Info"}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{language === "ar" ? "الاسم" : "Name"}</span>
                          <span className="font-medium">{selectedOrder.customerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{language === "ar" ? "البريد" : "Email"}</span>
                          <span className="font-medium">{selectedOrder.customerEmail}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{language === "ar" ? "الهاتف" : "Phone"}</span>
                          <a 
                            href={`https://wa.me/${selectedOrder.customerPhone.replace(/[^0-9]/g, '').replace(/^0/, '962')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-primary hover:underline flex items-center gap-1"
                            dir="ltr"
                            data-testid="link-whatsapp"
                          >
                            {selectedOrder.customerPhone}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-card-border">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {language === "ar" ? "عنوان التوصيل" : "Delivery Address"}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{language === "ar" ? "المدينة" : "City"}</span>
                          <span className="font-medium">{selectedOrder.city}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">{language === "ar" ? "العنوان" : "Address"}</span>
                          <p className="font-medium mt-1">{selectedOrder.address}</p>
                        </div>
                        {selectedOrder.notes && (
                          <div>
                            <span className="text-muted-foreground">{language === "ar" ? "ملاحظات" : "Notes"}</span>
                            <p className="font-medium mt-1">{selectedOrder.notes}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="border-card-border">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Package className="w-4 h-4" />
                        {language === "ar" ? "المنتجات" : "Items"} ({selectedOrder.items.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {selectedOrder.items.map((item, idx) => {
                          const productImage = item.image || products.find(p => p.id === item.id)?.images?.[0] || products.find(p => p.id === item.id)?.imageUrl;
                          return (
                            <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                              {productImage ? (
                                <img 
                                  src={productImage} 
                                  alt={language === "ar" ? item.nameAr : item.name}
                                  className="w-16 h-16 object-cover rounded-md border border-border flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                                  onClick={() => setZoomedImage(productImage)}
                                />
                              ) : (
                                <div className="w-16 h-16 rounded-md border border-border flex-shrink-0 bg-muted flex items-center justify-center">
                                  <Package className="w-6 h-6 text-muted-foreground" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <a 
                                  href={`/product/${item.id}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="font-medium text-primary hover:underline flex items-center gap-1"
                                >
                                  {language === "ar" ? item.nameAr : item.name}
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                              <span className="font-semibold flex-shrink-0">{formatCurrency(item.price)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-card-border bg-muted/30">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{language === "ar" ? "المجموع الفرعي" : "Subtotal"}</span>
                        <span>{formatCurrency(selectedOrder.subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{language === "ar" ? "الشحن" : "Shipping"}</span>
                        <span>{formatCurrency(selectedOrder.shippingCost)}</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between text-lg font-bold">
                        <span>{language === "ar" ? "الإجمالي" : "Total"}</span>
                        <span className="text-primary">{formatCurrency(selectedOrder.total)}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">{language === "ar" ? "إغلاق" : "Close"}</Button>
                  </DialogClose>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={!!zoomedImage} onOpenChange={() => setZoomedImage(null)}>
          <DialogContent className="max-w-3xl p-2">
            {zoomedImage && (
              <img 
                src={zoomedImage} 
                alt="Product"
                className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  };

  const SalesContent = () => {
    const stats = salesStats || {
      totalOrders: 0,
      completedOrders: 0,
      cancelledOrders: 0,
      totalRevenue: 0,
      todayRevenue: 0,
      weekRevenue: 0,
      monthRevenue: 0,
      todayOrdersCount: 0,
      weekOrdersCount: 0,
      monthOrdersCount: 0,
      averageOrderValue: 0,
      statusCounts: {},
      dailySales: [],
      topProducts: [],
      topCities: [],
    };

    const maxDailySales = Math.max(...(stats.dailySales?.map(d => d.revenue) || [0]), 1);
    const statuses: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
    const totalStatusCount = Object.values(stats.statusCounts || {}).reduce((a, b) => a + b, 0) || 1;

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6" />
            {language === "ar" ? "تحليلات المبيعات" : "Sales Analytics"}
          </h2>
          <p className="text-muted-foreground">
            {language === "ar" 
              ? "نظرة شاملة على أداء المبيعات"
              : "Comprehensive overview of sales performance"
            }
          </p>
        </div>

        {isLoadingSales ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="border-card-border bg-gradient-to-br from-green-500/5 to-green-500/10">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium">
                        {language === "ar" ? "إيرادات اليوم" : "Today's Revenue"}
                      </p>
                      <p className="text-2xl font-bold text-green-600 mt-1">
                        {formatCurrency(stats.todayRevenue)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.todayOrdersCount} {language === "ar" ? "طلب" : "orders"}
                      </p>
                    </div>
                    <div className="p-3 rounded-full bg-green-500/10">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-card-border bg-gradient-to-br from-blue-500/5 to-blue-500/10">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium">
                        {language === "ar" ? "إيرادات الأسبوع" : "This Week"}
                      </p>
                      <p className="text-2xl font-bold text-blue-600 mt-1">
                        {formatCurrency(stats.weekRevenue)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.weekOrdersCount} {language === "ar" ? "طلب" : "orders"}
                      </p>
                    </div>
                    <div className="p-3 rounded-full bg-blue-500/10">
                      <Calendar className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-card-border bg-gradient-to-br from-purple-500/5 to-purple-500/10">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium">
                        {language === "ar" ? "إيرادات الشهر" : "This Month"}
                      </p>
                      <p className="text-2xl font-bold text-purple-600 mt-1">
                        {formatCurrency(stats.monthRevenue)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.monthOrdersCount} {language === "ar" ? "طلب" : "orders"}
                      </p>
                    </div>
                    <div className="p-3 rounded-full bg-purple-500/10">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-card-border bg-gradient-to-br from-primary/5 to-primary/10">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium">
                        {language === "ar" ? "إجمالي الإيرادات" : "All Time Revenue"}
                      </p>
                      <p className="text-2xl font-bold text-primary mt-1">
                        {formatCurrency(stats.totalRevenue)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.totalOrders} {language === "ar" ? "طلب" : "orders"}
                      </p>
                    </div>
                    <div className="p-3 rounded-full bg-primary/10">
                      <BarChart3 className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="border-card-border">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-primary/10">
                      <ShoppingCart className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {language === "ar" ? "إجمالي الطلبات" : "Total Orders"}
                      </p>
                      <p className="text-xl font-bold">{stats.totalOrders}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-card-border">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-green-500/10">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {language === "ar" ? "طلبات مكتملة" : "Completed"}
                      </p>
                      <p className="text-xl font-bold text-green-600">{stats.completedOrders}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-card-border">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-red-500/10">
                      <XCircle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {language === "ar" ? "طلبات ملغية" : "Cancelled"}
                      </p>
                      <p className="text-xl font-bold text-red-600">{stats.cancelledOrders}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-card-border">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-orange-500/10">
                      <DollarSign className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {language === "ar" ? "متوسط الطلب" : "Avg. Order"}
                      </p>
                      <p className="text-xl font-bold text-orange-600">{formatCurrency(stats.averageOrderValue)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-card-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <BarChart3 className="w-5 h-5" />
                    {language === "ar" ? "المبيعات اليومية" : "Daily Sales"}
                  </CardTitle>
                  <CardDescription>
                    {language === "ar" ? "آخر 7 أيام" : "Last 7 days"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {stats.dailySales && stats.dailySales.length > 0 ? (
                    <div className="flex items-end gap-2 h-48">
                      {stats.dailySales.map((day, idx) => (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                          <div 
                            className="w-full bg-primary/80 rounded-t-md transition-all hover:bg-primary"
                            style={{ 
                              height: `${Math.max((day.revenue / maxDailySales) * 160, 8)}px`
                            }}
                            title={formatCurrency(day.revenue)}
                          />
                          <div className="text-center">
                            <p className="text-xs font-medium">{day.orders}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(day.date).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", { weekday: "short" })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-30" />
                        <p>{language === "ar" ? "لا توجد بيانات" : "No data available"}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-card-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <ShoppingCart className="w-5 h-5" />
                    {language === "ar" ? "توزيع الحالات" : "Status Distribution"}
                  </CardTitle>
                  <CardDescription>
                    {language === "ar" ? "حالات الطلبات الحالية" : "Current order statuses"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {statuses.map(status => {
                    const count = stats.statusCounts?.[status] || 0;
                    const percentage = (count / totalStatusCount) * 100;
                    return (
                      <div key={status} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="flex items-center gap-2">
                            {(() => { const Icon = getStatusIcon(status); return <Icon className="w-3 h-3" />; })()}
                            {getStatusLabel(status)}
                          </span>
                          <span className="font-medium">{count}</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={cn("h-full rounded-full transition-all", getStatusColor(status).split(" ")[0])}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-card-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Package className="w-5 h-5" />
                    {language === "ar" ? "أفضل المنتجات مبيعاً" : "Top Selling Products"}
                  </CardTitle>
                  <CardDescription>
                    {language === "ar" ? "أعلى 5 منتجات مبيعاً" : "Top 5 best-selling products"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {stats.topProducts && stats.topProducts.length > 0 ? (
                    <div className="space-y-3">
                      {stats.topProducts.slice(0, 5).map((product, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
                              {idx + 1}
                            </span>
                            <span className="font-medium">{language === "ar" ? product.nameAr : product.name}</span>
                          </div>
                          <div className="text-end">
                            <p className="font-semibold">{product.count} {language === "ar" ? "مبيعات" : "sold"}</p>
                            <p className="text-xs text-muted-foreground">{formatCurrency(product.revenue)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Package className="w-12 h-12 mx-auto mb-2 opacity-30" />
                      <p>{language === "ar" ? "لا توجد بيانات" : "No data available"}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-card-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <MapPin className="w-5 h-5" />
                    {language === "ar" ? "أفضل المدن" : "Top Cities"}
                  </CardTitle>
                  <CardDescription>
                    {language === "ar" ? "المدن الأكثر طلباً" : "Cities with most orders"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {stats.topCities && stats.topCities.length > 0 ? (
                    <div className="space-y-3">
                      {stats.topCities.slice(0, 5).map((city, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-600 flex items-center justify-center text-sm font-bold">
                              {idx + 1}
                            </span>
                            <span className="font-medium">{city.city}</span>
                          </div>
                          <Badge variant="secondary">
                            {city.count} {language === "ar" ? "طلب" : "orders"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <MapPin className="w-12 h-12 mx-auto mb-2 opacity-30" />
                      <p>{language === "ar" ? "لا توجد بيانات" : "No data available"}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    );
  };

  const hasActiveFilters = productSearch.trim() !== "" || 
    productFilterCategory !== "all" || 
    productFilterSize !== "all" || 
    productFilterColor !== "all" || 
    productFilterStock !== "all";

  const productsContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold">{t.admin.products}</h2>
          <p className="text-muted-foreground">
            {filteredProducts.length} / {products.length} {language === "ar" ? "منتج" : "products"}
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-add-product">
              <Plus className="h-4 w-4" />
              {t.admin.addProduct}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t.admin.addProduct}</DialogTitle>
            </DialogHeader>
            <ProductForm
              data={formData}
              onChange={handleFormChange}
              onBatchUpdate={handleFormBatchUpdate}
              onSubmit={() => addMutation.mutate(formData)}
              isSubmitting={addMutation.isPending}
              submitLabel={t.common.add}
              language={language}
              t={t}
              toast={toast}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-card-border">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={language === "ar" ? "بحث عن منتج..." : "Search products..."}
                value={productSearch}
                onChange={(e) => {
                  setProductSearch(e.target.value);
                  setProductCurrentPage(1);
                }}
                className="ps-10"
                data-testid="input-product-search"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Select value={productFilterCategory} onValueChange={(v) => { setProductFilterCategory(v); setProductCurrentPage(1); }}>
                <SelectTrigger className="w-[140px]" data-testid="select-filter-category">
                  <SelectValue placeholder={t.admin.category} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{language === "ar" ? "كل الأقسام" : "All Categories"}</SelectItem>
                  <SelectItem value="men">{t.nav.men}</SelectItem>
                  <SelectItem value="women">{t.nav.women}</SelectItem>
                  <SelectItem value="free">{t.nav.free}</SelectItem>
                </SelectContent>
              </Select>

              <Select value={productFilterSize} onValueChange={(v) => { setProductFilterSize(v); setProductCurrentPage(1); }}>
                <SelectTrigger className="w-[120px]" data-testid="select-filter-size">
                  <SelectValue placeholder={t.common.size} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{language === "ar" ? "كل الأحجام" : "All Sizes"}</SelectItem>
                  {sizes.map(size => (
                    <SelectItem key={size} value={size}>{size}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={productFilterStock} onValueChange={(v) => { setProductFilterStock(v); setProductCurrentPage(1); }}>
                <SelectTrigger className="w-[130px]" data-testid="select-filter-stock">
                  <SelectValue placeholder={t.admin.inStock} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{language === "ar" ? "الكل" : "All Stock"}</SelectItem>
                  <SelectItem value="inStock">{t.common.available}</SelectItem>
                  <SelectItem value="outOfStock">{t.common.unavailable}</SelectItem>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button variant="outline" onClick={clearProductFilters} className="gap-2" data-testid="button-clear-filters">
                  <X className="h-4 w-4" />
                  {language === "ar" ? "مسح الفلاتر" : "Clear"}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-card-border">
        <CardContent className="p-0">
          {filteredProducts.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">
              {hasActiveFilters 
                ? (language === "ar" ? "لا توجد منتجات تطابق البحث" : "No products match your search")
                : t.admin.noProducts
              }
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-start p-4">{t.admin.productName}</th>
                    <th className="text-start p-4">{t.admin.category}</th>
                    <th className="text-start p-4">{t.admin.price}</th>
                    <th className="text-start p-4">{t.common.size}</th>
                    <th className="text-start p-4">{t.admin.inStock}</th>
                    <th className="text-start p-4">{t.admin.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedProducts.map(product => (
                    <tr key={product.id} className="border-b hover:bg-muted/30" data-testid={`row-product-${product.id}`}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.imageUrl}
                            alt={language === "ar" ? product.nameAr : product.name}
                            className="w-12 h-12 object-cover rounded"
                          />
                          <span className="font-medium">
                            {language === "ar" ? product.nameAr : product.name}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline">
                          {t.nav[product.category as keyof typeof t.nav]}
                        </Badge>
                      </td>
                      <td className="p-4">
                        {product.category === "free" 
                          ? <span className="text-green-600 font-medium">{t.common.free}</span>
                          : <span>{product.price} {t.common.currency}</span>
                        }
                      </td>
                      <td className="p-4">{product.size}</td>
                      <td className="p-4">
                        <Badge variant={product.inStock ? "default" : "secondary"}>
                          {product.inStock ? t.common.available : t.common.unavailable}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Dialog 
                            open={editingProduct?.id === product.id} 
                            onOpenChange={(open) => !open && setEditingProduct(null)}
                          >
                            <DialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => setEditingProduct({...product})}
                                data-testid={`button-edit-${product.id}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>{t.admin.editProduct}</DialogTitle>
                              </DialogHeader>
                              {editingProduct?.id === product.id && (
                                <ProductForm
                                  data={editingProduct}
                                  onChange={handleEditFormChange}
                                  onBatchUpdate={handleEditFormBatchUpdate}
                                  onSubmit={() => updateMutation.mutate(editingProduct)}
                                  isSubmitting={updateMutation.isPending}
                                  submitLabel={t.common.save}
                                  language={language}
                                  t={t}
                                  toast={toast}
                                />
                              )}
                            </DialogContent>
                          </Dialog>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="text-destructive hover:text-destructive"
                                data-testid={`button-delete-${product.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>{t.admin.deleteProduct}</DialogTitle>
                              </DialogHeader>
                              <p className="py-4">{t.common.confirmDelete}</p>
                              <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                  <Button variant="outline">{t.common.cancel}</Button>
                                </DialogClose>
                                <DialogClose asChild>
                                  <Button 
                                    variant="destructive"
                                    onClick={() => deleteMutation.mutate(product.id)}
                                    data-testid={`button-confirm-delete-${product.id}`}
                                  >
                                    {t.common.delete}
                                  </Button>
                                </DialogClose>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {totalProductPages > 1 && (
        <div className="flex items-center justify-center gap-1" data-testid="admin-pagination-container">
          <Button
            variant="outline"
            size="icon"
            onClick={() => handleProductPageChange(1)}
            disabled={productCurrentPage === 1}
            data-testid="button-admin-first-page"
          >
            {isRTL ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          </Button>
          
          <Button
            variant="outline"
            size="icon"
            onClick={() => handleProductPageChange(productCurrentPage - 1)}
            disabled={productCurrentPage === 1}
            data-testid="button-admin-prev-page"
          >
            {isRTL ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(7, totalProductPages) }, (_, i) => {
              let pageNum: number;
              if (totalProductPages <= 7) {
                pageNum = i + 1;
              } else if (productCurrentPage <= 4) {
                pageNum = i + 1;
              } else if (productCurrentPage >= totalProductPages - 3) {
                pageNum = totalProductPages - 6 + i;
              } else {
                pageNum = productCurrentPage - 3 + i;
              }
              return (
                <Button
                  key={pageNum}
                  variant={productCurrentPage === pageNum ? "default" : "outline"}
                  size="icon"
                  onClick={() => handleProductPageChange(pageNum)}
                  data-testid={`button-admin-page-${pageNum}`}
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={() => handleProductPageChange(productCurrentPage + 1)}
            disabled={productCurrentPage === totalProductPages}
            data-testid="button-admin-next-page"
          >
            {isRTL ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
          
          <Button
            variant="outline"
            size="icon"
            onClick={() => handleProductPageChange(totalProductPages)}
            disabled={productCurrentPage === totalProductPages}
            data-testid="button-admin-last-page"
          >
            {isRTL ? <ChevronsLeft className="h-4 w-4" /> : <ChevronsRight className="h-4 w-4" />}
          </Button>
        </div>
      )}
    </div>
  );

  const SettingsContent = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{language === "ar" ? "الإعدادات" : "Settings"}</h2>
        <p className="text-muted-foreground">{language === "ar" ? "إعدادات لوحة الإدارة" : "Admin panel settings"}</p>
      </div>

      <Card className="border-card-border">
        <CardHeader>
          <CardTitle>{language === "ar" ? "المظهر واللغة" : "Appearance & Language"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{language === "ar" ? "الوضع الليلي" : "Dark Mode"}</p>
              <p className="text-sm text-muted-foreground">{language === "ar" ? "تبديل بين الوضع الفاتح والداكن" : "Toggle between light and dark mode"}</p>
            </div>
            <ThemeToggle />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{language === "ar" ? "اللغة" : "Language"}</p>
              <p className="text-sm text-muted-foreground">{language === "ar" ? "تبديل بين العربية والإنجليزية" : "Switch between Arabic and English"}</p>
            </div>
            <LanguageToggle />
          </div>
        </CardContent>
      </Card>

      <Card className="border-card-border border-destructive/20">
        <CardHeader>
          <CardTitle className="text-destructive">{language === "ar" ? "تسجيل الخروج" : "Logout"}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            {language === "ar" ? "تسجيل الخروج من لوحة الإدارة" : "Sign out of the admin panel"}
          </p>
          <Button variant="destructive" onClick={handleLogout} className="gap-2" data-testid="button-logout">
            <LogOut className="h-4 w-4" />
            {language === "ar" ? "تسجيل الخروج" : "Logout"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="h-32 w-32 rounded-lg" />
      </div>
    );
  }

  const CollapseIcon = isRTL ? (sidebarOpen ? ChevronRight : ChevronLeft) : (sidebarOpen ? ChevronLeft : ChevronRight);

  return (
    <div className="min-h-screen flex bg-muted/30">
      <aside className={cn(
        "fixed inset-y-0 start-0 z-50 flex-col border-e bg-background transition-all duration-300 hidden md:flex",
        sidebarOpen ? "w-64" : "w-16"
      )}>
        <div className="flex h-16 items-center justify-between border-b px-4">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-6 w-6 text-primary" />
              <span className="font-bold">{t.common.storeName}</span>
            </div>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={cn(!sidebarOpen && "mx-auto")}
          >
            <CollapseIcon className="h-4 w-4" />
          </Button>
        </div>

        <nav className="flex-1 p-2 space-y-1">
          {sidebarItems.map(item => (
            <Button
              key={item.id}
              variant={activeSection === item.id ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start gap-3",
                activeSection === item.id && "bg-primary/10 text-primary",
                !sidebarOpen && "justify-center px-2"
              )}
              onClick={() => setActiveSection(item.id)}
              data-testid={`button-nav-${item.id}`}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {sidebarOpen && <span>{item.label}</span>}
            </Button>
          ))}
        </nav>

        <div className="border-t p-2">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10",
              !sidebarOpen && "justify-center px-2"
            )}
            onClick={handleLogout}
            data-testid="button-sidebar-logout"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {sidebarOpen && <span>{language === "ar" ? "خروج" : "Logout"}</span>}
          </Button>
        </div>
      </aside>

      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)} />
          <aside className="fixed inset-y-0 start-0 w-64 border-e bg-background">
            <div className="flex h-16 items-center justify-between border-b px-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-6 w-6 text-primary" />
                <span className="font-bold">{t.common.storeName}</span>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setMobileSidebarOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <nav className="p-2 space-y-1">
              {sidebarItems.map(item => (
                <Button
                  key={item.id}
                  variant={activeSection === item.id ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3",
                    activeSection === item.id && "bg-primary/10 text-primary"
                  )}
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileSidebarOpen(false);
                  }}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Button>
              ))}
            </nav>
            <div className="absolute bottom-0 start-0 end-0 border-t p-2">
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={handleLogout}
              >
                <LogOut className="h-5 w-5" />
                <span>{language === "ar" ? "خروج" : "Logout"}</span>
              </Button>
            </div>
          </aside>
        </div>
      )}

      <div className={cn(
        "flex-1 transition-all duration-300",
        sidebarOpen ? "md:ms-64" : "md:ms-16"
      )}>
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b bg-background px-4 md:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold">{t.admin.title}</h1>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>

        <main className="p-4 md:p-6">
          {activeSection === "dashboard" && <DashboardContent />}
          {activeSection === "orders" && <OrdersContent />}
          {activeSection === "sales" && <SalesContent />}
          {activeSection === "products" && productsContent}
          {activeSection === "freeCodes" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">
                    {language === "ar" ? "أكواد المنتجات المجانية" : "Free Product Codes"}
                  </h2>
                  <p className="text-muted-foreground">
                    {language === "ar" 
                      ? "قم بتوليد أكواد للزبائن للحصول على المنتجات المجانية"
                      : "Generate codes for customers to get free products"
                    }
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => downloadCodes(true)}
                    disabled={unusedCodesCount === 0}
                    className="gap-2"
                    data-testid="button-download-codes"
                  >
                    <Download className="w-4 h-4" />
                    {language === "ar" ? "تحميل الأكواد المتاحة" : "Download Available Codes"}
                  </Button>
                  <Button
                    onClick={() => generateCodesMutation.mutate()}
                    disabled={generateCodesMutation.isPending}
                    className="gap-2"
                    data-testid="button-generate-codes"
                  >
                    {generateCodesMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    {language === "ar" ? "توليد 50 كود جديد" : "Generate 50 New Codes"}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-primary/10">
                        <Gift className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {language === "ar" ? "إجمالي الأكواد" : "Total Codes"}
                        </p>
                        <p className="text-2xl font-bold">{freeCodes.length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-green-500/10">
                        <Check className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {language === "ar" ? "أكواد متاحة" : "Available Codes"}
                        </p>
                        <p className="text-2xl font-bold text-green-600">{unusedCodesCount}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-orange-500/10">
                        <X className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {language === "ar" ? "أكواد مستخدمة" : "Used Codes"}
                        </p>
                        <p className="text-2xl font-bold text-orange-600">{usedCodesCount}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>
                    {language === "ar" ? "قائمة الأكواد" : "Codes List"}
                  </CardTitle>
                  <CardDescription>
                    {language === "ar" 
                      ? "كل كود يمكن استخدامه مرة واحدة فقط للحصول على منتج مجاني"
                      : "Each code can only be used once to get a free product"
                    }
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingCodes ? (
                    <div className="space-y-2">
                      {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                    </div>
                  ) : freeCodes.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Gift className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>{language === "ar" ? "لا توجد أكواد" : "No codes yet"}</p>
                      <p className="text-sm">
                        {language === "ar" 
                          ? "اضغط على زر توليد الأكواد لإنشاء أكواد جديدة"
                          : "Click generate codes button to create new codes"
                        }
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-start p-3 font-medium">
                              {language === "ar" ? "الكود" : "Code"}
                            </th>
                            <th className="text-start p-3 font-medium">
                              {language === "ar" ? "الحالة" : "Status"}
                            </th>
                            <th className="text-start p-3 font-medium">
                              {language === "ar" ? "تاريخ الإنشاء" : "Created"}
                            </th>
                            <th className="text-start p-3 font-medium">
                              {language === "ar" ? "إجراءات" : "Actions"}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {freeCodes.map((code) => (
                            <tr key={code.code} className="border-b hover:bg-muted/50">
                              <td className="p-3">
                                <code className="bg-muted px-2 py-1 rounded font-mono text-sm">
                                  {code.code}
                                </code>
                              </td>
                              <td className="p-3">
                                {code.used ? (
                                  <Badge variant="secondary" className="bg-orange-500/10 text-orange-600 border-orange-500/20">
                                    {language === "ar" ? "مستخدم" : "Used"}
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary" className="bg-green-500/10 text-green-600 border-green-500/20">
                                    {language === "ar" ? "متاح" : "Available"}
                                  </Badge>
                                )}
                              </td>
                              <td className="p-3 text-sm text-muted-foreground">
                                {new Date(code.createdAt).toLocaleDateString(language === "ar" ? "ar-JO" : "en-US")}
                              </td>
                              <td className="p-3">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => deleteCodeMutation.mutate(code.code)}
                                  disabled={deleteCodeMutation.isPending}
                                  data-testid={`button-delete-code-${code.code}`}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
          {activeSection === "settings" && <SettingsContent />}
        </main>
      </div>
    </div>
  );
}
