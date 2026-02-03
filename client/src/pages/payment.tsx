import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/language-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Wallet, Truck, Shield, CheckCircle, MapPin } from "lucide-react";

export default function PaymentPolicy() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useDocumentTitle(
    isArabic ? "طريقة الدفع | أسد ستور" : "Payment Method | ASAD STORE",
    isArabic
      ? "الدفع عند الاستلام - ادفع كاش عند استلام طلبك"
      : "Cash on Delivery - Pay cash when you receive your order"
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl" data-testid="page-payment">
      <Card>
        <CardHeader className="text-center pb-2">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center mx-auto mb-4">
            <Wallet className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <CardTitle className="text-2xl md:text-3xl">
            {isArabic ? "الدفع عند الاستلام" : "Cash on Delivery"}
          </CardTitle>
          <p className="text-lg text-muted-foreground mt-2">
            {isArabic 
              ? "ادفع كاش عند استلام طلبك - بكل سهولة وأمان" 
              : "Pay cash when you receive your order - easy and secure"}
          </p>
        </CardHeader>
        <CardContent className="space-y-8 pt-6">
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-green-500/5 to-emerald-500/5 border border-green-500/10 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="font-semibold text-lg">
                  {isArabic ? "لا تحتاج بطاقة بنكية" : "No Credit Card Needed"}
                </h3>
              </div>
              <p className="text-muted-foreground">
                {isArabic
                  ? "لا نحتاج أي معلومات بنكية أو بطاقات ائتمان. فقط اطلب واستلم وادفع كاش!"
                  : "No bank information or credit cards required. Just order, receive, and pay cash!"}
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-500/5 to-cyan-500/5 border border-blue-500/10 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-semibold text-lg">
                  {isArabic ? "آمن ومضمون" : "Safe & Secure"}
                </h3>
              </div>
              <p className="text-muted-foreground">
                {isArabic
                  ? "تفحص المنتج قبل الدفع. إذا لم يعجبك، لا تدفع!"
                  : "Inspect your product before paying. If you don't like it, don't pay!"}
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 border border-purple-500/10 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <Truck className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="font-semibold text-lg">
                  {isArabic ? "توصيل لكل الأردن" : "Delivery to All Jordan"}
                </h3>
              </div>
              <p className="text-muted-foreground">
                {isArabic
                  ? "نوصل لجميع المحافظات. عمان 1-2 أيام، باقي المناطق 3-5 أيام."
                  : "We deliver to all governorates. Amman 1-2 days, other areas 3-5 days."}
              </p>
            </div>

            <div className="bg-gradient-to-br from-amber-500/5 to-orange-500/5 border border-amber-500/10 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="font-semibold text-lg">
                  {isArabic ? "رسوم الشحن" : "Shipping Fees"}
                </h3>
              </div>
              <p className="text-muted-foreground">
                {isArabic
                  ? "رسوم التوصيل 2 دينار فقط. مجاني للطلبات فوق 30 دينار!"
                  : "Delivery fee only 2 JOD. Free shipping on orders over 30 JOD!"}
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/10 rounded-xl p-6 text-center">
            <h3 className="font-bold text-xl mb-3">
              {isArabic ? "كيف يعمل الدفع عند الاستلام؟" : "How Does Cash on Delivery Work?"}
            </h3>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 mt-6">
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg mb-2">1</div>
                <p className="text-sm font-medium">{isArabic ? "اختر منتجاتك" : "Choose Products"}</p>
              </div>
              <div className="hidden md:block w-12 h-0.5 bg-primary/20"></div>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg mb-2">2</div>
                <p className="text-sm font-medium">{isArabic ? "أدخل عنوانك" : "Enter Address"}</p>
              </div>
              <div className="hidden md:block w-12 h-0.5 bg-primary/20"></div>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg mb-2">3</div>
                <p className="text-sm font-medium">{isArabic ? "استلم وادفع كاش" : "Receive & Pay Cash"}</p>
              </div>
            </div>
          </div>

          <div className="text-center text-sm text-muted-foreground">
            <p>
              {isArabic 
                ? "* العملة المستخدمة: الدينار الأردني (JOD). ستتلقى فاتورة مع طلبك."
                : "* Currency: Jordanian Dinar (JOD). You will receive an invoice with your order."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
