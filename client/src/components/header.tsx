import { Link, useLocation } from "wouter";
import { ShoppingBag, Menu, X, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { LanguageToggle } from "./language-toggle";
import { useLanguage } from "@/contexts/language-context";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Header() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useLanguage();

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/men", label: t.nav.men },
    { href: "/women", label: t.nav.women },
    { href: "/free", label: t.nav.free },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2" data-testid="link-home">
            <ShoppingBag className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold bg-gradient-to-l from-primary to-accent bg-clip-text text-transparent">
              {t.common.storeName}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant={location === link.href ? "secondary" : "ghost"}
                  className={cn(
                    "font-medium",
                    location === link.href && "bg-primary/10 text-primary"
                  )}
                  data-testid={`link-nav-${link.href.replace("/", "") || "home"}`}
                >
                  {link.label}
                </Button>
              </Link>
            ))}
            <Link href="/admin">
              <Button
                variant={location === "/admin" ? "secondary" : "ghost"}
                size="icon"
                className={cn(location === "/admin" && "bg-primary/10 text-primary")}
                data-testid="link-nav-admin"
              >
                <Settings className="h-5 w-5" />
              </Button>
            </Link>
          </nav>

          <div className="flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)}>
                <Button
                  variant={location === link.href ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start font-medium",
                    location === link.href && "bg-primary/10 text-primary"
                  )}
                  data-testid={`link-mobile-nav-${link.href.replace("/", "") || "home"}`}
                >
                  {link.label}
                </Button>
              </Link>
            ))}
            <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
              <Button
                variant={location === "/admin" ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start font-medium gap-2",
                  location === "/admin" && "bg-primary/10 text-primary"
                )}
                data-testid="link-mobile-nav-admin"
              >
                <Settings className="h-4 w-4" />
                {t.nav.admin}
              </Button>
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
