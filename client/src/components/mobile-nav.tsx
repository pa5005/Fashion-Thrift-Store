import { Link, useLocation } from "wouter";
import { Home, User, Users, Gift, ShoppingCart, Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";
import { useCart } from "@/contexts/cart-context";
import { cn } from "@/lib/utils";

interface NavItem {
  path: string;
  icon: typeof Home;
  labelEn: string;
  labelAr: string;
  testId: string;
}

const navItems: NavItem[] = [
  { path: "/", icon: Home, labelEn: "Home", labelAr: "الرئيسية", testId: "nav-home" },
  { path: "/all", icon: Sparkles, labelEn: "All", labelAr: "الكل", testId: "nav-all" },
  { path: "/men", icon: User, labelEn: "Men", labelAr: "رجالي", testId: "nav-men" },
  { path: "/women", icon: Users, labelEn: "Women", labelAr: "نسائي", testId: "nav-women" },
  { path: "/cart", icon: ShoppingCart, labelEn: "Cart", labelAr: "السلة", testId: "nav-cart" },
];

export function MobileNav() {
  const [location] = useLocation();
  const { language } = useLanguage();
  const { totalItems } = useCart();

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/80 backdrop-blur-xl border-t border-border shadow-lg"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      data-testid="mobile-nav"
    >
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          const label = language === "ar" ? item.labelAr : item.labelEn;

          return (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex flex-col items-center justify-center min-w-[64px] min-h-[44px] px-3 py-2 rounded-lg transition-all duration-200",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={item.testId}
            >
              <div className="relative">
                <Icon 
                  className={cn(
                    "w-5 h-5 transition-transform duration-200",
                    isActive && "scale-110"
                  )} 
                />
                {item.path === "/cart" && totalItems > 0 && (
                  <span 
                    className="absolute -top-2 -right-2 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold bg-accent text-accent-foreground rounded-full px-1"
                    data-testid="cart-badge-count"
                  >
                    {totalItems > 99 ? "99+" : totalItems}
                  </span>
                )}
              </div>
              <span 
                className={cn(
                  "text-[10px] mt-1 font-medium transition-all duration-200",
                  isActive && "font-semibold"
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
