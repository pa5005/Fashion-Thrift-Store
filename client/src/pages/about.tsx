import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/language-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Store, Target, Sparkles, Leaf, Heart, MapPin } from "lucide-react";

export default function AboutPage() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useDocumentTitle(
    isArabic ? "من نحن | بالة ستور" : "About Us | Bale Store",
    isArabic
      ? "تعرف على بالة ستور - متجرك الموثوق للملابس المستعملة عالية الجودة في الأردن"
      : "Learn about Bale Store - your trusted destination for quality thrift clothing in Jordan"
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl" data-testid="page-about">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Store className="w-6 h-6 text-primary" />
            {isArabic ? "من نحن" : "About Us"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          <section data-testid="section-store-intro">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold bg-gradient-to-l from-primary to-accent bg-clip-text text-transparent mb-2">
                {isArabic ? "بالة ستور" : "Bale Store"}
              </h2>
              <p className="text-xl text-muted-foreground">
                {isArabic ? "وجهتك للثريفت المميز" : "Your Destination for Quality Thrift"}
              </p>
            </div>
          </section>

          <section data-testid="section-mission">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "مهمتنا" : "Our Mission"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "نسعى في بالة ستور لتوفير ملابس ثريفت عالية الجودة بأسعار معقولة للجميع. نؤمن بأن الأناقة لا يجب أن تكون مكلفة، ونعمل على تقديم أفضل القطع المنتقاة بعناية لعملائنا."
                : "At Bale Store, we strive to provide quality thrift clothing at affordable prices for everyone. We believe that style doesn't have to be expensive, and we work to offer the best carefully selected pieces to our customers."}
            </p>
          </section>

          <section data-testid="section-process">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "عمليتنا" : "Our Process"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-3">
              <p>
                {isArabic
                  ? "كل قطعة في بالة ستور تمر بعملية تجهيز متكاملة لضمان وصولها إليك بأفضل حالة:"
                  : "Every piece at Bale Store goes through a complete preparation process to ensure it reaches you in the best condition:"}
              </p>
              <ul className="list-disc list-inside space-y-2 ps-4">
                <li>
                  <span className="font-medium">{isArabic ? "الفرز الدقيق:" : "Careful Selection:"}</span>{" "}
                  {isArabic
                    ? "ننتقي فقط القطع ذات الجودة العالية"
                    : "We select only high-quality pieces"}
                </li>
                <li>
                  <span className="font-medium">{isArabic ? "الدراي كلين:" : "Dry Cleaning:"}</span>{" "}
                  {isArabic
                    ? "تنظيف احترافي لجميع المنتجات"
                    : "Professional cleaning for all products"}
                </li>
                <li>
                  <span className="font-medium">{isArabic ? "التعقيم:" : "Sterilization:"}</span>{" "}
                  {isArabic
                    ? "تعقيم شامل لضمان النظافة والأمان"
                    : "Thorough sterilization to ensure cleanliness and safety"}
                </li>
                <li>
                  <span className="font-medium">{isArabic ? "الكي:" : "Ironing:"}</span>{" "}
                  {isArabic
                    ? "كي احترافي لتصل إليك جاهزة للارتداء"
                    : "Professional ironing so it arrives ready to wear"}
                </li>
              </ul>
            </div>
          </section>

          <section data-testid="section-why-thrift">
            <div className="flex items-center gap-2 mb-3">
              <Leaf className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "لماذا الثريفت؟" : "Why Thrift?"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <ul className="list-disc list-inside space-y-2 ps-4">
                <li>
                  <span className="font-medium">{isArabic ? "الموضة المستدامة:" : "Sustainable Fashion:"}</span>{" "}
                  {isArabic
                    ? "ساهم في حماية البيئة بإعادة استخدام الملابس"
                    : "Contribute to environmental protection by reusing clothing"}
                </li>
                <li>
                  <span className="font-medium">{isArabic ? "قطع فريدة:" : "Unique Pieces:"}</span>{" "}
                  {isArabic
                    ? "اعثر على قطع مميزة لن تجدها في أي مكان آخر"
                    : "Find unique pieces you won't find anywhere else"}
                </li>
                <li>
                  <span className="font-medium">{isArabic ? "قيمة رائعة:" : "Great Value:"}</span>{" "}
                  {isArabic
                    ? "احصل على ماركات عالمية بأسعار في متناول الجميع"
                    : "Get international brands at prices accessible to everyone"}
                </li>
              </ul>
            </div>
          </section>

          <section data-testid="section-commitment">
            <div className="flex items-center gap-2 mb-3">
              <Heart className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "التزامنا" : "Our Commitment"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-2">
              <p>
                {isArabic
                  ? "نلتزم بتقديم أعلى معايير الجودة والنظافة ورضا العملاء. نؤمن بأن كل عميل يستحق تجربة تسوق ممتعة ومنتجات تفوق توقعاته."
                  : "We are committed to providing the highest standards of quality, cleanliness, and customer satisfaction. We believe every customer deserves an enjoyable shopping experience and products that exceed their expectations."}
              </p>
              <ul className="list-disc list-inside space-y-1 ps-4 mt-3">
                <li>{isArabic ? "جودة مضمونة على جميع المنتجات" : "Quality guaranteed on all products"}</li>
                <li>{isArabic ? "نظافة وتعقيم شامل" : "Thorough cleaning and sterilization"}</li>
                <li>{isArabic ? "خدمة عملاء متميزة" : "Excellent customer service"}</li>
                <li>{isArabic ? "أسعار عادلة وشفافة" : "Fair and transparent pricing"}</li>
              </ul>
            </div>
          </section>

          <section data-testid="section-location">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "موقعنا" : "Our Location"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "مقرنا في الأردن ونوصل لجميع المناطق. نسعى جاهدين لإيصال منتجاتنا إلى كل ركن من أركان المملكة بسرعة وأمان."
                : "We are based in Jordan and deliver to all areas. We strive to deliver our products to every corner of the Kingdom quickly and safely."}
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
