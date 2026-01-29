import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

const conditionLabels = {
  excellent: "ممتازة",
  good: "جيدة",
  fair: "مقبولة",
};

const conditionColors = {
  excellent: "bg-green-500/10 text-green-600 dark:text-green-400",
  good: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  fair: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
};

export function ProductCard({ product }: ProductCardProps) {
  const isFree = product.category === "free";
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  return (
    <Link href={`/product/${product.id}`}>
      <Card 
        className="group overflow-visible cursor-pointer transition-all duration-300 hover-elevate border-card-border"
        data-testid={`card-product-${product.id}`}
      >
        <div className="relative aspect-[3/4] overflow-hidden rounded-t-md">
          <img
            src={product.imageUrl}
            alt={product.nameAr}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute top-2 right-2 flex flex-col gap-1">
            {isFree && (
              <Badge className="bg-accent text-accent-foreground">
                مجاني
              </Badge>
            )}
            {hasDiscount && !isFree && (
              <Badge className="bg-destructive text-destructive-foreground">
                خصم
              </Badge>
            )}
          </div>
          <div className="absolute bottom-2 left-2">
            <Badge variant="secondary" className={conditionColors[product.condition]}>
              {conditionLabels[product.condition]}
            </Badge>
          </div>
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-base mb-1 line-clamp-1 group-hover:text-primary transition-colors">
            {product.nameAr}
          </h3>
          <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
            {product.descriptionAr}
          </p>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              {isFree ? (
                <span className="text-lg font-bold text-accent">مجاناً</span>
              ) : (
                <>
                  <span className="text-lg font-bold text-primary">
                    {product.price} ₪
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-muted-foreground line-through">
                      {product.originalPrice} ₪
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
                title={product.colorAr}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
