import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Trash2, Plus, Minus, ArrowLeft, ArrowRight } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import { useCart } from "@/contexts/cart-context";

export default function CartPage() {
  const { t, language, isRTL } = useLanguage();
  const { items, removeFromCart, updateQuantity, clearCart, totalPrice } = useCart();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  useDocumentTitle(
    language === "ar" ? "سلة التسوق - بالة ستور" : "Shopping Cart - Bale Store",
    language === "ar" ? "سلة التسوق الخاصة بك" : "Your shopping cart"
  );

  if (items.length === 0) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Card className="border-card-border max-w-lg mx-auto">
            <CardContent className="p-12 text-center">
              <ShoppingCart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">
                {language === "ar" ? "سلة التسوق فارغة" : "Your cart is empty"}
              </h2>
              <p className="text-muted-foreground mb-6">
                {language === "ar" ? "أضف منتجات للسلة لتبدأ التسوق" : "Add products to your cart to start shopping"}
              </p>
              <Link href="/">
                <Button className="gap-2">
                  {language === "ar" ? "تصفح المنتجات" : "Browse Products"}
                  <Arrow className="w-4 h-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold">{language === "ar" ? "سلة التسوق" : "Shopping Cart"}</h1>
            <p className="text-muted-foreground">
              {items.length} {language === "ar" ? "منتج" : "item(s)"}
            </p>
          </div>
          <Button variant="outline" onClick={clearCart} className="gap-2 text-destructive hover:text-destructive">
            <Trash2 className="w-4 h-4" />
            {language === "ar" ? "تفريغ السلة" : "Clear Cart"}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {items.map(({ product, quantity }) => {
              const isFree = product.category === "free" || product.price === 0;
              return (
                <Card key={product.id} className="border-card-border">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <Link href={`/product/${product.id}`}>
                        <img
                          src={product.imageUrl}
                          alt={language === "ar" ? product.nameAr : product.name}
                          className="w-24 h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                        />
                      </Link>
                      <div className="flex-1">
                        <Link href={`/product/${product.id}`}>
                          <h3 className="font-semibold hover:text-primary transition-colors cursor-pointer">
                            {language === "ar" ? product.nameAr : product.name}
                          </h3>
                        </Link>
                        {product.brand && (
                          <p className="text-sm text-primary">{product.brand}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">{product.size}</Badge>
                          <div
                            className="w-4 h-4 rounded-full border-2 border-border"
                            style={{ backgroundColor: product.color }}
                          />
                        </div>
                        <div className="mt-2">
                          {isFree ? (
                            <span className="text-green-600 font-bold">{t.common.free}</span>
                          ) : (
                            <span className="font-bold">{product.price} {t.common.currency}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => removeFromCart(product.id)}
                          data-testid={`button-remove-${product.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            data-testid={`button-decrease-${product.id}`}
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="w-8 text-center font-medium">{quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            data-testid={`button-increase-${product.id}`}
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div>
            <Card className="border-card-border sticky top-24">
              <CardHeader>
                <CardTitle>{language === "ar" ? "ملخص الطلب" : "Order Summary"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">{language === "ar" ? "المجموع الفرعي" : "Subtotal"}</span>
                  <span className="font-medium">{totalPrice} {t.common.currency}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">{language === "ar" ? "الشحن" : "Shipping"}</span>
                  <span className="font-medium">2 {t.common.currency}</span>
                </div>
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{language === "ar" ? "المجموع" : "Total"}</span>
                    <span className="text-xl font-bold text-primary">{totalPrice + 2} {t.common.currency}</span>
                  </div>
                </div>
                <Link href="/checkout">
                  <Button className="w-full" size="lg" data-testid="button-checkout">
                    {language === "ar" ? "إتمام الطلب" : "Proceed to Checkout"}
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="w-full gap-2">
                    {language === "ar" ? "متابعة التسوق" : "Continue Shopping"}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
