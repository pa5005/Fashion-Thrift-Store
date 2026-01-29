import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, ShoppingCart, Heart, Share2, Check, MessageCircle } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import type { Product } from "@shared/schema";

const conditionLabels = {
  excellent: "ممتازة",
  good: "جيدة",
  fair: "مقبولة",
};

const conditionColors = {
  excellent: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  good: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
  fair: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
};

const categoryLabels = {
  men: "رجالي",
  women: "نسائي",
  free: "مجاني",
};

const subCategoryLabels: Record<string, string> = {
  pants: "بناطيل",
  tshirts: "تيشيرتات",
  shirts: "قمصان",
  jackets: "جاكيتات",
  dresses: "فساتين",
  skirts: "تنانير",
  blouses: "بلوزات",
  accessories: "اكسسوارات",
};

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const product = products.find((p) => p.id === params.id);

  useDocumentTitle(
    product ? `${product.nameAr} - بالة ستور` : "تفاصيل المنتج - بالة ستور",
    product?.descriptionAr || "تفاصيل المنتج في متجر بالة ستور"
  );

  if (isLoading) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Skeleton className="h-8 w-32 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Skeleton className="aspect-[3/4] rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
            <svg
              className="w-12 h-12 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-4">المنتج غير موجود</h1>
          <p className="text-muted-foreground mb-6">
            عذراً، لم نتمكن من العثور على هذا المنتج
          </p>
          <Link href="/">
            <Button data-testid="button-go-home">
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isFree = product.category === "free";
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const categoryPath = `/${product.category}`;

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-primary transition-colors">الرئيسية</Link>
          <ArrowRight className="w-4 h-4" />
          <Link href={categoryPath} className="hover:text-primary transition-colors">
            {categoryLabels[product.category]}
          </Link>
          <ArrowRight className="w-4 h-4" />
          <span className="text-foreground">{product.nameAr}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="relative">
            <div className="aspect-[3/4] rounded-lg overflow-hidden bg-muted">
              <img
                src={product.imageUrl}
                alt={product.nameAr}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              {isFree && (
                <Badge className="bg-accent text-accent-foreground text-base px-4 py-1">
                  مجاني
                </Badge>
              )}
              {hasDiscount && !isFree && (
                <Badge className="bg-destructive text-destructive-foreground text-base px-4 py-1">
                  خصم
                </Badge>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="outline">{categoryLabels[product.category]}</Badge>
              <Badge variant="outline">{subCategoryLabels[product.subCategory]}</Badge>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-product-name">
              {product.nameAr}
            </h1>

            <p className="text-lg text-muted-foreground mb-6">
              {product.descriptionAr}
            </p>

            <div className="flex items-center gap-4 mb-6">
              {isFree ? (
                <span className="text-4xl font-bold text-accent">مجاناً</span>
              ) : (
                <>
                  <span className="text-4xl font-bold text-primary" data-testid="text-product-price">
                    {product.price} ₪
                  </span>
                  {hasDiscount && (
                    <span className="text-xl text-muted-foreground line-through">
                      {product.originalPrice} ₪
                    </span>
                  )}
                </>
              )}
            </div>

            <Card className="mb-6 border-card-border">
              <CardContent className="p-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">المقاس</p>
                  <Badge variant="secondary" className="text-base">
                    {product.size}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">اللون</p>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded-full border-2 border-border"
                      style={{ backgroundColor: product.color }}
                    />
                    <span>{product.colorAr}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">الحالة</p>
                  <Badge variant="outline" className={conditionColors[product.condition]}>
                    {conditionLabels[product.condition]}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">التوفر</p>
                  {product.inStock ? (
                    <Badge variant="outline" className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20">
                      <Check className="w-3 h-3 ml-1" />
                      متوفر
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20">
                      غير متوفر
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <Button 
                size="lg" 
                className="flex-1 gap-2"
                disabled={!product.inStock}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="w-5 h-5" />
                {isFree ? "احصل عليه مجاناً" : "أضف للسلة"}
              </Button>
              <Button size="lg" variant="outline" className="gap-2" data-testid="button-contact">
                <MessageCircle className="w-5 h-5" />
                تواصل معنا
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="gap-2" data-testid="button-favorite">
                <Heart className="w-4 h-4" />
                إضافة للمفضلة
              </Button>
              <Button variant="ghost" size="sm" className="gap-2" data-testid="button-share">
                <Share2 className="w-4 h-4" />
                مشاركة
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
