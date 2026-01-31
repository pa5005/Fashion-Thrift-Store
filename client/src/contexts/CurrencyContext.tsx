import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { 
  type CurrencyCode, 
  currencies, 
  detectCountryFromIP, 
  getCurrencyForCountry, 
  convertPrice, 
  formatPrice,
  getCurrencySymbol 
} from "@/lib/currency";
import { useLanguage } from "@/contexts/language-context";

interface CurrencyContextType {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  formatProductPrice: (priceInJOD: number) => string;
  getConvertedPrice: (priceInJOD: number) => number;
  getCurrencyLabel: () => string;
  isLoading: boolean;
  availableCurrencies: typeof currencies;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  const [currency, setCurrencyState] = useState<CurrencyCode>("JOD");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedCurrency = localStorage.getItem("asad-store-currency") as CurrencyCode;
    if (savedCurrency && currencies[savedCurrency]) {
      setCurrencyState(savedCurrency);
      setIsLoading(false);
    } else {
      detectCountryFromIP().then((countryCode) => {
        const detectedCurrency = getCurrencyForCountry(countryCode);
        setCurrencyState(detectedCurrency);
        localStorage.setItem("asad-store-currency", detectedCurrency);
        setIsLoading(false);
      });
    }
  }, []);

  const setCurrency = (newCurrency: CurrencyCode) => {
    setCurrencyState(newCurrency);
    localStorage.setItem("asad-store-currency", newCurrency);
  };

  const formatProductPrice = (priceInJOD: number): string => {
    if (priceInJOD === 0) {
      return language === "ar" ? "مجاناً" : "Free";
    }
    const converted = convertPrice(priceInJOD, currency);
    return formatPrice(converted, currency, language);
  };

  const getConvertedPrice = (priceInJOD: number): number => {
    return convertPrice(priceInJOD, currency);
  };

  const getCurrencyLabel = (): string => {
    return getCurrencySymbol(currency, language);
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        formatProductPrice,
        getConvertedPrice,
        getCurrencyLabel,
        isLoading,
        availableCurrencies: currencies,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
}
