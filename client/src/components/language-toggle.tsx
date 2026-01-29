import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/language-context";
import { Globe } from "lucide-react";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === "ar" ? "en" : "ar");
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleLanguage}
      data-testid="button-language-toggle"
      title={language === "ar" ? "Switch to English" : "التبديل للعربية"}
    >
      <Globe className="h-5 w-5" />
      <span className="sr-only">
        {language === "ar" ? "Switch to English" : "التبديل للعربية"}
      </span>
    </Button>
  );
}
