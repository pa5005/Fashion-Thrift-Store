import { useState, useMemo, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ProductGrid } from "@/components/product-grid";
import { BodySizeSearch } from "@/components/SmartSizeSystem";
import { ArrowLeft, ArrowRight, Sparkles, Truck, RefreshCcw, ShieldCheck, Search, X, Wallet } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import { cn } from "@/lib/utils";
import type { Product } from "@shared/schema";

export default function Home() {
  const { t, language, isRTL } = useLanguage();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const [bodySizeFilter, setBodySizeFilter] = useState<{ 
    size: string; 
    gender: "men" | "women";
    measurements: { chest?: number; bust?: number; waist: number; hips: number };
  } | null>(null);

  useDocumentTitle(
    language === "ar" 
      ? "أسد ستور - ثريفت مختارة بعناية | الصفحة الرئيسية"
      : "ASAD STORE - Carefully Selected Thrift | Home",
    language === "ar"
      ? "ثريفت مختارة بعناية - ملابسنا تمر بفرز دقيق، دراي كلين، تعقيم وترتيب لتوصلك جاهزة"
      : "Carefully selected thrift - Our clothes go through sorting, dry cleaning, sterilization and ironing"
  );

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const featuredProducts = products.filter(p => p.price > 0 && p.category !== "free").slice(0, 8);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) return [];
    
    const query = searchQuery.toLowerCase().trim();
    
    return products
      .map(product => {
        let score = 0;
        const name = product.name.toLowerCase();
        const nameAr = product.nameAr.toLowerCase();
        const brand = (product.brand || "").toLowerCase();
        const desc = product.description.toLowerCase();
        const descAr = product.descriptionAr.toLowerCase();
        const category = product.category.toLowerCase();
        
        if (name === query || nameAr === query) score += 100;
        else if (name.startsWith(query) || nameAr.startsWith(query)) score += 80;
        else if (name.includes(query) || nameAr.includes(query)) score += 60;
        
        if (brand === query) score += 90;
        else if (brand.startsWith(query)) score += 70;
        else if (brand.includes(query)) score += 50;
        
        if (desc.includes(query) || descAr.includes(query)) score += 30;
        
        if (category.includes(query)) score += 20;
        if (query === "مجاني" || query === "free") {
          if (product.category === "free") score += 100;
        }
        if (query === "رجالي" || query === "men") {
          if (product.category === "men") score += 100;
        }
        if (query === "نسائي" || query === "women") {
          if (product.category === "women") score += 100;
        }
        
        return { product, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(item => item.product);
  }, [searchQuery, products]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleProductClick = (productId: string) => {
    setShowResults(false);
    setSearchQuery("");
    setLocation(`/product/${productId}`);
  };

  const getCategoryLabel = (category: string) => {
    if (category === "men") return t.nav.men;
    if (category === "women") return t.nav.women;
    if (category === "free") return t.nav.free;
    return category;
  };

  const categories = [
    {
      id: "men",
      title: t.categories.men,
      description: t.categories.menDesc,
      gradient: "from-blue-600 to-indigo-700",
      href: "/men",
    },
    {
      id: "women",
      title: t.categories.women,
      description: t.categories.womenDesc,
      gradient: "from-pink-500 to-rose-600",
      href: "/women",
    },
    {
      id: "free",
      title: t.categories.free,
      description: t.categories.freeDesc,
      gradient: "from-emerald-500 to-teal-600",
      href: "/free",
    },
  ];

  const features = [
    {
      icon: Sparkles,
      title: t.features.quality,
      description: t.features.qualityDesc,
    },
    {
      icon: Wallet,
      title: t.features.payment,
      description: t.features.paymentDesc,
    },
    {
      icon: Truck,
      title: t.features.delivery,
      description: t.features.deliveryDesc,
    },
    {
      icon: RefreshCcw,
      title: t.features.prices,
      description: t.features.pricesDesc,
    },
  ];

  return (
    <div className="min-h-screen">
      <section className="relative bg-gradient-to-br from-primary/5 via-background to-accent/5 py-12 md:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        <div className="container mx-auto px-4 sm:px-6 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium mb-4 md:mb-6">
              <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>{t.features.quality}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold mb-4 md:mb-6 leading-tight">
              <span className="bg-gradient-to-l from-primary via-primary to-accent bg-clip-text text-transparent">
                {t.hero.title}
              </span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground mb-4 md:mb-6 max-w-xl mx-auto px-2">
              {t.hero.subtitle}
            </p>
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-amber-500/10 border border-primary/20 px-4 py-2 rounded-full mb-6 md:mb-8">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {language === "ar" ? "جديد" : "New"}
                </span>
              </div>
              <span className="text-muted-foreground">+</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span className="text-sm font-medium text-amber-600 dark:text-amber-400">
                  {language === "ar" ? "مستعمل بحالة ممتازة" : "Pre-loved Excellence"}
                </span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6 md:mb-8 px-2">
              <Link href="/men">
                <Button size="lg" className="w-full sm:w-auto gap-2 min-h-[48px] sm:min-h-[44px]" data-testid="button-shop-now">
                  {t.hero.shopNow}
                  <Arrow className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/free">
                <Button size="lg" variant="outline" className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px]" data-testid="button-free-section">
                  {t.hero.freeSection}
                </Button>
              </Link>
            </div>

            <div ref={searchRef} className="relative max-w-lg mx-auto">
              <div className="relative">
                <Search className="absolute start-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowResults(true);
                  }}
                  onFocus={() => setShowResults(true)}
                  placeholder={language === "ar" ? "ابحث عن منتج، براند، أو قسم..." : "Search for product, brand, or category..."}
                  className="ps-12 pe-10 h-12 text-base rounded-full bg-background/80 backdrop-blur border-2 focus:border-primary"
                  data-testid="input-smart-search"
                />
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute end-2 top-1/2 -translate-y-1/2 h-8 w-8"
                    onClick={() => {
                      setSearchQuery("");
                      setShowResults(false);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {showResults && searchQuery.length >= 2 && (
                <div className="absolute top-full mt-2 w-full z-[9999] bg-background rounded-xl shadow-2xl border-2 border-primary/20 max-h-[70vh] overflow-y-auto">
                  <div className="p-2 sm:p-3">
                    {searchResults.length > 0 ? (
                      <div className="space-y-1">
                        {searchResults.map((product) => (
                          <div
                            key={product.id}
                            onClick={() => handleProductClick(product.id)}
                            className="flex items-center gap-3 p-3 sm:p-2 rounded-lg cursor-pointer hover:bg-muted active:bg-muted/80 transition-colors min-h-[56px]"
                            data-testid={`search-result-${product.id}`}
                          >
                            <img
                              src={product.imageUrl}
                              alt={language === "ar" ? product.nameAr : product.name}
                              className="w-14 h-14 sm:w-12 sm:h-12 rounded object-cover flex-shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">
                                {language === "ar" ? product.nameAr : product.name}
                              </p>
                              <div className="flex items-center gap-2 text-sm">
                                {product.brand && (
                                  <span className="text-primary font-medium">{product.brand}</span>
                                )}
                                <Badge variant="outline" className="text-xs">
                                  {getCategoryLabel(product.category)}
                                </Badge>
                              </div>
                            </div>
                            <div className="text-end">
                              {product.category === "free" ? (
                                <span className="text-green-600 font-bold">{t.common.free}</span>
                              ) : (
                                <span className="font-bold">{product.price} {t.common.currency}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-6">
                        {language === "ar" ? "لا توجد نتائج" : "No results found"}
                      </p>
                    )}
                  </div>
                </div>
              )}
            {/* Body Size Search Button */}
            <div className="mt-6 flex justify-center">
              <BodySizeSearch 
                onSearch={(size, gender, measurements) => setBodySizeFilter({ size, gender, measurements })}
              />
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* Body Size Search Results */}
      {bodySizeFilter && (
        <section className="py-8 sm:py-12 bg-gradient-to-br from-primary/5 via-background to-accent/5">
          <div className="container mx-auto px-4 sm:px-6">
            {/* Your measurements summary */}
            <Card className="mb-6 border-primary/20 bg-primary/5">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant="default" className="text-lg px-4 py-1">
                      {language === "ar" ? "مقاسك:" : "Your size:"} {bodySizeFilter.size}
                    </Badge>
                    <div className="flex flex-wrap gap-2 text-sm">
                      <span className="bg-background rounded px-2 py-1">
                        {language === "ar" ? (bodySizeFilter.gender === "women" ? "الصدر" : "الصدر") : (bodySizeFilter.gender === "women" ? "Bust" : "Chest")}: {bodySizeFilter.gender === "women" ? bodySizeFilter.measurements.bust : bodySizeFilter.measurements.chest}cm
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
            
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">
              {language === "ar" 
                ? `الملابس المناسبة لك` 
                : `Clothes that fit you`}
            </h2>
            <p className="text-muted-foreground mb-6">
              {language === "ar"
                ? `عرض ${bodySizeFilter.gender === "men" ? "الرجالي" : "النسائي"} - مقاس ${bodySizeFilter.size} والمقاسات القريبة`
                : `Showing ${bodySizeFilter.gender === "men" ? "men's" : "women's"} - size ${bodySizeFilter.size} and nearby sizes`}
            </p>
            
            <ProductGrid 
              products={products.filter(p => {
                if (bodySizeFilter.gender === "men" && p.category !== "men") return false;
                if (bodySizeFilter.gender === "women" && p.category !== "women") return false;
                
                const productSize = p.size.toUpperCase().replace(/\s+/g, "");
                const targetSize = bodySizeFilter.size.toUpperCase();
                
                // Smart size matching - handles XXL, 2XL, 3XL variations
                const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "4XL"];
                const normalizeSize = (s: string) => s.replace("XXL", "2XL");
                
                const normalizedTarget = normalizeSize(targetSize);
                const normalizedProduct = normalizeSize(productSize);
                
                const targetIndex = sizeOrder.indexOf(normalizedTarget);
                const productIndex = sizeOrder.findIndex(s => normalizedProduct.includes(normalizeSize(s)));
                
                if (targetIndex === -1 || productIndex === -1) {
                  return normalizedProduct.includes(normalizedTarget);
                }
                
                // Include exact match and one size up/down
                return Math.abs(targetIndex - productIndex) <= 1;
              })}
              isLoading={isLoading}
            />
          </div>
        </section>
      )}

      <section className="py-10 md:py-16">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center mb-6 md:mb-8">{t.categories.title}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {categories.map((category) => (
              <Link key={category.id} href={category.href}>
                <Card 
                  className="group overflow-visible cursor-pointer hover-elevate active:scale-[0.98] border-card-border transition-all duration-200"
                  data-testid={`card-category-${category.id}`}
                >
                  <CardContent className="p-0">
                    <div className={`bg-gradient-to-br ${category.gradient} p-6 sm:p-8 text-white rounded-t-md`}>
                      <h3 className="text-xl sm:text-2xl font-bold mb-1 sm:mb-2">{category.title}</h3>
                      <p className="text-white/90 text-sm sm:text-base">{category.description}</p>
                    </div>
                    <div className="p-3 sm:p-4 flex items-center justify-between gap-2 min-h-[48px]">
                      <span className="font-medium text-sm sm:text-base">{t.common.viewDetails}</span>
                      <Arrow className="w-5 h-5 text-primary transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 md:py-16 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6 md:mb-8 flex-wrap gap-3">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold">{t.featured.title}</h2>
            <Link href="/men">
              <Button variant="ghost" className="gap-2" data-testid="link-view-all">
                {t.featured.viewAll}
                <Arrow className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <ProductGrid products={featuredProducts} isLoading={isLoading} />
        </div>
      </section>

      <section className="py-10 md:py-16">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center mb-6 md:mb-8">{t.features.title}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="text-center border-card-border">
                <CardContent className="p-4 sm:p-6">
                  <div className="w-10 h-10 sm:w-14 sm:h-14 mx-auto mb-3 sm:mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                    <feature.icon className="w-5 h-5 sm:w-7 sm:h-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base mb-1 sm:mb-2">{feature.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 md:py-16">
        <div className="container mx-auto px-4 sm:px-6">
          <Card className="bg-gradient-to-br from-primary to-accent text-white overflow-hidden">
            <CardContent className="p-6 sm:p-8 md:p-12 text-center relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.1),_transparent)]" />
              <div className="relative">
                <h2 className="text-xl sm:text-2xl md:text-4xl font-bold mb-3 md:mb-4">
                  {t.newsletter.title}
                </h2>
                <p className="text-white/90 text-sm sm:text-base mb-4 md:mb-6 max-w-md mx-auto">
                  {t.newsletter.subtitle}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                  <input
                    type="email"
                    placeholder={t.newsletter.placeholder}
                    className="flex-1 px-4 py-3 min-h-[48px] rounded-md bg-white/10 border border-white/20 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                    data-testid="input-newsletter-email"
                  />
                  <Button 
                    variant="secondary" 
                    className="bg-white text-primary hover:bg-white/90 min-h-[48px]"
                    data-testid="button-subscribe"
                  >
                    {t.newsletter.subscribe}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
