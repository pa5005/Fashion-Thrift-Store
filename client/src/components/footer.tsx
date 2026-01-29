import { Link } from "wouter";
import { ShoppingBag, Heart, Instagram, Facebook } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t bg-card mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <ShoppingBag className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold bg-gradient-to-l from-primary to-accent bg-clip-text text-transparent">
                {t.common.storeName}
              </span>
            </Link>
            <p className="text-muted-foreground mb-4 max-w-md">
              {t.hero.subtitle}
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

          <div>
            <h4 className="font-semibold mb-4">{t.footer.quickLinks}</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/men" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-men">
                  {t.categories.men}
                </Link>
              </li>
              <li>
                <Link href="/women" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-women">
                  {t.categories.women}
                </Link>
              </li>
              <li>
                <Link href="/free" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-free">
                  {t.categories.free}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{t.footer.contact}</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>{t.footer.email}</li>
              <li>{t.footer.phone}</li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © 2024 {t.common.storeName}. {t.footer.rights}.
          </p>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            <Heart className="w-4 h-4 text-accent fill-accent" />
          </p>
        </div>
      </div>
    </footer>
  );
}
