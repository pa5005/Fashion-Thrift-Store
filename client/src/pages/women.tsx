import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductGrid } from "@/components/product-grid";
import { AdvancedFilter } from "@/components/advanced-filter";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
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

  useEffect(() => {
    setFilteredProducts(womenProducts);
  }, [products]);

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
        </div>

        <AdvancedFilter
          products={womenProducts}
          categoryType="women"
          onFilteredProducts={setFilteredProducts}
        />

        <ProductGrid products={filteredProducts} isLoading={isLoading} />
      </div>
    </div>
  );
}
