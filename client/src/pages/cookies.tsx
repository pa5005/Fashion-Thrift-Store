import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/language-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Cookie, HelpCircle, Layers, Settings, Globe, CheckSquare } from "lucide-react";

export default function CookiesPolicy() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useDocumentTitle(
    isArabic ? "سياسة ملفات تعريف الارتباط | بالة ستور" : "Cookies Policy | Bale Store",
    isArabic
      ? "تعرف على كيفية استخدام بالة ستور لملفات تعريف الارتباط"
      : "Learn how Bale Store uses cookies"
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl" data-testid="page-cookies">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Cookie className="w-6 h-6 text-primary" />
            {isArabic ? "سياسة ملفات تعريف الارتباط (الكوكيز)" : "Cookies Policy"}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            {isArabic ? "آخر تحديث: يناير 2026" : "Last updated: January 2026"}
          </p>
        </CardHeader>
        <CardContent className="space-y-8">
          <section data-testid="section-what-are-cookies">
            <div className="flex items-center gap-2 mb-3">
              <HelpCircle className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "ما هي ملفات تعريف الارتباط؟" : "What Are Cookies?"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "ملفات تعريف الارتباط (الكوكيز) هي ملفات نصية صغيرة يتم تخزينها على جهازك عند زيارة موقعنا. تساعدنا هذه الملفات في تحسين تجربتك وتذكر تفضيلاتك وتحليل كيفية استخدام الموقع."
                : "Cookies are small text files that are stored on your device when you visit our website. These files help us improve your experience, remember your preferences, and analyze how the site is used."}
            </p>
          </section>

          <section data-testid="section-cookie-types">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "أنواع الكوكيز المستخدمة" : "Types of Cookies We Use"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-4">
              <div>
                <h3 className="font-medium text-foreground mb-1">
                  {isArabic ? "الكوكيز الأساسية" : "Essential Cookies"}
                </h3>
                <p className="text-sm">
                  {isArabic
                    ? "ضرورية لعمل الموقع بشكل صحيح. تتيح لك التنقل واستخدام الميزات الأساسية مثل عربة التسوق وتسجيل الدخول."
                    : "Necessary for the website to function properly. They allow you to navigate and use essential features like the shopping cart and login."}
                </p>
              </div>
              <div>
                <h3 className="font-medium text-foreground mb-1">
                  {isArabic ? "الكوكيز الوظيفية" : "Functional Cookies"}
                </h3>
                <p className="text-sm">
                  {isArabic
                    ? "تتذكر تفضيلاتك مثل اللغة والمنطقة والإعدادات الأخرى لتوفير تجربة مخصصة."
                    : "Remember your preferences such as language, region, and other settings to provide a personalized experience."}
                </p>
              </div>
              <div>
                <h3 className="font-medium text-foreground mb-1">
                  {isArabic ? "كوكيز التحليلات" : "Analytics Cookies"}
                </h3>
                <p className="text-sm">
                  {isArabic
                    ? "تساعدنا في فهم كيفية تفاعل الزوار مع الموقع من خلال جمع معلومات مجهولة الهوية."
                    : "Help us understand how visitors interact with the site by collecting anonymous information."}
                </p>
              </div>
            </div>
          </section>

          <section data-testid="section-manage-cookies">
            <div className="flex items-center gap-2 mb-3">
              <Settings className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "كيفية إدارة الكوكيز" : "How to Manage Cookies"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "يمكنك التحكم في الكوكيز وحذفها من خلال إعدادات متصفحك:"
                  : "You can control and delete cookies through your browser settings:"}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4">
                <li>{isArabic ? "قبول أو رفض الكوكيز" : "Accept or reject cookies"}</li>
                <li>{isArabic ? "حذف الكوكيز المخزنة" : "Delete stored cookies"}</li>
                <li>{isArabic ? "تفعيل التصفح الخاص" : "Enable private browsing"}</li>
                <li>{isArabic ? "ضبط إعدادات الكوكيز لمواقع معينة" : "Set cookie preferences for specific sites"}</li>
              </ul>
              <p className="text-sm mt-2">
                {isArabic
                  ? "ملاحظة: قد يؤثر حظر بعض الكوكيز على وظائف الموقع وتجربة التسوق."
                  : "Note: Blocking some cookies may affect website functionality and shopping experience."}
              </p>
            </div>
          </section>

          <section data-testid="section-third-party-cookies">
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "كوكيز الطرف الثالث" : "Third-Party Cookies"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "قد نستخدم خدمات من أطراف ثالثة مثل أدوات التحليلات التي قد تضع كوكيز خاصة بها. هذه الكوكيز تخضع لسياسات الخصوصية الخاصة بتلك الخدمات. نحن لا نتحكم في هذه الكوكيز ونشجعك على مراجعة سياسات الخصوصية لهذه الخدمات."
                : "We may use third-party services such as analytics tools that may set their own cookies. These cookies are subject to the privacy policies of those services. We do not control these cookies and encourage you to review the privacy policies of these services."}
            </p>
          </section>

          <section data-testid="section-cookie-consent">
            <div className="flex items-center gap-2 mb-3">
              <CheckSquare className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "الموافقة على الكوكيز" : "Cookie Consent"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "باستمرارك في استخدام موقعنا، فإنك توافق على استخدامنا للكوكيز كما هو موضح في هذه السياسة. يمكنك سحب موافقتك في أي وقت عن طريق تعديل إعدادات متصفحك أو الاتصال بنا."
                : "By continuing to use our website, you consent to our use of cookies as described in this policy. You can withdraw your consent at any time by adjusting your browser settings or contacting us."}
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
