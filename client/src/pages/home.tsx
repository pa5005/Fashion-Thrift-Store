import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProductGrid } from "@/components/product-grid";
import { ArrowLeft, ArrowRight, Sparkles, Truck, RefreshCcw, ShieldCheck } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import type { Product } from "@shared/schema";

export default function Home() {
  const { t, language, isRTL } = useLanguage();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  useDocumentTitle(
    language === "ar" 
      ? "بالة ستور - ملابس بالة عصرية | الصفحة الرئيسية"
      : "Bale Store - Quality Used Clothing | Home",
    language === "ar"
      ? "متجر ملابس بالة - أفضل الملابس المستعملة بجودة عالية وأسعار مميزة"
      : "Bale Store - Best used clothing at excellent quality and competitive prices"
  );

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const featuredProducts = products.slice(0, 8);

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
      icon: Truck,
      title: t.features.delivery,
      description: t.features.deliveryDesc,
    },
    {
      icon: RefreshCcw,
      title: t.features.prices,
      description: t.features.pricesDesc,
    },
    {
      icon: ShieldCheck,
      title: t.features.quality,
      description: t.features.qualityDesc,
    },
  ];

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5 py-16 md:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              <span>{t.features.quality}</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              <span className="bg-gradient-to-l from-primary via-primary to-accent bg-clip-text text-transparent">
                {t.hero.title}
              </span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/men">
                <Button size="lg" className="w-full sm:w-auto gap-2" data-testid="button-shop-now">
                  {t.hero.shopNow}
                  <Arrow className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/free">
                <Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="button-free-section">
                  {t.hero.freeSection}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">{t.categories.title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Link key={category.id} href={category.href}>
                <Card 
                  className="group overflow-visible cursor-pointer hover-elevate border-card-border"
                  data-testid={`card-category-${category.id}`}
                >
                  <CardContent className="p-0">
                    <div className={`bg-gradient-to-br ${category.gradient} p-8 text-white rounded-t-md`}>
                      <h3 className="text-2xl font-bold mb-2">{category.title}</h3>
                      <p className="text-white/90">{category.description}</p>
                    </div>
                    <div className="p-4 flex items-center justify-between">
                      <span className="font-medium">{t.common.viewDetails}</span>
                      <Arrow className="w-5 h-5 text-primary transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <h2 className="text-2xl md:text-3xl font-bold">{t.featured.title}</h2>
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

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">{t.features.title}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="text-center border-card-border">
                <CardContent className="p-6">
                  <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                    <feature.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <Card className="bg-gradient-to-br from-primary to-accent text-white overflow-hidden">
            <CardContent className="p-8 md:p-12 text-center relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.1),_transparent)]" />
              <div className="relative">
                <h2 className="text-2xl md:text-4xl font-bold mb-4">
                  {t.newsletter.title}
                </h2>
                <p className="text-white/90 mb-6 max-w-md mx-auto">
                  {t.newsletter.subtitle}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                  <input
                    type="email"
                    placeholder={t.newsletter.placeholder}
                    className="flex-1 px-4 py-3 rounded-md bg-white/10 border border-white/20 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                    data-testid="input-newsletter-email"
                  />
                  <Button 
                    variant="secondary" 
                    className="bg-white text-primary hover:bg-white/90"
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
