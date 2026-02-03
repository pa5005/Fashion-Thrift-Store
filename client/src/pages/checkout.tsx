import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, ArrowLeft, ArrowRight, Mail, Wallet } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import { useCart } from "@/contexts/cart-context";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { trackInitiateCheckout, trackPurchase } from "@/lib/facebook-pixel";

export default function CheckoutPage() {
  const { t, language, isRTL } = useLanguage();
  const { items, totalPrice, clearCart } = useCart();
  const { formatProductPrice, getConvertedPrice } = useCurrency();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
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
    language === "ar" ? "إتمام الطلب - أسد ستور" : "Checkout - ASAD STORE",
    language === "ar" ? "أكمل طلبك" : "Complete your order"
  );

  // Track Facebook Pixel InitiateCheckout event
  useEffect(() => {
    if (items.length > 0) {
      trackInitiateCheckout(
        items.map(({ product, quantity }) => ({
          id: product.id,
          name: product.name,
          price: product.price,
          quantity,
        })),
        totalPrice
      );
    }
  }, []);

  if (items.length === 0 && !orderComplete && !showVerification) {
    navigate("/cart");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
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
    
    try {
      const orderData = {
        ...formData,
        items: items.map(({ product }) => ({
          id: product.id,
          name: product.name,
          nameAr: product.nameAr,
          price: product.price,
          image: product.images?.[0] || product.imageUrl,
        })),
        total: totalPrice + 2,
        shippingCost: 2,
      };

      await apiRequest("POST", "/api/orders/send-code", {
        email: formData.email,
        orderData,
      });

      setShowVerification(true);
      toast({
        title: language === "ar" ? "تم إرسال رمز التأكيد" : "Verification code sent",
        description: language === "ar" ? "تحقق من بريدك الإلكتروني" : "Check your email",
      });
    } catch (error) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "فشل إرسال رمز التأكيد" : "Failed to send verification code",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "يرجى إدخال رمز التأكيد المكون من 6 أرقام" : "Please enter the 6-digit verification code",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);

    try {
      await apiRequest("POST", "/api/orders/verify-code", {
        email: formData.email,
        code: verificationCode,
      });

      // If there's a verified free code, mark it as used
      const storedFreeCode = localStorage.getItem("verifiedFreeCode");
      if (storedFreeCode) {
        try {
          await apiRequest("POST", "/api/use-free-code", { code: storedFreeCode });
          localStorage.removeItem("verifiedFreeCode");
        } catch (e) {
          console.error("Failed to mark free code as used", e);
        }
      }

      // Track Facebook Pixel Purchase event
      trackPurchase(
        `order-${Date.now()}`,
        items.map(({ product, quantity }) => ({
          id: product.id,
          quantity,
        })),
        totalPrice
      );

      setOrderComplete(true);
      clearCart();
      toast({
        title: language === "ar" ? "تم الطلب بنجاح!" : "Order placed successfully!",
        description: language === "ar" ? "سنتواصل معك قريباً" : "We will contact you soon",
      });
    } catch (error: any) {
      const message = error?.message || "Invalid code";
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" 
          ? (message.includes("expired") ? "انتهت صلاحية الرمز" : "رمز التأكيد غير صحيح")
          : message,
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    setIsSubmitting(true);
    try {
      const orderData = {
        ...formData,
        items: items.map(({ product }) => ({
          id: product.id,
          name: product.name,
          nameAr: product.nameAr,
          price: product.price,
          image: product.images?.[0] || product.imageUrl,
        })),
        total: totalPrice + 2,
        shippingCost: 2,
      };

      await apiRequest("POST", "/api/orders/send-code", {
        email: formData.email,
        orderData,
      });

      toast({
        title: language === "ar" ? "تم إعادة إرسال الرمز" : "Code resent",
        description: language === "ar" ? "تحقق من بريدك الإلكتروني" : "Check your email",
      });
    } catch (error) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "فشل إرسال الرمز" : "Failed to send code",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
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

  if (showVerification) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Card className="border-card-border max-w-lg mx-auto">
            <CardHeader className="text-center">
              <Mail className="w-16 h-16 mx-auto text-primary mb-4" />
              <CardTitle>{language === "ar" ? "تأكيد البريد الإلكتروني" : "Email Verification"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-center text-muted-foreground">
                {language === "ar" 
                  ? `تم إرسال رمز التأكيد إلى ${formData.email}`
                  : `A verification code has been sent to ${formData.email}`}
              </p>
              
              <div className="space-y-2">
                <Label htmlFor="code">{language === "ar" ? "رمز التأكيد" : "Verification Code"}</Label>
                <Input
                  id="code"
                  type="text"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="text-center text-2xl tracking-widest"
                  data-testid="input-verification-code"
                />
              </div>

              <Button 
                className="w-full" 
                size="lg" 
                onClick={handleVerifyCode}
                disabled={isVerifying}
                data-testid="button-verify-code"
              >
                {isVerifying 
                  ? (language === "ar" ? "جاري التحقق..." : "Verifying...") 
                  : (language === "ar" ? "تأكيد الطلب" : "Confirm Order")}
              </Button>

              <div className="flex items-center justify-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {language === "ar" ? "لم تستلم الرمز؟" : "Didn't receive the code?"}
                </span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleResendCode}
                  disabled={isSubmitting}
                  data-testid="button-resend-code"
                >
                  {language === "ar" ? "إعادة إرسال" : "Resend"}
                </Button>
              </div>

              <Button 
                variant="outline" 
                className="w-full" 
                onClick={() => setShowVerification(false)}
                data-testid="button-back-to-form"
              >
                {language === "ar" ? "تعديل البيانات" : "Edit Information"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const shippingCost = 2;
  const total = totalPrice + shippingCost;

  return (
    <div className="min-h-screen py-6 md:py-8">
      <div className="container mx-auto px-4 sm:px-6">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 md:mb-8">{language === "ar" ? "إتمام الطلب" : "Checkout"}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 order-2 lg:order-1">
            <Card className="border-card-border">
              <CardHeader className="pb-4 sm:pb-6">
                <CardTitle className="text-lg sm:text-xl">{language === "ar" ? "معلومات التوصيل" : "Delivery Information"}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:gap-5">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-sm sm:text-base">{language === "ar" ? "الاسم الكامل *" : "Full Name *"}</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder={language === "ar" ? "أدخل اسمك" : "Enter your name"}
                        className="h-12 text-base"
                        data-testid="input-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm sm:text-base">{language === "ar" ? "البريد الإلكتروني *" : "Email *"}</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder={language === "ar" ? "example@email.com" : "example@email.com"}
                        className="h-12 text-base"
                        data-testid="input-email"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-sm sm:text-base">{language === "ar" ? "رقم الهاتف *" : "Phone Number *"}</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder={language === "ar" ? "07XXXXXXXX" : "07XXXXXXXX"}
                      className="h-12 text-base"
                      data-testid="input-phone"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-sm sm:text-base">{language === "ar" ? "المدينة *" : "City *"}</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder={language === "ar" ? "مثال: عمان" : "e.g., Amman"}
                      className="h-12 text-base"
                      data-testid="input-city"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address" className="text-sm sm:text-base">{language === "ar" ? "العنوان التفصيلي *" : "Detailed Address *"}</Label>
                    <Textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder={language === "ar" ? "الحي، الشارع، رقم البناية..." : "District, street, building number..."}
                      className="min-h-[100px] text-base"
                      data-testid="input-address"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes" className="text-sm sm:text-base">{language === "ar" ? "ملاحظات إضافية" : "Additional Notes"}</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder={language === "ar" ? "أي ملاحظات للتوصيل..." : "Any delivery notes..."}
                      className="min-h-[80px] text-base"
                      data-testid="input-notes"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full min-h-[52px] text-base" 
                    size="lg" 
                    disabled={isSubmitting}
                    data-testid="button-submit-order"
                  >
                    {isSubmitting 
                      ? (language === "ar" ? "جاري الإرسال..." : "Sending...") 
                      : (language === "ar" ? "إرسال رمز التأكيد" : "Send Verification Code")}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="order-1 lg:order-2 lg:sticky lg:top-24 lg:self-start">
            <Card className="border-card-border">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-lg sm:text-xl">{language === "ar" ? "ملخص الطلب" : "Order Summary"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                <div className="space-y-2 max-h-32 sm:max-h-48 overflow-y-auto">
                  {items.map(({ product }) => (
                    <div key={product.id} className="flex items-center justify-between text-sm py-1">
                      <span className="truncate flex-1">
                        {language === "ar" ? product.nameAr : product.name}
                      </span>
                      <span className="font-medium ms-2 flex-shrink-0">
                        {formatProductPrice(product.price)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-3 sm:pt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm sm:text-base">
                    <span className="text-muted-foreground">{language === "ar" ? "المجموع الفرعي" : "Subtotal"}</span>
                    <span className="font-medium">{formatProductPrice(totalPrice)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm sm:text-base">
                    <span className="text-muted-foreground">{language === "ar" ? "الشحن" : "Shipping"}</span>
                    <span className="font-medium">{formatProductPrice(shippingCost)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="font-semibold">{language === "ar" ? "المجموع" : "Total"}</span>
                    <span className="text-lg sm:text-xl font-bold text-primary">{formatProductPrice(total)}</span>
                  </div>
                </div>
                <Link href="/cart">
                  <Button variant="outline" className="w-full gap-2 min-h-[44px]">
                    {language === "ar" ? "تعديل السلة" : "Edit Cart"}
                  </Button>
                </Link>

                <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-lg p-4 mt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                      <Wallet className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-green-700 dark:text-green-300">
                        {language === "ar" ? "الدفع عند الاستلام" : "Cash on Delivery"}
                      </p>
                      <p className="text-sm text-green-600/80 dark:text-green-400/80">
                        {language === "ar" 
                          ? "ادفع كاش عند استلام طلبك - لا حاجة لبطاقة بنكية" 
                          : "Pay cash when you receive your order - no credit card needed"}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
