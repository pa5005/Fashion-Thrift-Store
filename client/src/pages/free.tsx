import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductGrid } from "@/components/product-grid";
import { AdvancedFilter } from "@/components/advanced-filter";
import { Pagination } from "@/components/pagination";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Gift, Users, ShoppingBag } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import type { Product } from "@shared/schema";

type GenderFilter = "all" | "men" | "women";
const PRODUCTS_PER_PAGE = 12;

export default function FreePage() {
  const { t, language } = useLanguage();
  const [currentPage, setCurrentPage] = useState(1);

  useDocumentTitle(
    language === "ar" ? "القسم المجاني - بالة ستور" : "Free Section - Bale Store",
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

  useEffect(() => {
    setFilteredProducts(genderFilteredProducts);
  }, [products, genderFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredProducts.length]);

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const end = start + PRODUCTS_PER_PAGE;
    return filteredProducts.slice(start, end);
  }, [filteredProducts, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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
        </div>

        <AdvancedFilter
          products={genderFilteredProducts}
          categoryType={genderFilter === "men" ? "men" : genderFilter === "women" ? "women" : "free"}
          onFilteredProducts={setFilteredProducts}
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
          <>
            <ProductGrid products={paginatedProducts} isLoading={isLoading} />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
}
