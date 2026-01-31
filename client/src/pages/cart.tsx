import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Trash2, ArrowLeft, ArrowRight } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import { useCart } from "@/contexts/cart-context";
import { useCurrency } from "@/contexts/CurrencyContext";

export default function CartPage() {
  const { t, language, isRTL } = useLanguage();
  const { items, removeFromCart, clearCart, totalPrice } = useCart();
  const { formatProductPrice, getConvertedPrice } = useCurrency();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  useDocumentTitle(
    language === "ar" ? "سلة التسوق - أسد ستور" : "Shopping Cart - ASAD STORE",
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
    <div className="min-h-screen py-6 md:py-8">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-6 md:mb-8 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">{language === "ar" ? "سلة التسوق" : "Shopping Cart"}</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              {items.length} {language === "ar" ? "منتج" : "item(s)"}
            </p>
          </div>
          <Button variant="outline" onClick={clearCart} className="gap-2 text-destructive hover:text-destructive min-h-[44px]">
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">{language === "ar" ? "تفريغ السلة" : "Clear Cart"}</span>
            <span className="sm:hidden">{language === "ar" ? "تفريغ" : "Clear"}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3 sm:space-y-4">
            {items.map(({ product, quantity }) => {
              const isFree = product.category === "free" || product.price === 0;
              return (
                <Card key={product.id} className="border-card-border">
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex gap-3 sm:gap-4">
                      <Link href={`/product/${product.id}`}>
                        <img
                          src={product.imageUrl}
                          alt={language === "ar" ? product.nameAr : product.name}
                          className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/product/${product.id}`}>
                          <h3 className="font-semibold text-sm sm:text-base hover:text-primary transition-colors cursor-pointer line-clamp-2">
                            {language === "ar" ? product.nameAr : product.name}
                          </h3>
                        </Link>
                        {product.brand && (
                          <p className="text-xs sm:text-sm text-primary">{product.brand}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">{product.size}</Badge>
                          <div
                            className="w-4 h-4 rounded-full border-2 border-border flex-shrink-0"
                            style={{ backgroundColor: product.color }}
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          {isFree ? (
                            <span className="text-green-600 font-bold text-sm sm:text-base">{t.common.free}</span>
                          ) : (
                            <span className="font-bold text-sm sm:text-base">{formatProductPrice(product.price)}</span>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive min-h-[40px] min-w-[40px] sm:hidden"
                            onClick={() => removeFromCart(product.id)}
                            data-testid={`button-remove-mobile-${product.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive hidden sm:flex min-h-[44px] min-w-[44px]"
                        onClick={() => removeFromCart(product.id)}
                        data-testid={`button-remove-${product.id}`}
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-24">
            <Card className="border-card-border">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-lg sm:text-xl">{language === "ar" ? "ملخص الطلب" : "Order Summary"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between text-sm sm:text-base">
                  <span className="text-muted-foreground">{language === "ar" ? "المجموع الفرعي" : "Subtotal"}</span>
                  <span className="font-medium">{formatProductPrice(totalPrice)}</span>
                </div>
                <div className="flex items-center justify-between text-sm sm:text-base">
                  <span className="text-muted-foreground">{language === "ar" ? "الشحن" : "Shipping"}</span>
                  <span className="font-medium">{formatProductPrice(2)}</span>
                </div>
                <div className="border-t pt-3 sm:pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{language === "ar" ? "المجموع" : "Total"}</span>
                    <span className="text-lg sm:text-xl font-bold text-primary">{formatProductPrice(totalPrice + 2)}</span>
                  </div>
                </div>
                <Link href="/checkout">
                  <Button className="w-full min-h-[48px]" size="lg" data-testid="button-checkout">
                    {language === "ar" ? "إتمام الطلب" : "Proceed to Checkout"}
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="w-full gap-2 min-h-[44px]">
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
