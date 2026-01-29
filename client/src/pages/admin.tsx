import { useState, useRef } from "react";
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
  LayoutDashboard, LogOut, Menu, X, Settings, ChevronLeft, ChevronRight, Upload, Loader2, Download
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product, InsertProduct, SubCategory } from "@shared/schema";

const subCategoriesByCategory = {
  men: ["pants", "tshirts", "shirts", "jackets"],
  women: ["dresses", "blouses", "skirts", "pants", "jackets"],
  free: ["pants", "tshirts", "shirts", "jackets", "dresses", "blouses", "skirts", "accessories"],
};

const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
const conditions = ["excellent", "good", "fair"] as const;
const colors = [
  { value: "#000000", labelAr: "أسود", labelEn: "Black" },
  { value: "#FFFFFF", labelAr: "أبيض", labelEn: "White" },
  { value: "#1E3A5F", labelAr: "كحلي", labelEn: "Navy" },
  { value: "#808080", labelAr: "رمادي", labelEn: "Gray" },
  { value: "#8B4513", labelAr: "بني", labelEn: "Brown" },
  { value: "#FF69B4", labelAr: "وردي", labelEn: "Pink" },
  { value: "#FF0000", labelAr: "أحمر", labelEn: "Red" },
  { value: "#00FF00", labelAr: "أخضر", labelEn: "Green" },
  { value: "#0000FF", labelAr: "أزرق", labelEn: "Blue" },
  { value: "#FFFF00", labelAr: "أصفر", labelEn: "Yellow" },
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
  condition: "excellent",
  imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400",
  inStock: true,
};

type ActiveSection = "dashboard" | "products" | "freeCodes" | "settings";

interface FreeCode {
  code: string;
  createdAt: number;
  used: boolean;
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

  useDocumentTitle(
    language === "ar" ? "لوحة الإدارة - بالة ستور" : "Admin Panel - Bale Store",
    language === "ar" ? "إدارة المنتجات في متجر بالة ستور" : "Manage products in Bale Store"
  );

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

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

  const handleLogout = async () => {
    await logout();
  };

  const sidebarItems = [
    { id: "dashboard" as const, icon: LayoutDashboard, label: language === "ar" ? "الرئيسية" : "Dashboard" },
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

  const ProductForm = ({ 
    data, 
    onChange, 
    onSubmit, 
    isSubmitting,
    submitLabel
  }: { 
    data: Omit<InsertProduct, "id"> | Product;
    onChange: (field: keyof InsertProduct, value: unknown) => void;
    onSubmit: () => void;
    isSubmitting: boolean;
    submitLabel: string;
  }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [brandOpen, setBrandOpen] = useState(false);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setIsUploading(true);
      try {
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
        onChange("imageUrl", result.url);
        toast({ title: language === "ar" ? "تم رفع الصورة بنجاح" : "Image uploaded successfully" });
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
          <Select value={data.subCategory} onValueChange={v => onChange("subCategory", v)}>
            <SelectTrigger data-testid="select-subcategory">
              <SelectValue />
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
        <div className="space-y-2">
          <Label>{t.common.size}</Label>
          <Select value={data.size} onValueChange={v => onChange("size", v)}>
            <SelectTrigger data-testid="select-size">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sizes.map(size => (
                <SelectItem key={size} value={size}>{size}</SelectItem>
              ))}
            </SelectContent>
          </Select>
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
      </div>

      <div className="space-y-2">
        <Label>{t.admin.imageUrl}</Label>
        <div className="flex gap-2">
          <Input
            value={data.imageUrl}
            onChange={e => onChange("imageUrl", e.target.value)}
            placeholder="https://..."
            dir="ltr"
            className="flex-1"
            data-testid="input-image-url"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            data-testid="input-image-file"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            data-testid="button-upload-image"
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
          </Button>
        </div>
        {data.imageUrl && (
          <div className="mt-2">
            <img
              src={data.imageUrl}
              alt="Preview"
              className="w-24 h-24 object-cover rounded border"
              data-testid="img-preview"
            />
          </div>
        )}
      </div>

      <Button 
        type="submit"
        disabled={isSubmitting || isUploading}
        className="w-full mt-4"
        data-testid="button-submit-product"
      >
        {isSubmitting ? t.common.loading : submitLabel}
      </Button>
    </form>
  );
  }

  const DashboardContent = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">
          {language === "ar" ? "مرحباً بك في لوحة الإدارة" : "Welcome to Admin Panel"}
        </h2>
        <p className="text-muted-foreground">
          {language === "ar" ? "إدارة شاملة لمتجر بالة ستور" : "Complete management for Bale Store"}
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

  const ProductsContent = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold">{t.admin.products}</h2>
          <p className="text-muted-foreground">{products.length} {language === "ar" ? "منتج" : "products"}</p>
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
              onSubmit={() => addMutation.mutate(formData)}
              isSubmitting={addMutation.isPending}
              submitLabel={t.common.add}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-card-border">
        <CardContent className="p-0">
          {products.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">{t.admin.noProducts}</p>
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
                  {products.map(product => (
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
                                  onSubmit={() => updateMutation.mutate(editingProduct)}
                                  isSubmitting={updateMutation.isPending}
                                  submitLabel={t.common.save}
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
          {activeSection === "products" && <ProductsContent />}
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
