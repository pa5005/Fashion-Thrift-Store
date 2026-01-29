import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/language-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { FileText, UserCheck, Package, DollarSign, ShoppingCart, Copyright, AlertTriangle, Scale } from "lucide-react";

export default function TermsConditions() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useDocumentTitle(
    isArabic ? "الشروط والأحكام | بالة ستور" : "Terms & Conditions | Bale Store",
    isArabic
      ? "اقرأ الشروط والأحكام الخاصة باستخدام متجر بالة ستور"
      : "Read the terms and conditions for using Bale Store"
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl" data-testid="page-terms">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <FileText className="w-6 h-6 text-primary" />
            {isArabic ? "الشروط والأحكام" : "Terms & Conditions"}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            {isArabic ? "آخر تحديث: يناير 2026" : "Last updated: January 2026"}
          </p>
        </CardHeader>
        <CardContent className="space-y-8">
          <section data-testid="section-acceptance">
            <div className="flex items-center gap-2 mb-3">
              <UserCheck className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "قبول الشروط" : "Acceptance of Terms"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "باستخدامك لموقع بالة ستور، فإنك توافق على الالتزام بهذه الشروط والأحكام. إذا كنت لا توافق على أي من هذه الشروط، يرجى عدم استخدام الموقع. نحتفظ بالحق في تعديل هذه الشروط في أي وقت."
                : "By using Bale Store website, you agree to be bound by these terms and conditions. If you do not agree to any of these terms, please do not use the website. We reserve the right to modify these terms at any time."}
            </p>
          </section>

          <section data-testid="section-account">
            <div className="flex items-center gap-2 mb-3">
              <UserCheck className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "مسؤوليات الحساب" : "Account Responsibilities"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "أنت مسؤول عن:"
                  : "You are responsible for:"}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>{isArabic ? "تقديم معلومات دقيقة وكاملة" : "Providing accurate and complete information"}</li>
                <li>{isArabic ? "الحفاظ على سرية بيانات حسابك" : "Maintaining the confidentiality of your account"}</li>
                <li>{isArabic ? "جميع الأنشطة التي تتم من خلال حسابك" : "All activities that occur through your account"}</li>
              </ul>
            </div>
          </section>

          <section data-testid="section-products">
            <div className="flex items-center gap-2 mb-3">
              <Package className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "وصف المنتجات" : "Product Descriptions"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "نسعى لتقديم أوصاف وصور دقيقة لمنتجاتنا. ومع ذلك، بما أن منتجاتنا من الملابس المستعملة (ثريفت)، قد تختلف الحالة الفعلية قليلاً. نلتزم بالشفافية في وصف حالة كل قطعة."
                : "We strive to provide accurate descriptions and images of our products. However, since our products are pre-owned (thrift) clothing, the actual condition may vary slightly. We are committed to transparency in describing the condition of each item."}
            </p>
          </section>

          <section data-testid="section-pricing">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "الأسعار" : "Pricing"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "جميع الأسعار معروضة بالدينار الأردني (JOD). نحتفظ بالحق في تعديل الأسعار في أي وقت دون إشعار مسبق. الأسعار المعروضة وقت تقديم الطلب هي الأسعار المعتمدة لطلبك."
                : "All prices are displayed in Jordanian Dinar (JOD). We reserve the right to modify prices at any time without prior notice. The prices displayed at the time of order submission are the applicable prices for your order."}
            </p>
          </section>

          <section data-testid="section-orders">
            <div className="flex items-center gap-2 mb-3">
              <ShoppingCart className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "قبول وإلغاء الطلبات" : "Order Acceptance & Cancellation"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "نحتفظ بالحق في رفض أو إلغاء أي طلب لأي سبب، بما في ذلك:"
                  : "We reserve the right to refuse or cancel any order for any reason, including:"}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>{isArabic ? "عدم توفر المنتج" : "Product unavailability"}</li>
                <li>{isArabic ? "أخطاء في الأسعار أو معلومات المنتج" : "Errors in pricing or product information"}</li>
                <li>{isArabic ? "الاشتباه بنشاط احتيالي" : "Suspected fraudulent activity"}</li>
              </ul>
            </div>
          </section>

          <section data-testid="section-intellectual-property">
            <div className="flex items-center gap-2 mb-3">
              <Copyright className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "الملكية الفكرية" : "Intellectual Property"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "جميع المحتويات على هذا الموقع، بما في ذلك النصوص والصور والشعارات والتصاميم، هي ملك لبالة ستور ومحمية بموجب قوانين الملكية الفكرية. يحظر نسخ أو استخدام أي محتوى دون إذن كتابي مسبق."
                : "All content on this website, including text, images, logos, and designs, are the property of Bale Store and are protected by intellectual property laws. Copying or using any content without prior written permission is prohibited."}
            </p>
          </section>

          <section data-testid="section-liability">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "حدود المسؤولية" : "Limitation of Liability"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "لا يتحمل بالة ستور المسؤولية عن أي أضرار مباشرة أو غير مباشرة ناتجة عن استخدام الموقع أو عدم القدرة على استخدامه. مسؤوليتنا القصوى تقتصر على قيمة المنتجات المشتراة."
                : "Bale Store shall not be liable for any direct or indirect damages resulting from the use of or inability to use the website. Our maximum liability is limited to the value of products purchased."}
            </p>
          </section>

          <section data-testid="section-governing-law">
            <div className="flex items-center gap-2 mb-3">
              <Scale className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "القانون الحاكم" : "Governing Law"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "تخضع هذه الشروط والأحكام لقوانين المملكة الأردنية الهاشمية. أي نزاع ينشأ عن استخدام هذا الموقع سيتم حله في محاكم المملكة الأردنية الهاشمية."
                : "These terms and conditions are governed by the laws of the Hashemite Kingdom of Jordan. Any dispute arising from the use of this website shall be resolved in the courts of the Hashemite Kingdom of Jordan."}
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
