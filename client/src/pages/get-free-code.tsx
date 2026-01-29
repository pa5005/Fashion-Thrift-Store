import { useState, useRef } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, ArrowLeft, MessageCircle, Upload, Gift, Check, Loader2, Camera, Share2 } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { SiWhatsapp } from "react-icons/si";

export default function GetFreeCodePage() {
  const { t, language, isRTL } = useLanguage();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;
  const searchParams = useSearch();
  const productId = new URLSearchParams(searchParams).get("productId");

  const [step, setStep] = useState(1);
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useDocumentTitle(
    language === "ar" ? "احصل على الكود المجاني - بالة ستور" : "Get Free Code - Bale Store",
    language === "ar" 
      ? "شارك على واتساب للحصول على كود المنتج المجاني" 
      : "Share on WhatsApp to get your free product code"
  );

  const shareMessage = language === "ar"
    ? `اكتشفت منتجات مجانية رائعة في بالة ستور! ثريفت مختارة بعناية بجودة عالية. جربوا الآن: ${window.location.origin}/free`
    : `I found amazing free products at Bale Store! Carefully selected thrift with high quality. Try it now: ${window.location.origin}/free`;

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

  const uploadScreenshotMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("screenshot", file);
      formData.append("productId", productId || "");
      
      const res = await fetch("/api/upload-screenshot", {
        method: "POST",
        body: formData,
      });
      
      if (!res.ok) throw new Error("Upload failed");
      return res.json();
    },
    onSuccess: (data) => {
      setScreenshotUrl(data.imageUrl);
      setGeneratedCode(data.code);
      setStep(3);
      toast({
        title: language === "ar" ? "تم بنجاح!" : "Success!",
        description: language === "ar" 
          ? "تم إنشاء كود المنتج المجاني" 
          : "Your free product code has been generated",
      });
    },
    onError: () => {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" 
          ? "فشل في رفع الصورة، حاول مرة أخرى" 
          : "Failed to upload screenshot, please try again",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "يرجى رفع صورة فقط" : "Please upload an image file",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "حجم الصورة كبير جداً (الحد الأقصى 10MB)" : "Image too large (max 10MB)",
        variant: "destructive",
      });
      return;
    }

    uploadScreenshotMutation.mutate(file);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(generatedCode);
    toast({
      title: language === "ar" ? "تم النسخ!" : "Copied!",
      description: language === "ar" ? "تم نسخ الكود" : "Code copied to clipboard",
    });
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <Link href={productId ? `/product/${productId}` : "/free"}>
          <Button variant="ghost" className="mb-6 gap-2 min-h-[44px]" data-testid="button-back">
            {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            {t.common.back}
          </Button>
        </Link>

        <Card className="mb-6 bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                <Gift className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold mb-1">
                  {language === "ar" ? "احصل على الكود المجاني" : "Get Your Free Code"}
                </h1>
                <p className="text-white/90">
                  {language === "ar" 
                    ? "شارك مع أصدقائك واحصل على منتج مجاني" 
                    : "Share with friends and get a free product"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between items-center mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors ${
                  step >= s
                    ? "bg-emerald-500 text-white"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {step > s ? <Check className="w-5 h-5" /> : s}
              </div>
              {s < 3 && (
                <div
                  className={`w-16 sm:w-24 h-1 mx-2 rounded transition-colors ${
                    step > s ? "bg-emerald-500" : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SiWhatsapp className="w-6 h-6 text-green-500" />
                {language === "ar" ? "شارك على واتساب" : "Share on WhatsApp"}
              </CardTitle>
              <CardDescription>
                {language === "ar"
                  ? "شارك رسالتنا مع 8 من أصدقائك على واتساب للحصول على كود المنتج المجاني"
                  : "Share our message with 8 friends on WhatsApp to get your free product code"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm leading-relaxed">{shareMessage}</p>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold">
                  {language === "ar" ? "الخطوات:" : "Steps:"}
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-sm font-bold shrink-0">1</span>
                    <span>
                      {language === "ar"
                        ? "اضغط على زر المشاركة أدناه"
                        : "Click the share button below"}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-sm font-bold shrink-0">2</span>
                    <span>
                      {language === "ar"
                        ? "أرسل الرسالة إلى 8 أصدقاء على الأقل"
                        : "Send the message to at least 8 friends"}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-sm font-bold shrink-0">3</span>
                    <span>
                      {language === "ar"
                        ? "خذ سكرين شوت يظهر أنك شاركت مع 8 أصدقاء"
                        : "Take a screenshot showing you shared with 8 friends"}
                    </span>
                  </li>
                </ul>
              </div>

              <Button
                size="lg"
                className="w-full gap-2 bg-green-600 min-h-[48px]"
                onClick={() => {
                  window.open(whatsappShareUrl, "_blank");
                }}
                data-testid="button-share-whatsapp"
              >
                <SiWhatsapp className="w-5 h-5" />
                {language === "ar" ? "شارك على واتساب" : "Share on WhatsApp"}
              </Button>

              <Button
                variant="outline"
                className="w-full min-h-[44px]"
                onClick={() => setStep(2)}
                data-testid="button-next-step"
              >
                {language === "ar" ? "أكملت المشاركة - التالي" : "I've shared - Next"}
                <Arrow className="w-4 h-4 ltr:ml-2 rtl:mr-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="w-6 h-6 text-blue-500" />
                {language === "ar" ? "ارفع سكرين شوت" : "Upload Screenshot"}
              </CardTitle>
              <CardDescription>
                {language === "ar"
                  ? "ارفع صورة تثبت أنك شاركت الرسالة مع 8 أصدقاء على واتساب"
                  : "Upload a screenshot proving you shared the message with 8 friends on WhatsApp"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted/30 p-4 rounded-lg">
                <p className="text-sm font-medium mb-3 text-center">
                  {language === "ar" ? "مثال على السكرين شوت المطلوب:" : "Example of required screenshot:"}
                </p>
                <div className="flex justify-center">
                  <img 
                    src="/images/example-screenshot.png" 
                    alt={language === "ar" ? "مثال على سكرين شوت واتساب" : "WhatsApp screenshot example"}
                    className="max-h-64 rounded-lg border shadow-sm"
                    data-testid="img-example-screenshot"
                  />
                </div>
                <p className="text-xs text-muted-foreground text-center mt-2">
                  {language === "ar" 
                    ? "يجب أن يظهر أنك أرسلت الرسالة إلى 8 أصدقاء على الأقل" 
                    : "Must show you sent the message to at least 8 friends"}
                </p>
              </div>

              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-emerald-500 transition-colors">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  data-testid="input-screenshot"
                />
                
                <div className="space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                    <Upload className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">
                      {language === "ar" ? "اضغط لرفع الصورة" : "Click to upload image"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {language === "ar" ? "PNG, JPG حتى 10MB" : "PNG, JPG up to 10MB"}
                    </p>
                  </div>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadScreenshotMutation.isPending}
                    className="gap-2 min-h-[44px]"
                    data-testid="button-upload-screenshot"
                  >
                    {uploadScreenshotMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    {language === "ar" ? "اختر صورة" : "Choose Image"}
                  </Button>
                </div>
              </div>

              <Button
                variant="ghost"
                className="w-full min-h-[44px]"
                onClick={() => setStep(1)}
              >
                {isRTL ? <ArrowRight className="w-4 h-4 ml-2" /> : <ArrowLeft className="w-4 h-4 mr-2" />}
                {language === "ar" ? "رجوع" : "Back"}
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-600">
                <Check className="w-6 h-6" />
                {language === "ar" ? "تم بنجاح!" : "Success!"}
              </CardTitle>
              <CardDescription>
                {language === "ar"
                  ? "شكراً لمشاركتك! هذا هو كود المنتج المجاني الخاص بك"
                  : "Thanks for sharing! Here's your free product code"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-emerald-50 dark:bg-emerald-950 p-6 rounded-lg text-center">
                <Label className="text-sm text-muted-foreground mb-2 block">
                  {language === "ar" ? "الكود الخاص بك" : "Your Code"}
                </Label>
                <div className="text-3xl font-bold tracking-widest text-emerald-600 dark:text-emerald-400 mb-4">
                  {generatedCode}
                </div>
                <Button
                  variant="outline"
                  onClick={copyCode}
                  className="gap-2"
                  data-testid="button-copy-code"
                >
                  <Share2 className="w-4 h-4" />
                  {language === "ar" ? "نسخ الكود" : "Copy Code"}
                </Button>
              </div>

              <div className="text-center text-sm text-muted-foreground">
                {language === "ar"
                  ? "استخدم هذا الكود عند إضافة المنتج المجاني للسلة"
                  : "Use this code when adding the free product to your cart"}
              </div>

              <Button
                size="lg"
                className="w-full gap-2 min-h-[48px]"
                onClick={() => navigate(productId ? `/product/${productId}` : "/free")}
                data-testid="button-back-to-product"
              >
                <Gift className="w-5 h-5" />
                {language === "ar" ? "العودة للمنتج" : "Back to Product"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
