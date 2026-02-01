import { useCurrency } from "@/contexts/CurrencyContext";
import { useLanguage } from "@/contexts/language-context";
import { currencies, type CurrencyCode } from "@/lib/currency";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Globe } from "lucide-react";

export function CurrencySelector() {
  const { currency, setCurrency, isLoading } = useCurrency();
  const { language } = useLanguage();
  const isRTL = language === "ar";

  if (isLoading) {
    return (
      <div className="w-16 sm:w-20 h-8 sm:h-9 animate-pulse bg-muted rounded-md" />
    );
  }

  const currencyList = Object.values(currencies);

  return (
    <Select value={currency} onValueChange={(value) => setCurrency(value as CurrencyCode)}>
      <SelectTrigger 
        className="w-auto min-w-[60px] sm:min-w-[80px] h-8 sm:h-9 gap-0.5 sm:gap-1 px-2 sm:px-3 text-xs sm:text-sm border-border/50 bg-background/50 backdrop-blur-sm"
        data-testid="select-currency"
      >
        <Globe className="w-3 h-3 sm:w-4 sm:h-4 text-muted-foreground shrink-0" />
        <SelectValue>
          {isRTL ? currencies[currency].symbolAr : currencies[currency].symbol}
        </SelectValue>
      </SelectTrigger>
      <SelectContent align={isRTL ? "end" : "start"}>
        {currencyList.map((curr) => (
          <SelectItem key={curr.code} value={curr.code} data-testid={`currency-option-${curr.code}`}>
            <span className="flex items-center gap-2">
              <span className="font-medium">{curr.code}</span>
              <span className="text-muted-foreground text-sm">
                {isRTL ? curr.nameAr : curr.nameEn}
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
