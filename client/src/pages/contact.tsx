import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/language-context";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, Phone, MessageCircle, Clock, Instagram, Facebook, Send } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function ContactPage() {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  useDocumentTitle(
    isArabic ? "تواصل معنا | بالة ستور" : "Contact Us | Bale Store",
    isArabic
      ? "تواصل مع فريق بالة ستور - نحن هنا للإجابة على جميع استفساراتك"
      : "Contact Bale Store team - we're here to answer all your questions"
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: isArabic ? "تم إرسال رسالتك" : "Message Sent",
      description: isArabic
        ? "شكراً لتواصلك معنا. سنرد عليك في أقرب وقت ممكن."
        : "Thank you for contacting us. We'll get back to you as soon as possible.",
    });
    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl" data-testid="page-contact">
      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl">
              <Mail className="w-6 h-6 text-primary" />
              {isArabic ? "معلومات التواصل" : "Contact Information"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3" data-testid="contact-email">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {isArabic ? "البريد الإلكتروني" : "Email"}
                  </p>
                  <a href="mailto:info@balestore.jo" className="font-medium hover:text-primary transition-colors">
                    info@balestore.jo
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3" data-testid="contact-phone">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {isArabic ? "الهاتف" : "Phone"}
                  </p>
                  <a href="tel:+962790000000" className="font-medium hover:text-primary transition-colors">
                    +962 79 000 0000
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3" data-testid="contact-whatsapp">
                <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {isArabic ? "واتساب" : "WhatsApp"}
                  </p>
                  <a 
                    href="https://wa.me/962790000000" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="font-medium hover:text-green-500 transition-colors"
                  >
                    +962 79 000 0000
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3" data-testid="contact-hours">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {isArabic ? "ساعات العمل" : "Working Hours"}
                  </p>
                  <p className="font-medium">
                    {isArabic ? "السبت - الخميس: 9 صباحاً - 9 مساءً" : "Sat - Thu: 9 AM - 9 PM"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {isArabic ? "الجمعة: مغلق" : "Friday: Closed"}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground mb-3">
                {isArabic ? "تابعنا على" : "Follow Us"}
              </p>
              <div className="flex gap-3">
                <a 
                  href="#" 
                  className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover-elevate"
                  data-testid="link-instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a 
                  href="#" 
                  className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover-elevate"
                  data-testid="link-facebook"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl">
              <Send className="w-6 h-6 text-primary" />
              {isArabic ? "أرسل رسالة" : "Send a Message"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="contact-form">
              <div className="space-y-2">
                <Label htmlFor="name">{isArabic ? "الاسم" : "Name"}</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={isArabic ? "أدخل اسمك" : "Enter your name"}
                  required
                  data-testid="input-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">{isArabic ? "البريد الإلكتروني" : "Email"}</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder={isArabic ? "أدخل بريدك الإلكتروني" : "Enter your email"}
                  required
                  data-testid="input-email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">{isArabic ? "الرسالة" : "Message"}</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={isArabic ? "اكتب رسالتك هنا..." : "Write your message here..."}
                  rows={5}
                  required
                  data-testid="input-message"
                />
              </div>

              <Button type="submit" className="w-full" data-testid="button-submit">
                <Send className="w-4 h-4 me-2" />
                {isArabic ? "إرسال الرسالة" : "Send Message"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
