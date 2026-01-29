import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SubCategory } from "@shared/schema";

interface CategoryFilterProps {
  activeFilter: SubCategory | "all";
  onFilterChange: (filter: SubCategory | "all") => void;
  categoryType: "men" | "women" | "free";
}

const menFilters: { value: SubCategory | "all"; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "pants", label: "بناطيل" },
  { value: "tshirts", label: "تيشيرتات" },
  { value: "shirts", label: "قمصان" },
  { value: "jackets", label: "جاكيتات" },
  { value: "accessories", label: "اكسسوارات" },
];

const womenFilters: { value: SubCategory | "all"; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "dresses", label: "فساتين" },
  { value: "blouses", label: "بلوزات" },
  { value: "skirts", label: "تنانير" },
  { value: "pants", label: "بناطيل" },
  { value: "jackets", label: "جاكيتات" },
  { value: "accessories", label: "اكسسوارات" },
];

const freeFilters: { value: SubCategory | "all"; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "pants", label: "بناطيل" },
  { value: "tshirts", label: "تيشيرتات" },
  { value: "shirts", label: "قمصان" },
  { value: "dresses", label: "فساتين" },
  { value: "blouses", label: "بلوزات" },
];

export function CategoryFilter({ activeFilter, onFilterChange, categoryType }: CategoryFilterProps) {
  const filters = categoryType === "men" 
    ? menFilters 
    : categoryType === "women" 
    ? womenFilters 
    : freeFilters;

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {filters.map((filter) => (
        <Button
          key={filter.value}
          variant={activeFilter === filter.value ? "default" : "outline"}
          size="sm"
          onClick={() => onFilterChange(filter.value)}
          className={cn(
            "transition-all",
            activeFilter === filter.value && "shadow-md"
          )}
          data-testid={`button-filter-${filter.value}`}
        >
          {filter.label}
        </Button>
      ))}
    </div>
  );
}
