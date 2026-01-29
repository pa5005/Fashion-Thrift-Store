import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/language-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Shield, Database, Lock, Users, Mail, UserCheck } from "lucide-react";

export default function PrivacyPolicy() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useDocumentTitle(
    isArabic ? "سياسة الخصوصية | بالة ستور" : "Privacy Policy | Bale Store",
    isArabic
      ? "تعرف على كيفية جمع واستخدام وحماية بياناتك الشخصية في بالة ستور"
      : "Learn how Bale Store collects, uses, and protects your personal data"
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl" data-testid="page-privacy">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Shield className="w-6 h-6 text-primary" />
            {isArabic ? "سياسة الخصوصية" : "Privacy Policy"}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            {isArabic ? "آخر تحديث: يناير 2026" : "Last updated: January 2026"}
          </p>
        </CardHeader>
        <CardContent className="space-y-8">
          <section data-testid="section-data-collection">
            <div className="flex items-center gap-2 mb-3">
              <Database className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "البيانات التي نجمعها" : "Data We Collect"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "نجمع المعلومات التالية عند إتمام طلبك:"
                  : "We collect the following information when you place an order:"}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>{isArabic ? "الاسم الكامل" : "Full name"}</li>
                <li>{isArabic ? "البريد الإلكتروني" : "Email address"}</li>
                <li>{isArabic ? "رقم الهاتف" : "Phone number"}</li>
                <li>{isArabic ? "عنوان التوصيل" : "Delivery address"}</li>
              </ul>
            </div>
          </section>

          <section data-testid="section-data-usage">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "كيف نستخدم بياناتك" : "How We Use Your Data"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "نستخدم بياناتك الشخصية للأغراض التالية:"
                  : "We use your personal data for the following purposes:"}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>{isArabic ? "معالجة وتنفيذ طلباتك" : "Processing and fulfilling your orders"}</li>
                <li>{isArabic ? "توصيل المنتجات إلى عنوانك" : "Delivering products to your address"}</li>
                <li>{isArabic ? "التواصل معك بخصوص طلباتك" : "Communicating with you about your orders"}</li>
                <li>{isArabic ? "تحسين خدماتنا وتجربة التسوق" : "Improving our services and shopping experience"}</li>
              </ul>
            </div>
          </section>

          <section data-testid="section-data-protection">
            <div className="flex items-center gap-2 mb-3">
              <Lock className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "حماية البيانات" : "Data Protection"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "نتخذ تدابير أمنية مناسبة لحماية بياناتك الشخصية من الوصول غير المصرح به أو التعديل أو الكشف أو الإتلاف. نستخدم تقنيات التشفير وبروتوكولات الأمان المعتمدة لضمان سلامة معلوماتك."
                : "We implement appropriate security measures to protect your personal data from unauthorized access, alteration, disclosure, or destruction. We use encryption technologies and industry-standard security protocols to ensure your information remains safe."}
            </p>
          </section>

          <section data-testid="section-third-party">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "مشاركة البيانات مع أطراف ثالثة" : "Third-Party Sharing"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "لا نبيع أو نؤجر بياناتك الشخصية لأي طرف ثالث. قد نشارك معلوماتك فقط مع شركاء التوصيل لإتمام عملية توصيل طلبك. يلتزم شركاؤنا بالحفاظ على سرية بياناتك."
                : "We do not sell or rent your personal data to any third party. We only share your information with our delivery partners to complete the delivery of your order. Our partners are committed to maintaining the confidentiality of your data."}
            </p>
          </section>

          <section data-testid="section-user-rights">
            <div className="flex items-center gap-2 mb-3">
              <UserCheck className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "حقوقك" : "Your Rights"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "لديك الحق في:"
                  : "You have the right to:"}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>{isArabic ? "الوصول إلى بياناتك الشخصية" : "Access your personal data"}</li>
                <li>{isArabic ? "تحديث أو تصحيح معلوماتك" : "Update or correct your information"}</li>
                <li>{isArabic ? "طلب حذف بياناتك" : "Request deletion of your data"}</li>
                <li>{isArabic ? "الاعتراض على معالجة بياناتك" : "Object to the processing of your data"}</li>
              </ul>
            </div>
          </section>

          <section data-testid="section-contact">
            <div className="flex items-center gap-2 mb-3">
              <Mail className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "تواصل معنا" : "Contact Us"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "إذا كان لديك أي استفسارات حول سياسة الخصوصية أو ترغب في ممارسة حقوقك، يرجى التواصل معنا عبر البريد الإلكتروني أو من خلال صفحة اتصل بنا."
                : "If you have any questions about our privacy policy or wish to exercise your rights, please contact us via email or through our contact page."}
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
