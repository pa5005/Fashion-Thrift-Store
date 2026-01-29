import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/language-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Palette, Monitor, Camera, Sparkles, Image, Mail } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function DisclaimerPage() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useDocumentTitle(
    isArabic ? "إخلاء المسؤولية عن الألوان | بالة ستور" : "Color Disclaimer | Bale Store",
    isArabic
      ? "معلومات مهمة حول اختلافات الألوان في الصور والمنتجات الفعلية"
      : "Important information about color differences between photos and actual products"
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl" data-testid="page-disclaimer">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Palette className="w-6 h-6 text-primary" />
            {isArabic ? "إخلاء المسؤولية عن الألوان" : "Color Disclaimer"}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            {isArabic ? "آخر تحديث: يناير 2026" : "Last updated: January 2026"}
          </p>
        </CardHeader>
        <CardContent className="space-y-8">
          <section data-testid="section-screen-variations">
            <div className="flex items-center gap-2 mb-3">
              <Monitor className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "اختلافات شاشات العرض" : "Screen Display Variations"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "قد تظهر الألوان بشكل مختلف على شاشات الأجهزة المختلفة (الهواتف، الأجهزة اللوحية، الكمبيوتر). يعتمد ذلك على إعدادات الشاشة ونوعها وسطوعها، مما قد يؤثر على كيفية ظهور ألوان المنتج."
                : "Colors may appear differently on various device screens (phones, tablets, computers). This depends on the screen settings, type, and brightness, which may affect how product colors appear to you."}
            </p>
          </section>

          <section data-testid="section-photography">
            <div className="flex items-center gap-2 mb-3">
              <Camera className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "تأثيرات إضاءة التصوير" : "Photography Lighting Effects"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "نحرص على تصوير منتجاتنا بأفضل إضاءة ممكنة. ومع ذلك، قد تؤثر ظروف الإضاءة أثناء التصوير على مظهر الألوان. نبذل قصارى جهدنا لتقديم صور دقيقة تعكس اللون الحقيقي للمنتج."
                : "We strive to photograph our products with the best lighting possible. However, lighting conditions during photography may affect how colors appear. We do our best to provide accurate images that reflect the true color of the product."}
            </p>
          </section>

          <section data-testid="section-monitor-calibration">
            <div className="flex items-center gap-2 mb-3">
              <Monitor className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "معايرة الشاشة" : "Monitor Calibration"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "كل شاشة لها إعدادات معايرة مختلفة للألوان. إعدادات السطوع والتباين وتوازن الألوان في جهازك قد تجعل الألوان تبدو أفتح أو أغمق أو بدرجة مختلفة عن اللون الفعلي للمنتج."
                : "Every monitor has different color calibration settings. Your device's brightness, contrast, and color balance settings may make colors appear lighter, darker, or in a different shade than the actual product color."}
            </p>
          </section>

          <section data-testid="section-thrift-uniqueness">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "تفرد منتجات الثريفت" : "Thrift Item Uniqueness"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "منتجات الثريفت فريدة بطبيعتها. قد تحتوي على اختلافات طفيفة في اللون نتيجة الاستخدام السابق، والغسيل، والتخزين. هذه الاختلافات الطفيفة هي جزء من سحر وتفرد كل قطعة ثريفت."
                : "Thrift items are unique by nature. They may have slight color variations due to previous use, washing, and storage. These subtle differences are part of the charm and uniqueness of each thrift piece."}
            </p>
          </section>

          <section data-testid="section-best-effort">
            <div className="flex items-center gap-2 mb-3">
              <Image className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "التزامنا بالدقة" : "Our Commitment to Accuracy"}
              </h2>
            </div>
            <p className="text-muted-foreground">
              {isArabic
                ? "نبذل قصارى جهدنا لتقديم صور دقيقة تمثل المنتجات بأمانة. نستخدم إضاءة طبيعية ونتجنب التعديلات المفرطة على الصور للحفاظ على مظهر الألوان الأصلية قدر الإمكان."
                : "We make our best effort to provide accurate images that faithfully represent our products. We use natural lighting and avoid excessive photo editing to maintain the original color appearance as much as possible."}
            </p>
          </section>

          <section data-testid="section-more-photos">
            <div className="flex items-center gap-2 mb-3">
              <Mail className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {isArabic ? "طلب صور إضافية" : "Request Additional Photos"}
              </h2>
            </div>
            <div className="text-muted-foreground space-y-3">
              <p>
                {isArabic
                  ? "إذا كنت غير متأكد من لون منتج معين أو ترغب في رؤية تفاصيل أكثر، لا تتردد في التواصل معنا. يسعدنا تزويدك بصور إضافية للمنتج من زوايا مختلفة وفي ظروف إضاءة متنوعة."
                  : "If you're unsure about a specific product's color or would like to see more details, don't hesitate to contact us. We're happy to provide you with additional photos of the product from different angles and in various lighting conditions."}
              </p>
              <Link href="/contact">
                <Button variant="outline" className="mt-2" data-testid="button-contact-for-photos">
                  {isArabic ? "تواصل معنا" : "Contact Us"}
                </Button>
              </Link>
            </div>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
