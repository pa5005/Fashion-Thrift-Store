import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductGrid } from "@/components/product-grid";
import { CategoryFilter } from "@/components/category-filter";
import { Card, CardContent } from "@/components/ui/card";
import { Gift } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import type { Product, SubCategory } from "@shared/schema";

export default function FreePage() {
  useDocumentTitle(
    "القسم المجاني - بالة ستور",
    "احصل على ملابس مجانية بجودة جيدة - تيشيرتات، بناطيل، فساتين وأكثر"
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
                <h1 className="text-3xl font-bold mb-1">القسم المجاني</h1>
                <p className="text-white/90">
                  ملابس مجانية للجميع - {freeProducts.length} منتج متوفر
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
