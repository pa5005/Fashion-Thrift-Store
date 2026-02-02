import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/contexts/language-context";
import { AdminProvider, useAdmin } from "@/contexts/admin-context";
import { CartProvider } from "@/contexts/cart-context";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MobileNav } from "@/components/mobile-nav";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import MenPage from "@/pages/men";
import WomenPage from "@/pages/women";
import FreePage from "@/pages/free";
import CartPage from "@/pages/cart";
import CheckoutPage from "@/pages/checkout";
import ProductDetail from "@/pages/product-detail";
import AdminPage from "@/pages/admin";
import AdminLogin from "@/pages/admin-login";
import PrivacyPolicy from "@/pages/privacy";
import TermsConditions from "@/pages/terms";
import ReturnsPolicy from "@/pages/returns";
import ShippingPolicy from "@/pages/shipping";
import PaymentPolicy from "@/pages/payment";
import CookiesPolicy from "@/pages/cookies";
import DisclaimerPage from "@/pages/disclaimer";
import AboutPage from "@/pages/about";
import ContactPage from "@/pages/contact";
import GetFreeCodePage from "@/pages/get-free-code";
import AllPage from "@/pages/all";
import { Skeleton } from "@/components/ui/skeleton";

function PublicRouter() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/all" component={AllPage} />
      <Route path="/men" component={MenPage} />
      <Route path="/women" component={WomenPage} />
      <Route path="/free" component={FreePage} />
      <Route path="/cart" component={CartPage} />
      <Route path="/checkout" component={CheckoutPage} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/get-free-code" component={GetFreeCodePage} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/terms" component={TermsConditions} />
      <Route path="/returns" component={ReturnsPolicy} />
      <Route path="/shipping" component={ShippingPolicy} />
      <Route path="/payment" component={PaymentPolicy} />
      <Route path="/cookies" component={CookiesPolicy} />
      <Route path="/disclaimer" component={DisclaimerPage} />
      <Route path="/about" component={AboutPage} />
      <Route path="/contact" component={ContactPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AdminRouter() {
  const { isAuthenticated, isLoading } = useAdmin();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="h-32 w-32 rounded-lg" />
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <AdminLogin />;
  }
  
  return <AdminPage />;
}

function AppContent() {
  const [location] = useLocation();
  const isAdminRoute = location.startsWith("/admin");

  if (isAdminRoute) {
    return <AdminRouter />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <PublicRouter />
      </main>
      <Footer />
      <MobileNav />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <CurrencyProvider>
          <ThemeProvider>
            <AdminProvider>
              <CartProvider>
                <TooltipProvider>
                  <AppContent />
                  <Toaster />
                </TooltipProvider>
              </CartProvider>
            </AdminProvider>
          </ThemeProvider>
        </CurrencyProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
