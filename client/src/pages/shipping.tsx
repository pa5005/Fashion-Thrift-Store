import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/language-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Truck, MapPin, DollarSign, Clock, Package, Home, AlertCircle } from "lucide-react";

export default function ShippingPolicy() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useDocumentTitle(
    isArabic ? "سياسة الشحن والتوصيل | بالة ستور" : "Shipping Policy | Bale Store",
    isArabic
      ? "تعرف على سياسة الشحن والتوصيل وأوقات التسليم في بالة ستور"
      : "Learn about Bale Store's shipping policy and delivery times"
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl" data-testid="page-shipping">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Truck className="w-6 h-6 text-primary" />
            {isArabic ? "سياسة الشحن والتوصيل" : "Shipping Policy"}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            {isArabic ? "آخر تحديث: يناير 2026" : "Last updated: January 2026"}
          </p>
        </CardHeader>
        <CardContent className="space-y-8">
          <section data-testid="section-delivery-areas">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "مناطق التوصيل" : "Delivery Areas"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "نوصل إلى جميع أنحاء المملكة الأردنية الهاشمية. سواء كنت في عمان أو في أي محافظة أخرى، نحن نوصل إليك."
                : "We deliver to all areas across the Hashemite Kingdom of Jordan. Whether you're in Amman or any other governorate, we deliver to you."}
            </p>
          </section>

          <section data-testid="section-shipping-costs">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "تكاليف الشحن" : "Shipping Costs"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>
                  {isArabic
                    ? "رسوم التوصيل: 2 دينار أردني لجميع المناطق"
                    : "Delivery fee: 2 JOD for all areas"}
                </li>
                <li>
                  {isArabic
                    ? "توصيل مجاني للطلبات بقيمة 30 دينار أو أكثر"
                    : "Free shipping on orders of 30 JOD or more"}
                </li>
              </ul>
            </div>
          </section>

          <section data-testid="section-delivery-time">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "مدة التوصيل" : "Delivery Timeframe"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "أوقات التوصيل المتوقعة:"
                  : "Expected delivery times:"}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>{isArabic ? "عمان: 1-2 أيام عمل" : "Amman: 1-2 business days"}</li>
                <li>{isArabic ? "باقي المحافظات: 3-5 أيام عمل" : "Other governorates: 3-5 business days"}</li>
              </ul>
              <p className="text-sm mt-2">
                {isArabic
                  ? "ملاحظة: قد تتأخر الطلبات خلال العطل الرسمية أو فترات الذروة."
                  : "Note: Orders may be delayed during holidays or peak periods."}
              </p>
            </div>
          </section>

          <section data-testid="section-order-tracking">
            <div className="flex items-center gap-2 mb-3">
              <Package className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "تتبع الطلب" : "Order Tracking"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "بعد شحن طلبك، ستتلقى رسالة تحتوي على معلومات التتبع. يمكنك استخدام هذه المعلومات لمتابعة حالة طلبك. كما سنتواصل معك هاتفياً قبل التوصيل."
                : "After your order is shipped, you will receive a message with tracking information. You can use this information to follow your order status. We will also contact you by phone before delivery."}
            </p>
          </section>

          <section data-testid="section-delivery-attempts">
            <div className="flex items-center gap-2 mb-3">
              <Home className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "محاولات التوصيل" : "Delivery Attempts"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "سنحاول التوصيل مرتين. إذا لم نتمكن من الوصول إليك، سنتواصل معك لتحديد موعد بديل. إذا فشلت جميع المحاولات، سيتم إرجاع الطلب وقد يتم تطبيق رسوم إضافية لإعادة الشحن."
                : "We will attempt delivery twice. If we cannot reach you, we will contact you to schedule an alternative time. If all attempts fail, the order will be returned and additional re-shipping fees may apply."}
            </p>
          </section>

          <section data-testid="section-address-accuracy">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "دقة العنوان" : "Address Accuracy"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "يرجى التأكد من دقة عنوان التوصيل ورقم الهاتف عند إتمام الطلب. لا نتحمل المسؤولية عن التأخير أو فشل التوصيل بسبب معلومات غير صحيحة. في حالة الحاجة لتغيير العنوان، يرجى التواصل معنا فوراً."
                : "Please ensure the accuracy of your delivery address and phone number when completing your order. We are not responsible for delays or delivery failures due to incorrect information. If you need to change your address, please contact us immediately."}
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
