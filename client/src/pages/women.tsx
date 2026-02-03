import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductGrid } from "@/components/product-grid";
import { AdvancedFilter } from "@/components/advanced-filter";
import { BodySizeSearch } from "@/components/SmartSizeSystem";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Wallet, Truck } from "lucide-react";
import type { Product } from "@shared/schema";

export default function WomenPage() {
  const { t, language } = useLanguage();

  useDocumentTitle(
    language === "ar" ? "قسم النساء - أسد ستور" : "Women's Section - ASAD STORE",
    language === "ar" ? t.womenPage.metaDesc : t.womenPage.metaDesc
  );

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const womenProducts = useMemo(() => {
    return products
      .filter((p) => p.category === "women" && p.price > 0)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [products]);
  
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(womenProducts);
  const [bodySizeFilter, setBodySizeFilter] = useState<{ 
    size: string; 
    measurements: { chest?: number; bust?: number; waist: number; hips: number };
  } | null>(null);

  useEffect(() => {
    setFilteredProducts(womenProducts);
  }, [products]);
  
  // Filter products by body size
  const sizeFilteredProducts = useMemo(() => {
    if (!bodySizeFilter) return filteredProducts;
    
    return filteredProducts.filter(p => {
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
  }, [filteredProducts, bodySizeFilter]);

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold">{t.womenPage.title}</h1>
              <p className="text-muted-foreground">
                {filteredProducts.length} / {womenProducts.length} {language === "ar" ? "منتج" : "products"}
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3 mt-4">
            <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-700 dark:text-green-300 px-3 py-1.5 rounded-full text-sm">
              <Wallet className="w-4 h-4" />
              <span>{language === "ar" ? "الدفع عند الاستلام" : "Cash on Delivery"}</span>
            </div>
            <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-full text-sm">
              <Truck className="w-4 h-4" />
              <span>{language === "ar" ? "توصيل لكل الأردن" : "Delivery to all Jordan"}</span>
            </div>
          </div>
        </div>

        {/* Body Size Search */}
        <div className="mb-6">
          <BodySizeSearch 
            onSearch={(size, gender, measurements) => setBodySizeFilter({ size, measurements })}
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
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span className="bg-background rounded px-2 py-1">
                      {language === "ar" ? "الصدر" : "Bust"}: {bodySizeFilter.measurements.bust}cm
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
          products={womenProducts}
          categoryType="women"
          onFilteredProducts={setFilteredProducts}
        />

        <ProductGrid products={sizeFilteredProducts} isLoading={isLoading} />
      </div>
    </div>
  );
}
