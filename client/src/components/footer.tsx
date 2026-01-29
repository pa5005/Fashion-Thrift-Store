import { Link } from "wouter";
import { Heart, Instagram, Facebook, Mail, Phone } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";

export function Footer() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  return (
    <footer className="border-t bg-card mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <img src="/logo.png" alt="Bale Store" className="h-10 w-10 object-contain" />
              <span className="text-2xl font-bold bg-gradient-to-l from-primary to-accent bg-clip-text text-transparent">
                {isArabic ? "بالة ستور" : "Bale Store"}
              </span>
            </Link>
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

          <div>
            <h4 className="font-semibold mb-4">{isArabic ? "روابط سريعة" : "Quick Links"}</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-home">
                  {isArabic ? "الرئيسية" : "Home"}
                </Link>
              </li>
              <li>
                <Link href="/men" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-men">
                  {isArabic ? "رجالي" : "Men"}
                </Link>
              </li>
              <li>
                <Link href="/women" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-women">
                  {isArabic ? "نسائي" : "Women"}
                </Link>
              </li>
              <li>
                <Link href="/free" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-free">
                  {isArabic ? "مجاني" : "Free"}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{isArabic ? "السياسات" : "Policies"}</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/privacy" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-privacy">
                  {isArabic ? "الخصوصية" : "Privacy"}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-terms">
                  {isArabic ? "الشروط والأحكام" : "Terms"}
                </Link>
              </li>
              <li>
                <Link href="/returns" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-returns">
                  {isArabic ? "الإرجاع" : "Returns"}
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-shipping">
                  {isArabic ? "الشحن" : "Shipping"}
                </Link>
              </li>
              <li>
                <Link href="/payment" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-payment">
                  {isArabic ? "الدفع" : "Payment"}
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-cookies">
                  {isArabic ? "الكوكيز" : "Cookies"}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{isArabic ? "معلومات" : "Info"}</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-about">
                  {isArabic ? "من نحن" : "About Us"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-contact">
                  {isArabic ? "تواصل معنا" : "Contact Us"}
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-disclaimer">
                  {isArabic ? "إخلاء مسؤولية الألوان" : "Color Disclaimer"}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{isArabic ? "تواصل معنا" : "Contact"}</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4" />
                <a href="mailto:info@balestore.jo" className="hover:text-primary transition-colors">
                  info@balestore.jo
                </a>
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4" />
                <a href="tel:+962790000000" className="hover:text-primary transition-colors">
                  +962 79 000 0000
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © 2026 {isArabic ? "بالة ستور" : "Bale Store"}. {isArabic ? "جميع الحقوق محفوظة" : "All rights reserved"}.
          </p>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            <Heart className="w-4 h-4 text-accent fill-accent" />
          </p>
        </div>
      </div>
    </footer>
  );
}
