import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductGrid } from "@/components/product-grid";
import { AdvancedFilter } from "@/components/advanced-filter";
import { BodySizeSearch } from "@/components/SmartSizeSystem";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Gift, Users, ShoppingBag, X, Wallet, Truck } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import type { Product } from "@shared/schema";

type GenderFilter = "all" | "men" | "women";

export default function FreePage() {
  const { t, language } = useLanguage();

  useDocumentTitle(
    language === "ar" ? "القسم المجاني - أسد ستور" : "Free Section - ASAD STORE",
    language === "ar" ? t.freePage.metaDesc : t.freePage.metaDesc
  );

  const [genderFilter, setGenderFilter] = useState<GenderFilter>("all");

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const freeProducts = products.filter((p) => p.category === "free" || p.price === 0);
  
  const genderFilteredProducts = genderFilter === "all" 
    ? freeProducts 
    : freeProducts.filter((p) => p.forGender === genderFilter);

  const [filteredProducts, setFilteredProducts] = useState<Product[]>(genderFilteredProducts);
  const [bodySizeFilter, setBodySizeFilter] = useState<{ 
    size: string; 
    gender: "men" | "women";
    measurements: { chest?: number; bust?: number; waist: number; hips: number };
  } | null>(null);

  useEffect(() => {
    setFilteredProducts(genderFilteredProducts);
  }, [products, genderFilter]);
  
  // Filter products by body size
  const sizeFilteredProducts = (() => {
    if (!bodySizeFilter) return filteredProducts;
    
    return filteredProducts.filter(p => {
      // Match gender
      if (p.forGender && bodySizeFilter.gender !== p.forGender) return false;
      
      const productSize = p.size.toUpperCase().replace(/\s+/g, "");
      const targetSize = bodySizeFilter.size.toUpperCase();
      const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "4XL"];
      const normalizeSize = (s: string) => s.replace("XXL", "2XL");
      const normalizedTarget = normalizeSize(targetSize);
      const normalizedProduct = normalizeSize(productSize);
      const targetIndex = sizeOrder.indexOf(normalizedTarget);
      const productIndex = sizeOrder.findIndex(s => normalizedProduct.includes(normalizeSize(s)));
      if (targetIndex === -1 || productIndex === -1) return normalizedProduct.includes(normalizedTarget);
      return Math.abs(targetIndex - productIndex) <= 1;
    });
  })();

  const menCount = freeProducts.filter((p) => p.forGender === "men").length;
  const womenCount = freeProducts.filter((p) => p.forGender === "women").length;

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <Card className="mb-8 bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0">
          <CardContent className="p-6 md:p-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                <Gift className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-1">{t.freePage.title}</h1>
                <p className="text-white/90">
                  {t.freePage.banner} - {freeProducts.length} {language === "ar" ? "منتج متوفر" : "products available"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3 mb-6">
          <Button
            variant={genderFilter === "all" ? "default" : "outline"}
            onClick={() => setGenderFilter("all")}
            className="gap-2"
            data-testid="button-filter-all"
          >
            <Gift className="w-4 h-4" />
            {language === "ar" ? "الكل" : "All"} ({freeProducts.length})
          </Button>
          <Button
            variant={genderFilter === "men" ? "default" : "outline"}
            onClick={() => setGenderFilter("men")}
            className="gap-2"
            data-testid="button-filter-men"
          >
            <Users className="w-4 h-4" />
            {t.nav.men} ({menCount})
          </Button>
          <Button
            variant={genderFilter === "women" ? "default" : "outline"}
            onClick={() => setGenderFilter("women")}
            className="gap-2"
            data-testid="button-filter-women"
          >
            <ShoppingBag className="w-4 h-4" />
            {t.nav.women} ({womenCount})
          </Button>
          
          <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-700 dark:text-green-300 px-3 py-1.5 rounded-full text-sm ms-auto">
            <Wallet className="w-4 h-4" />
            <span>{language === "ar" ? "الدفع عند الاستلام" : "Cash on Delivery"}</span>
          </div>
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-full text-sm">
            <Truck className="w-4 h-4" />
            <span>{language === "ar" ? "توصيل لكل الأردن" : "Delivery to all Jordan"}</span>
          </div>
        </div>

        {/* Body Size Search */}
        <div className="mb-6">
          <BodySizeSearch 
            onSearch={(size, gender, measurements) => setBodySizeFilter({ size, gender, measurements })}
          />
        </div>

        {/* Body Size Filter Active */}
        {bodySizeFilter && (
          <Card className="mb-6 border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="default" className="text-lg px-4 py-1">
                    {language === "ar" ? "مقاسك:" : "Your size:"} {bodySizeFilter.size}
                  </Badge>
                  <Badge variant="secondary">
                    {bodySizeFilter.gender === "men" ? (language === "ar" ? "رجالي" : "Men") : (language === "ar" ? "نسائي" : "Women")}
                  </Badge>
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span className="bg-background rounded px-2 py-1">
                      {language === "ar" ? "الصدر" : (bodySizeFilter.gender === "women" ? "Bust" : "Chest")}: {bodySizeFilter.gender === "women" ? bodySizeFilter.measurements.bust : bodySizeFilter.measurements.chest}cm
                    </span>
                    <span className="bg-background rounded px-2 py-1">
                      {language === "ar" ? "الخصر" : "Waist"}: {bodySizeFilter.measurements.waist}cm
                    </span>
                    <span className="bg-background rounded px-2 py-1">
                      {language === "ar" ? "الأرداف" : "Hips"}: {bodySizeFilter.measurements.hips}cm
                    </span>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setBodySizeFilter(null)}
                  className="gap-2"
                >
                  <X className="w-4 h-4" />
                  {language === "ar" ? "إلغاء" : "Clear"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <AdvancedFilter
          products={genderFilteredProducts}
          categoryType={genderFilter === "men" ? "men" : genderFilter === "women" ? "women" : "free"}
          onFilteredProducts={setFilteredProducts}
        />

        {sizeFilteredProducts.length === 0 && !isLoading ? (
          <Card className="border-card-border">
            <CardContent className="p-12 text-center">
              <Gift className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg text-muted-foreground">
                {language === "ar" ? "لا توجد منتجات مجانية في هذا القسم حالياً" : "No free products in this section currently"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <ProductGrid products={sizeFilteredProducts} isLoading={isLoading} />
        )}
      </div>
    </div>
  );
}
