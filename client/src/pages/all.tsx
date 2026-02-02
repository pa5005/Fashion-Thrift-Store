import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductGrid } from "@/components/product-grid";
import { AdvancedFilter } from "@/components/advanced-filter";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useCurrency } from "@/contexts/CurrencyContext";
import { Sparkles, ChevronLeft, ChevronRight, User, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Product } from "@shared/schema";

type GenderFilter = "all" | "men" | "women";

export default function AllPage() {
  const { t, language } = useLanguage();
  const { formatProductPrice } = useCurrency();
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("all");
  
  useDocumentTitle(
    language === "ar" ? "جميع المنتجات - أسد ستور" : "All Products - ASAD STORE",
    language === "ar" ? "تسوق جميع الملابس الرجالية والنسائية" : "Shop all men's and women's clothing"
  );

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const allProducts = useMemo(() => {
    const filtered = products.filter((p) => (p.category === "men" || p.category === "women") && p.price > 0);
    // Shuffle products to mix men and women together
    for (let i = filtered.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
    }
    return filtered;
  }, [products]);

  const genderFilteredProducts = useMemo(() => {
    if (genderFilter === "all") return allProducts;
    return allProducts.filter(p => p.category === genderFilter);
  }, [allProducts, genderFilter]);

  const newArrivals = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return genderFilteredProducts
      .filter(p => (p.createdAt || 0) > sevenDaysAgo)
      .slice(0, 10);
  }, [genderFilteredProducts]);

  const [filteredProducts, setFilteredProducts] = useState<Product[]>(genderFilteredProducts);
  const [scrollPosition, setScrollPosition] = useState(0);

  useEffect(() => {
    setFilteredProducts(genderFilteredProducts);
  }, [genderFilteredProducts]);

  const scrollNewArrivals = (direction: 'left' | 'right') => {
    const container = document.getElementById('new-arrivals-scroll');
    if (container) {
      const scrollAmount = 300;
      const newPosition = direction === 'left' 
        ? scrollPosition - scrollAmount 
        : scrollPosition + scrollAmount;
      container.scrollTo({ left: newPosition, behavior: 'smooth' });
      setScrollPosition(newPosition);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">
                {language === "ar" ? "جميع المنتجات" : "All Products"}
              </h1>
              <p className="text-muted-foreground">
                {filteredProducts.length} / {genderFilteredProducts.length} {language === "ar" ? "منتج" : "products"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
          <Button
            variant={genderFilter === "all" ? "default" : "outline"}
            onClick={() => setGenderFilter("all")}
            className="flex items-center gap-2"
            data-testid="filter-all"
          >
            <Sparkles className="w-4 h-4" />
            {language === "ar" ? "الكل" : "All"}
            <Badge variant="secondary" className="ml-1">
              {allProducts.length}
            </Badge>
          </Button>
          <Button
            variant={genderFilter === "men" ? "default" : "outline"}
            onClick={() => setGenderFilter("men")}
            className="flex items-center gap-2"
            data-testid="filter-men"
          >
            <User className="w-4 h-4" />
            {language === "ar" ? "رجالي" : "Men"}
            <Badge variant="secondary" className="ml-1">
              {allProducts.filter(p => p.category === "men").length}
            </Badge>
          </Button>
          <Button
            variant={genderFilter === "women" ? "default" : "outline"}
            onClick={() => setGenderFilter("women")}
            className="flex items-center gap-2"
            data-testid="filter-women"
          >
            <Users className="w-4 h-4" />
            {language === "ar" ? "نسائي" : "Women"}
            <Badge variant="secondary" className="ml-1">
              {allProducts.filter(p => p.category === "women").length}
            </Badge>
          </Button>
        </div>

        {newArrivals.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold">
                  {language === "ar" ? "وصل حديثاً" : "New Arrivals"}
                </h2>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {newArrivals.length} {language === "ar" ? "جديد" : "new"}
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={() => scrollNewArrivals('left')}
                  data-testid="button-scroll-left"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={() => scrollNewArrivals('right')}
                  data-testid="button-scroll-right"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div 
              id="new-arrivals-scroll"
              className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {newArrivals.map((product) => (
                <Link key={product.id} href={`/product/${product.id}`}>
                  <Card className="flex-shrink-0 w-48 snap-start hover-elevate cursor-pointer overflow-hidden group">
                    <div className="relative aspect-square overflow-hidden">
                      <img 
                        src={product.imageUrl} 
                        alt={language === "ar" ? product.nameAr : product.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute top-2 left-2 flex gap-1">
                        <Badge className="bg-green-500 text-white text-xs">
                          {language === "ar" ? "جديد" : "NEW"}
                        </Badge>
                        {product.isNew ? (
                          <Badge className="bg-blue-500 text-white text-xs">
                            {language === "ar" ? "جديد" : "New"}
                          </Badge>
                        ) : (
                          <Badge className="bg-amber-500 text-white text-xs">
                            {language === "ar" ? "ثريفت" : "Thrift"}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="p-3">
                      <p className="font-medium text-sm truncate">
                        {language === "ar" ? product.nameAr : product.name}
                      </p>
                      <p className="text-primary font-bold text-sm mt-1">
                        {formatProductPrice(product.price)}
                      </p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-xl font-bold mb-4">
            {language === "ar" ? "تصفح جميع المنتجات" : "Browse All Products"}
          </h2>
        </div>

        <AdvancedFilter
          products={genderFilteredProducts}
          categoryType={genderFilter === "all" ? "all" : genderFilter}
          onFilteredProducts={setFilteredProducts}
        />

        <ProductGrid products={filteredProducts} isLoading={isLoading} />
      </div>
    </div>
  );
}
