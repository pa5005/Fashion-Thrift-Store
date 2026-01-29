import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductGrid } from "@/components/product-grid";
import { CategoryFilter } from "@/components/category-filter";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import type { Product, SubCategory } from "@shared/schema";

export default function MenPage() {
  const { t, language } = useLanguage();
  
  useDocumentTitle(
    language === "ar" ? "قسم الرجال - بالة ستور" : "Men's Section - Bale Store",
    language === "ar" ? t.menPage.metaDesc : t.menPage.metaDesc
  );

  const [activeFilter, setActiveFilter] = useState<SubCategory | "all">("all");

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const menProducts = products.filter((p) => p.category === "men" && p.price > 0);
  const filteredProducts = activeFilter === "all" 
    ? menProducts 
    : menProducts.filter((p) => p.subCategory === activeFilter);

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold">{t.menPage.title}</h1>
              <p className="text-muted-foreground">
                {menProducts.length} {language === "ar" ? "منتج متوفر" : "products available"}
              </p>
            </div>
          </div>
        </div>

        <CategoryFilter
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          categoryType="men"
        />

        <ProductGrid products={filteredProducts} isLoading={isLoading} />
      </div>
    </div>
  );
}
