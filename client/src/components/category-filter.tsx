import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/language-context";
import type { SubCategory } from "@shared/schema";

interface CategoryFilterProps {
  activeFilter: SubCategory | "all";
  onFilterChange: (filter: SubCategory | "all") => void;
  categoryType: "men" | "women" | "free";
}

const menFilterValues: (SubCategory | "all")[] = ["all", "pants", "tshirts", "shirts", "jackets", "accessories"];
const womenFilterValues: (SubCategory | "all")[] = ["all", "dresses", "blouses", "skirts", "pants", "jackets", "accessories"];
const freeFilterValues: (SubCategory | "all")[] = ["all", "pants", "tshirts", "shirts", "dresses", "blouses"];

export function CategoryFilter({ activeFilter, onFilterChange, categoryType }: CategoryFilterProps) {
  const { t } = useLanguage();
  
  const filterValues = categoryType === "men" 
    ? menFilterValues 
    : categoryType === "women" 
    ? womenFilterValues 
    : freeFilterValues;

  const getLabel = (value: SubCategory | "all") => {
    if (value === "all") return t.common.all;
    return t.subCategories[value as keyof typeof t.subCategories];
  };

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {filterValues.map((value) => (
        <Button
          key={value}
          variant={activeFilter === value ? "default" : "outline"}
          size="sm"
          onClick={() => onFilterChange(value)}
          className={cn(
            "transition-all",
            activeFilter === value && "shadow-md"
          )}
          data-testid={`button-filter-${value}`}
        >
          {getLabel(value)}
        </Button>
      ))}
    </div>
  );
}
