import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/language-context";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

const conditionColors = {
  excellent: "bg-green-500/10 text-green-600 dark:text-green-400",
  good: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  fair: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
};

export function ProductCard({ product }: ProductCardProps) {
  const { t, language } = useLanguage();
  const isFree = product.category === "free";
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  const productName = language === "ar" ? product.nameAr : product.name;
  const productDesc = language === "ar" ? product.descriptionAr : product.description;

  return (
    <Link href={`/product/${product.id}`}>
      <Card 
        className="group overflow-visible cursor-pointer transition-all duration-300 hover-elevate border-card-border"
        data-testid={`card-product-${product.id}`}
      >
        <div className="relative aspect-[3/4] overflow-hidden rounded-t-md">
          <img
            src={product.imageUrl}
            alt={productName}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute top-2 right-2 flex flex-col gap-1">
            {isFree && (
              <Badge className="bg-accent text-accent-foreground">
                {t.common.freeLabel}
              </Badge>
            )}
            {hasDiscount && !isFree && (
              <Badge className="bg-destructive text-destructive-foreground">
                {t.common.discount}
              </Badge>
            )}
          </div>
          <div className="absolute bottom-2 left-2">
            <Badge variant="secondary" className={conditionColors[product.condition]}>
              {t.condition[product.condition]}
            </Badge>
          </div>
        </div>
        <CardContent className="p-4">
          {product.brand && (
            <p className="text-xs font-medium text-primary mb-1">{product.brand}</p>
          )}
          <h3 className="font-semibold text-base mb-1 line-clamp-1 group-hover:text-primary transition-colors">
            {productName}
          </h3>
          <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
            {productDesc}
          </p>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              {isFree ? (
                <span className="text-lg font-bold text-accent">{t.common.free}</span>
              ) : (
                <>
                  <span className="text-lg font-bold text-primary">
                    {product.price} {t.common.currency}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-muted-foreground line-through">
                      {product.originalPrice} {t.common.currency}
                    </span>
                  )}
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {product.size}
              </Badge>
              <div
                className="w-4 h-4 rounded-full border-2 border-border"
                style={{ backgroundColor: product.color }}
                title={language === "ar" ? product.colorAr : product.color}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
