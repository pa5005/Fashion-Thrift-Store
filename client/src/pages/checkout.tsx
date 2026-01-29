import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, ArrowLeft, ArrowRight } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import { useCart } from "@/contexts/cart-context";
import { useToast } from "@/hooks/use-toast";

export default function CheckoutPage() {
  const { t, language, isRTL } = useLanguage();
  const { items, totalPrice, clearCart } = useCart();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    address: "",
    notes: "",
  });

  useDocumentTitle(
    language === "ar" ? "إتمام الطلب - بالة ستور" : "Checkout - Bale Store",
    language === "ar" ? "أكمل طلبك" : "Complete your order"
  );

  if (items.length === 0 && !orderComplete) {
    navigate("/cart");
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.phone || !formData.city || !formData.address) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "يرجى ملء جميع الحقول المطلوبة" : "Please fill all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    setTimeout(() => {
      setIsSubmitting(false);
      setOrderComplete(true);
      clearCart();
      toast({
        title: language === "ar" ? "تم الطلب بنجاح!" : "Order placed successfully!",
        description: language === "ar" ? "سنتواصل معك قريباً" : "We will contact you soon",
      });
    }, 1500);
  };

  if (orderComplete) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Card className="border-card-border max-w-lg mx-auto">
            <CardContent className="p-12 text-center">
              <CheckCircle className="w-20 h-20 mx-auto text-green-500 mb-6" />
              <h2 className="text-2xl font-bold mb-2">
                {language === "ar" ? "تم الطلب بنجاح!" : "Order Placed Successfully!"}
              </h2>
              <p className="text-muted-foreground mb-6">
                {language === "ar" 
                  ? "شكراً لك! سنتواصل معك قريباً لتأكيد الطلب والتوصيل." 
                  : "Thank you! We will contact you soon to confirm your order and delivery."}
              </p>
              <Link href="/">
                <Button className="gap-2">
                  {language === "ar" ? "العودة للرئيسية" : "Back to Home"}
                  <Arrow className="w-4 h-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const shippingCost = 2;
  const total = totalPrice + shippingCost;

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">{language === "ar" ? "إتمام الطلب" : "Checkout"}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="border-card-border">
              <CardHeader>
                <CardTitle>{language === "ar" ? "معلومات التوصيل" : "Delivery Information"}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">{language === "ar" ? "الاسم الكامل *" : "Full Name *"}</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder={language === "ar" ? "أدخل اسمك" : "Enter your name"}
                        data-testid="input-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">{language === "ar" ? "البريد الإلكتروني *" : "Email *"}</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder={language === "ar" ? "example@email.com" : "example@email.com"}
                        data-testid="input-email"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">{language === "ar" ? "رقم الهاتف *" : "Phone Number *"}</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder={language === "ar" ? "07XXXXXXXX" : "07XXXXXXXX"}
                      data-testid="input-phone"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city">{language === "ar" ? "المدينة *" : "City *"}</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder={language === "ar" ? "مثال: عمان" : "e.g., Amman"}
                      data-testid="input-city"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">{language === "ar" ? "العنوان التفصيلي *" : "Detailed Address *"}</Label>
                    <Textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder={language === "ar" ? "الحي، الشارع، رقم البناية..." : "District, street, building number..."}
                      data-testid="input-address"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">{language === "ar" ? "ملاحظات إضافية" : "Additional Notes"}</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder={language === "ar" ? "أي ملاحظات للتوصيل..." : "Any delivery notes..."}
                      data-testid="input-notes"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg" 
                    disabled={isSubmitting}
                    data-testid="button-submit-order"
                  >
                    {isSubmitting 
                      ? (language === "ar" ? "جاري الإرسال..." : "Submitting...") 
                      : (language === "ar" ? "تأكيد الطلب" : "Confirm Order")}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="border-card-border sticky top-24">
              <CardHeader>
                <CardTitle>{language === "ar" ? "ملخص الطلب" : "Order Summary"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {items.map(({ product }) => (
                    <div key={product.id} className="flex items-center justify-between text-sm">
                      <span className="truncate flex-1">
                        {language === "ar" ? product.nameAr : product.name}
                      </span>
                      <span className="font-medium ms-2">
                        {product.price} {t.common.currency}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">{language === "ar" ? "المجموع الفرعي" : "Subtotal"}</span>
                    <span className="font-medium">{totalPrice} {t.common.currency}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">{language === "ar" ? "الشحن" : "Shipping"}</span>
                    <span className="font-medium">{shippingCost} {t.common.currency}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="font-semibold">{language === "ar" ? "المجموع" : "Total"}</span>
                    <span className="text-xl font-bold text-primary">{total} {t.common.currency}</span>
                  </div>
                </div>
                <Link href="/cart">
                  <Button variant="outline" className="w-full gap-2">
                    {language === "ar" ? "تعديل السلة" : "Edit Cart"}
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
