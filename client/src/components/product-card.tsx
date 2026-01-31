import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/language-context";
import { useCurrency } from "@/contexts/CurrencyContext";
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
  const { formatProductPrice } = useCurrency();
  const isFree = product.category === "free";
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  const productName = language === "ar" ? product.nameAr : product.name;
  const productDesc = language === "ar" ? product.descriptionAr : product.description;

  return (
    <Link href={`/product/${product.id}`}>
      <Card 
        className="group overflow-visible cursor-pointer transition-all duration-300 hover-elevate active:scale-[0.98] border-card-border"
        data-testid={`card-product-${product.id}`}
      >
        <div className="relative aspect-[3/4] overflow-hidden rounded-t-md">
          <img
            src={product.imageUrl}
            alt={productName}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute top-2 right-2 flex flex-col gap-1 sm:top-3 sm:right-3">
            {isFree && (
              <Badge className="bg-accent text-accent-foreground text-[10px] sm:text-xs px-1.5 py-0.5 sm:px-2 sm:py-0.5">
                {t.common.freeLabel}
              </Badge>
            )}
            {hasDiscount && !isFree && (
              <Badge className="bg-destructive text-destructive-foreground text-[10px] sm:text-xs px-1.5 py-0.5 sm:px-2 sm:py-0.5">
                {t.common.discount}
              </Badge>
            )}
          </div>
          <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3">
            <Badge variant="secondary" className={`${conditionColors[product.condition]} text-[10px] sm:text-xs px-1.5 py-0.5 sm:px-2 sm:py-0.5`}>
              {t.condition[product.condition]}
            </Badge>
          </div>
        </div>
        <CardContent className="p-3 sm:p-4">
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
                    {formatProductPrice(product.price)}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatProductPrice(product.originalPrice!)}
                    </span>
                  )}
                </>
              )}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Badge variant="outline" className="text-[10px] sm:text-xs min-h-[28px] sm:min-h-[24px] flex items-center">
                {product.size}
              </Badge>
              <div
                className="w-5 h-5 sm:w-4 sm:h-4 rounded-full border-2 border-border"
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
