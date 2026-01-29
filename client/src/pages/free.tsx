import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductGrid } from "@/components/product-grid";
import { CategoryFilter } from "@/components/category-filter";
import { Card, CardContent } from "@/components/ui/card";
import { Gift } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import type { Product, SubCategory } from "@shared/schema";

export default function FreePage() {
  const { t, language } = useLanguage();

  useDocumentTitle(
    language === "ar" ? "القسم المجاني - بالة ستور" : "Free Section - Bale Store",
    language === "ar" ? t.freePage.metaDesc : t.freePage.metaDesc
  );

  const [activeFilter, setActiveFilter] = useState<SubCategory | "all">("all");

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const freeProducts = products.filter((p) => p.category === "free");
  const filteredProducts = activeFilter === "all" 
    ? freeProducts 
    : freeProducts.filter((p) => p.subCategory === activeFilter);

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

        <CategoryFilter
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          categoryType="free"
        />

        <ProductGrid products={filteredProducts} isLoading={isLoading} />
      </div>
    </div>
  );
}
