import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/language-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Pencil, Trash2, Package, Users, Gift, ShoppingBag } from "lucide-react";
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

const defaultProduct: Omit<InsertProduct, "id"> = {
  name: "",
  nameAr: "",
  description: "",
  descriptionAr: "",
  price: 0,
  originalPrice: undefined,
  category: "men",
  subCategory: "pants",
  size: "M",
  color: "#000000",
  colorAr: "أسود",
  condition: "excellent",
  imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400",
  inStock: true,
};

export default function AdminPage() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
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

  if (isLoading) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Skeleton className="h-10 w-48 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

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
  }) => (
    <div className="grid gap-4 py-4">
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
            value={data.price}
            onChange={e => onChange("price", parseFloat(e.target.value) || 0)}
            min={0}
            step={0.5}
            data-testid="input-price"
          />
        </div>
        <div className="space-y-2">
          <Label>{t.admin.originalPrice}</Label>
          <Input
            type="number"
            value={data.originalPrice || ""}
            onChange={e => onChange("originalPrice", e.target.value ? parseFloat(e.target.value) : undefined)}
            min={0}
            step={0.5}
            data-testid="input-original-price"
          />
        </div>
        <div className="space-y-2">
          <Label>{t.admin.category}</Label>
          <Select value={data.category} onValueChange={v => onChange("category", v)}>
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
        <Input
          value={data.imageUrl}
          onChange={e => onChange("imageUrl", e.target.value)}
          placeholder="https://..."
          dir="ltr"
          data-testid="input-image-url"
        />
      </div>

      <Button 
        onClick={onSubmit} 
        disabled={isSubmitting}
        className="w-full mt-4"
        data-testid="button-submit-product"
      >
        {isSubmitting ? t.common.loading : submitLabel}
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <h1 className="text-3xl font-bold">{t.admin.title}</h1>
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

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">{t.admin.totalProducts}</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-products">{products.length}</div>
            </CardContent>
          </Card>
          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">{t.admin.menProducts}</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary" data-testid="text-men-products">{menCount}</div>
            </CardContent>
          </Card>
          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">{t.admin.womenProducts}</CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent" data-testid="text-women-products">{womenCount}</div>
            </CardContent>
          </Card>
          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">{t.admin.freeProducts}</CardTitle>
              <Gift className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600" data-testid="text-free-products">{freeCount}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-card-border">
          <CardHeader>
            <CardTitle>{t.admin.products}</CardTitle>
          </CardHeader>
          <CardContent>
            {products.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">{t.admin.noProducts}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-start p-3">{t.admin.productName}</th>
                      <th className="text-start p-3">{t.admin.category}</th>
                      <th className="text-start p-3">{t.admin.price}</th>
                      <th className="text-start p-3">{t.common.size}</th>
                      <th className="text-start p-3">{t.admin.inStock}</th>
                      <th className="text-start p-3">{t.admin.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(product => (
                      <tr key={product.id} className="border-b hover:bg-muted/50" data-testid={`row-product-${product.id}`}>
                        <td className="p-3">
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
                        <td className="p-3">
                          <Badge variant="outline">
                            {t.nav[product.category as keyof typeof t.nav]}
                          </Badge>
                        </td>
                        <td className="p-3">
                          {product.category === "free" 
                            ? <span className="text-green-600 font-medium">{t.common.free}</span>
                            : <span>{product.price} {t.common.currency}</span>
                          }
                        </td>
                        <td className="p-3">{product.size}</td>
                        <td className="p-3">
                          <Badge variant={product.inStock ? "default" : "secondary"}>
                            {product.inStock ? t.common.available : t.common.unavailable}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  onClick={() => setEditingProduct(product)}
                                  data-testid={`button-edit-${product.id}`}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>{t.admin.editProduct}</DialogTitle>
                                </DialogHeader>
                                {editingProduct && (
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
    </div>
  );
}
