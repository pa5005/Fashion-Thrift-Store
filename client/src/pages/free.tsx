import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductGrid } from "@/components/product-grid";
import { CategoryFilter } from "@/components/category-filter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Gift, Users, ShoppingBag } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import { cn } from "@/lib/utils";
import type { Product, SubCategory } from "@shared/schema";

type GenderFilter = "all" | "men" | "women";

const menSubCategories = ["pants", "tshirts", "shirts", "jackets"];
const womenSubCategories = ["dresses", "skirts", "blouses", "accessories"];

export default function FreePage() {
  const { t, language } = useLanguage();

  useDocumentTitle(
    language === "ar" ? "القسم المجاني - بالة ستور" : "Free Section - Bale Store",
    language === "ar" ? t.freePage.metaDesc : t.freePage.metaDesc
  );

  const [genderFilter, setGenderFilter] = useState<GenderFilter>("all");
  const [activeFilter, setActiveFilter] = useState<SubCategory | "all">("all");

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const freeProducts = products.filter((p) => p.category === "free");
  
  const genderFilteredProducts = genderFilter === "all" 
    ? freeProducts 
    : genderFilter === "men"
      ? freeProducts.filter((p) => menSubCategories.includes(p.subCategory))
      : freeProducts.filter((p) => womenSubCategories.includes(p.subCategory));

  const filteredProducts = activeFilter === "all" 
    ? genderFilteredProducts 
    : genderFilteredProducts.filter((p) => p.subCategory === activeFilter);

  const menCount = freeProducts.filter((p) => menSubCategories.includes(p.subCategory)).length;
  const womenCount = freeProducts.filter((p) => womenSubCategories.includes(p.subCategory)).length;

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
            onClick={() => {
              setGenderFilter("all");
              setActiveFilter("all");
            }}
            className={cn("gap-2", genderFilter === "all" && "bg-emerald-600 hover:bg-emerald-700")}
            data-testid="button-filter-all"
          >
            <Gift className="w-4 h-4" />
            {language === "ar" ? "الكل" : "All"} ({freeProducts.length})
          </Button>
          <Button
            variant={genderFilter === "men" ? "default" : "outline"}
            onClick={() => {
              setGenderFilter("men");
              setActiveFilter("all");
            }}
            className={cn("gap-2", genderFilter === "men" && "bg-blue-600 hover:bg-blue-700")}
            data-testid="button-filter-men"
          >
            <Users className="w-4 h-4" />
            {t.nav.men} ({menCount})
          </Button>
          <Button
            variant={genderFilter === "women" ? "default" : "outline"}
            onClick={() => {
              setGenderFilter("women");
              setActiveFilter("all");
            }}
            className={cn("gap-2", genderFilter === "women" && "bg-pink-600 hover:bg-pink-700")}
            data-testid="button-filter-women"
          >
            <ShoppingBag className="w-4 h-4" />
            {t.nav.women} ({womenCount})
          </Button>
        </div>

        <CategoryFilter
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          categoryType={genderFilter === "men" ? "men" : genderFilter === "women" ? "women" : "free"}
        />

        {filteredProducts.length === 0 && !isLoading ? (
          <Card className="border-card-border">
            <CardContent className="p-12 text-center">
              <Gift className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg text-muted-foreground">
                {language === "ar" ? "لا توجد منتجات مجانية في هذا القسم حالياً" : "No free products in this section currently"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <ProductGrid products={filteredProducts} isLoading={isLoading} />
        )}
      </div>
    </div>
  );
}
