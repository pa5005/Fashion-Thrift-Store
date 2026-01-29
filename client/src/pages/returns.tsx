import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/language-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { RefreshCcw, Clock, CheckCircle, XCircle, ArrowLeftRight, CreditCard, Truck } from "lucide-react";

export default function ReturnsPolicy() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useDocumentTitle(
    isArabic ? "سياسة الإرجاع والاستبدال | بالة ستور" : "Returns & Exchanges Policy | Bale Store",
    isArabic
      ? "تعرف على سياسة الإرجاع والاستبدال في بالة ستور"
      : "Learn about Bale Store's returns and exchanges policy"
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl" data-testid="page-returns">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <RefreshCcw className="w-6 h-6 text-primary" />
            {isArabic ? "سياسة الإرجاع والاستبدال" : "Returns & Exchanges Policy"}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            {isArabic ? "آخر تحديث: يناير 2026" : "Last updated: January 2026"}
          </p>
        </CardHeader>
        <CardContent className="space-y-8">
          <section data-testid="section-return-window">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "مدة الإرجاع" : "Return Window"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "يمكنك إرجاع المنتجات خلال 7 أيام من تاريخ استلام الطلب. يجب أن يتم طلب الإرجاع خلال هذه الفترة للموافقة عليه."
                : "You can return products within 7 days from the delivery date. Return requests must be made within this period to be approved."}
            </p>
          </section>

          <section data-testid="section-return-conditions">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "شروط الإرجاع" : "Return Conditions"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "لقبول الإرجاع، يجب أن تستوفي المنتجات الشروط التالية:"
                  : "For a return to be accepted, products must meet the following conditions:"}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>{isArabic ? "المنتج غير ملبوس أو مستخدم" : "Product is unworn and unused"}</li>
                <li>{isArabic ? "جميع العلامات والبطاقات مرفقة" : "All tags and labels are attached"}</li>
                <li>{isArabic ? "المنتج في التغليف الأصلي" : "Product is in original packaging"}</li>
                <li>{isArabic ? "المنتج في نفس الحالة التي استلمته بها" : "Product is in the same condition as received"}</li>
              </ul>
            </div>
          </section>

          <section data-testid="section-non-returnable">
            <div className="flex items-center gap-2 mb-3">
              <XCircle className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "المنتجات غير القابلة للإرجاع" : "Non-Returnable Items"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "لا يمكن إرجاع المنتجات التالية لأسباب صحية:"
                  : "The following items cannot be returned for hygiene reasons:"}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>{isArabic ? "الملابس الداخلية" : "Underwear"}</li>
                <li>{isArabic ? "ملابس السباحة" : "Swimwear"}</li>
                <li>{isArabic ? "الجوارب" : "Socks"}</li>
                <li>{isArabic ? "المنتجات المجانية" : "Free items"}</li>
                <li>{isArabic ? "المنتجات التي عليها خصومات خاصة" : "Items with special discounts"}</li>
              </ul>
            </div>
          </section>

          <section data-testid="section-exchange-process">
            <div className="flex items-center gap-2 mb-3">
              <ArrowLeftRight className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "عملية الاستبدال" : "Exchange Process"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "لطلب استبدال منتج:"
                  : "To request a product exchange:"}
              </p>
              <ol className="list-decimal list-inside space-y-1 ps-4">
                <li>{isArabic ? "تواصل معنا خلال 7 أيام من استلام الطلب" : "Contact us within 7 days of receiving your order"}</li>
                <li>{isArabic ? "اذكر رقم الطلب والمنتج المراد استبداله" : "Provide your order number and the item to be exchanged"}</li>
                <li>{isArabic ? "حدد المنتج البديل المطلوب" : "Specify the replacement item you want"}</li>
                <li>{isArabic ? "انتظر تأكيد توفر المنتج البديل" : "Wait for confirmation of replacement availability"}</li>
                <li>{isArabic ? "أرسل المنتج الأصلي وسنرسل لك البديل" : "Send the original item and we'll send the replacement"}</li>
              </ol>
            </div>
          </section>

          <section data-testid="section-refund">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "معالجة الاسترداد" : "Refund Processing"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "بعد استلام المنتج المرتجع والتحقق من حالته، سيتم معالجة الاسترداد خلال 5-7 أيام عمل. سيتم إرجاع المبلغ بنفس طريقة الدفع الأصلية."
                : "After receiving the returned product and verifying its condition, the refund will be processed within 5-7 business days. The amount will be refunded using the same original payment method."}
            </p>
          </section>

          <section data-testid="section-shipping-responsibility">
            <div className="flex items-center gap-2 mb-3">
              <Truck className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "مسؤولية شحن الإرجاع" : "Return Shipping Responsibility"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "يتحمل العميل تكاليف شحن الإرجاع إلا في حالة وجود عيب في المنتج أو خطأ من جانبنا. في هذه الحالات، سنتحمل تكاليف الشحن ونعتذر عن أي إزعاج."
                : "The customer is responsible for return shipping costs unless there is a defect in the product or an error on our part. In such cases, we will cover the shipping costs and apologize for any inconvenience."}
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
