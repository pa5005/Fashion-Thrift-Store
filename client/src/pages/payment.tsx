import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/language-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { CreditCard, Wallet, DollarSign, Shield, FileText, CheckCircle } from "lucide-react";

export default function PaymentPolicy() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useDocumentTitle(
    isArabic ? "سياسة الدفع | بالة ستور" : "Payment Policy | Bale Store",
    isArabic
      ? "تعرف على طرق الدفع المتاحة وسياسة الدفع في بالة ستور"
      : "Learn about available payment methods and payment policy at Bale Store"
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl" data-testid="page-payment">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <CreditCard className="w-6 h-6 text-primary" />
            {isArabic ? "سياسة الدفع" : "Payment Policy"}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            {isArabic ? "آخر تحديث: يناير 2026" : "Last updated: January 2026"}
          </p>
        </CardHeader>
        <CardContent className="space-y-8">
          <section data-testid="section-payment-methods">
            <div className="flex items-center gap-2 mb-3">
              <Wallet className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "طرق الدفع المتاحة" : "Accepted Payment Methods"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "نقبل طرق الدفع التالية:"
                  : "We accept the following payment methods:"}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>
                  <span className="font-medium">{isArabic ? "الدفع عند الاستلام (كاش)" : "Cash on Delivery (COD)"}</span>
                  <span className="text-sm block ps-6">
                    {isArabic
                      ? "ادفع نقداً عند استلام طلبك"
                      : "Pay in cash when you receive your order"}
                  </span>
                </li>
                <li>
                  <span className="font-medium">{isArabic ? "التحويل البنكي" : "Bank Transfer"}</span>
                  <span className="text-sm block ps-6">
                    {isArabic
                      ? "حول المبلغ إلى حسابنا البنكي قبل الشحن"
                      : "Transfer the amount to our bank account before shipping"}
                  </span>
                </li>
              </ul>
            </div>
          </section>

          <section data-testid="section-currency">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "العملة" : "Currency"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "جميع الأسعار معروضة بالدينار الأردني (JOD). هذه هي العملة الوحيدة المقبولة للمعاملات على موقعنا."
                : "All prices are displayed in Jordanian Dinar (JOD). This is the only currency accepted for transactions on our website."}
            </p>
          </section>

          <section data-testid="section-payment-security">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "أمان الدفع" : "Payment Security"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "نحرص على أمان معاملاتك. في حالة الدفع عند الاستلام، لا نحتاج إلى أي معلومات مالية حساسة. في حالة التحويل البنكي، نوفر تفاصيل حسابنا البنكي الرسمي فقط ولا نطلب أبداً معلومات حسابك البنكي."
                : "We prioritize the security of your transactions. For cash on delivery, we don't require any sensitive financial information. For bank transfers, we only provide our official bank account details and never ask for your bank account information."}
            </p>
          </section>

          <section data-testid="section-invoice">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "الفاتورة والإيصال" : "Invoice & Receipt"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "ستتلقى إيصالاً إلكترونياً عبر البريد الإلكتروني بعد تأكيد طلبك. كما سيتم تسليمك فاتورة مطبوعة مع طلبك عند التوصيل. يرجى الاحتفاظ بالفاتورة كإثبات للشراء في حالة الإرجاع أو الاستبدال."
                : "You will receive an electronic receipt via email after your order is confirmed. A printed invoice will also be delivered with your order. Please keep the invoice as proof of purchase for returns or exchanges."}
            </p>
          </section>

          <section data-testid="section-payment-confirmation">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "تأكيد الدفع" : "Payment Confirmation"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "طريقة تأكيد الدفع تعتمد على طريقة الدفع المختارة:"
                  : "Payment confirmation depends on the selected payment method:"}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>
                  <span className="font-medium">{isArabic ? "الدفع عند الاستلام:" : "Cash on Delivery:"}</span>
                  {isArabic
                    ? " يتم تأكيد الطلب فوراً ويبدأ التجهيز"
                    : " Order is confirmed immediately and processing begins"}
                </li>
                <li>
                  <span className="font-medium">{isArabic ? "التحويل البنكي:" : "Bank Transfer:"}</span>
                  {isArabic
                    ? " يتم تأكيد الطلب بعد التحقق من استلام التحويل (خلال 1-2 يوم عمل)"
                    : " Order is confirmed after verifying the transfer receipt (within 1-2 business days)"}
                </li>
              </ul>
            </div>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
