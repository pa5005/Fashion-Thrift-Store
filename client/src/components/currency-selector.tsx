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
      <div className="w-24 h-9 animate-pulse bg-muted rounded-md" />
    );
  }

  const currencyList = Object.values(currencies);

  return (
    <Select value={currency} onValueChange={(value) => setCurrency(value as CurrencyCode)}>
      <SelectTrigger 
        className="w-auto min-w-[100px] gap-1 border-border/50 bg-background/50 backdrop-blur-sm"
        data-testid="select-currency"
      >
        <Globe className="w-4 h-4 text-muted-foreground" />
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
