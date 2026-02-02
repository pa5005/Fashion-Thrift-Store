import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/language-context";
import type { Product, SubCategory } from "@shared/schema";
import { Search, SlidersHorizontal, X } from "lucide-react";

const sizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "28", "30", "32", "34", "36", "38", "40", "42", "44"];
const conditions = ["excellent", "good", "fair"];

const colors = [
  { value: "#000000", labelAr: "أسود", labelEn: "Black" },
  { value: "#FFFFFF", labelAr: "أبيض", labelEn: "White" },
  { value: "#1E3A5F", labelAr: "كحلي", labelEn: "Navy" },
  { value: "#808080", labelAr: "رمادي", labelEn: "Gray" },
  { value: "#8B4513", labelAr: "بني", labelEn: "Brown" },
  { value: "#F5DEB3", labelAr: "بيج", labelEn: "Beige" },
  { value: "#FF69B4", labelAr: "وردي", labelEn: "Pink" },
  { value: "#FF0000", labelAr: "أحمر", labelEn: "Red" },
  { value: "#800000", labelAr: "كستنائي", labelEn: "Maroon" },
  { value: "#FFA500", labelAr: "برتقالي", labelEn: "Orange" },
  { value: "#FFD700", labelAr: "ذهبي", labelEn: "Gold" },
  { value: "#FFFF00", labelAr: "أصفر", labelEn: "Yellow" },
  { value: "#008000", labelAr: "أخضر", labelEn: "Green" },
  { value: "#008080", labelAr: "تركواز", labelEn: "Teal" },
  { value: "#0000FF", labelAr: "أزرق", labelEn: "Blue" },
  { value: "#87CEEB", labelAr: "أزرق سماوي", labelEn: "Sky Blue" },
  { value: "#800080", labelAr: "بنفسجي", labelEn: "Purple" },
  { value: "#E6E6FA", labelAr: "لافندر", labelEn: "Lavender" },
  { value: "#MULTI", labelAr: "متعدد الألوان", labelEn: "Multicolor" },
];

export interface FilterState {
  search: string;
  subCategory: SubCategory | "all";
  sizes: string[];
  colors: string[];
  condition: string;
  priceRange: [number, number];
  brand: string;
}

interface AdvancedFilterProps {
  products: Product[];
  categoryType: "men" | "women" | "free" | "all";
  onFilteredProducts: (products: Product[]) => void;
}

const menSubCategories: (SubCategory | "all")[] = ["all", "pants", "tshirts", "shirts", "jackets", "accessories"];
const womenSubCategories: (SubCategory | "all")[] = ["all", "dresses", "blouses", "skirts", "pants", "jackets", "khaleeji", "accessories"];
const freeSubCategories: (SubCategory | "all")[] = ["all", "pants", "tshirts", "shirts", "dresses", "blouses", "khaleeji", "accessories"];
const allSubCategories: (SubCategory | "all")[] = ["all", "pants", "tshirts", "shirts", "jackets", "dresses", "blouses", "skirts", "khaleeji", "accessories"];

export function AdvancedFilter({ products, categoryType, onFilteredProducts }: AdvancedFilterProps) {
  const { t, language } = useLanguage();
  const isRTL = language === "ar";

  const [filters, setFilters] = useState<FilterState>({
    search: "",
    subCategory: "all",
    sizes: [],
    colors: [],
    condition: "",
    priceRange: [0, 100],
    brand: "",
  });

  const [isOpen, setIsOpen] = useState(false);

  const subCategories = categoryType === "men" 
    ? menSubCategories 
    : categoryType === "women" 
    ? womenSubCategories 
    : categoryType === "all"
    ? allSubCategories
    : freeSubCategories;

  const uniqueBrands = Array.from(new Set(products.map(p => p.brand).filter(Boolean))).sort() as string[];
  const maxPrice = Math.max(...products.map(p => p.price), 100);

  const getSubCategoryLabel = (value: SubCategory | "all") => {
    if (value === "all") return t.common.all;
    return t.subCategories[value as keyof typeof t.subCategories] || value;
  };

  const applyFilters = (newFilters: FilterState) => {
    let filtered = [...products];

    if (newFilters.search) {
      const searchLower = newFilters.search.toLowerCase();
      filtered = filtered.filter(p => 
        p.nameAr?.toLowerCase().includes(searchLower) ||
        p.name?.toLowerCase().includes(searchLower) ||
        p.brand?.toLowerCase().includes(searchLower) ||
        p.descriptionAr?.toLowerCase().includes(searchLower) ||
        p.description?.toLowerCase().includes(searchLower) ||
        p.colorAr?.toLowerCase().includes(searchLower)
      );
    }

    if (newFilters.subCategory !== "all") {
      filtered = filtered.filter(p => p.subCategory === newFilters.subCategory);
    }

    if (newFilters.sizes.length > 0) {
      filtered = filtered.filter(p => newFilters.sizes.includes(p.size || ""));
    }

    if (newFilters.colors.length > 0) {
      filtered = filtered.filter(p => newFilters.colors.includes(p.color || ""));
    }

    if (newFilters.condition) {
      filtered = filtered.filter(p => p.condition === newFilters.condition);
    }

    if (newFilters.priceRange[0] > 0 || newFilters.priceRange[1] < maxPrice) {
      filtered = filtered.filter(p => 
        p.price >= newFilters.priceRange[0] && p.price <= newFilters.priceRange[1]
      );
    }

    if (newFilters.brand) {
      filtered = filtered.filter(p => p.brand === newFilters.brand);
    }

    onFilteredProducts(filtered);
  };

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    applyFilters(newFilters);
  };

  const toggleSize = (size: string) => {
    const newSizes = filters.sizes.includes(size)
      ? filters.sizes.filter(s => s !== size)
      : [...filters.sizes, size];
    updateFilter("sizes", newSizes);
  };

  const toggleColor = (color: string) => {
    const newColors = filters.colors.includes(color)
      ? filters.colors.filter(c => c !== color)
      : [...filters.colors, color];
    updateFilter("colors", newColors);
  };

  const clearFilters = () => {
    const newFilters: FilterState = {
      search: "",
      subCategory: "all",
      sizes: [],
      colors: [],
      condition: "",
      priceRange: [0, maxPrice],
      brand: "",
    };
    setFilters(newFilters);
    applyFilters(newFilters);
  };

  const activeFilterCount = 
    (filters.search ? 1 : 0) +
    (filters.subCategory !== "all" ? 1 : 0) +
    filters.sizes.length +
    filters.colors.length +
    (filters.condition ? 1 : 0) +
    (filters.priceRange[0] > 0 || filters.priceRange[1] < maxPrice ? 1 : 0) +
    (filters.brand ? 1 : 0);

  const conditionLabels = {
    excellent: isRTL ? "ممتاز" : "Excellent",
    good: isRTL ? "جيد جداً" : "Very Good",
    fair: isRTL ? "جيد" : "Good",
  };

  return (
    <div className="space-y-4 mb-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className={cn(
            "absolute top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground",
            isRTL ? "right-3" : "left-3"
          )} />
          <Input
            placeholder={isRTL ? "ابحث عن منتج، ماركة، لون..." : "Search product, brand, color..."}
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            className={cn("h-11", isRTL ? "pr-10" : "pl-10")}
            data-testid="input-search"
          />
          {filters.search && (
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "absolute top-1/2 -translate-y-1/2 h-6 w-6",
                isRTL ? "left-2" : "right-2"
              )}
              onClick={() => updateFilter("search", "")}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>

        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="h-11 gap-2" data-testid="button-filters">
              <SlidersHorizontal className="h-4 w-4" />
              {isRTL ? "فلترة" : "Filters"}
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="h-5 w-5 p-0 justify-center">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side={isRTL ? "right" : "left"} className="w-[320px] sm:w-[400px] overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="flex items-center justify-between">
                {isRTL ? "فلترة المنتجات" : "Filter Products"}
                {activeFilterCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    {isRTL ? "مسح الكل" : "Clear all"}
                  </Button>
                )}
              </SheetTitle>
            </SheetHeader>

            <div className="mt-6 space-y-6">
              <div>
                <h4 className="font-medium mb-3">{isRTL ? "الفئة" : "Category"}</h4>
                <div className="flex flex-wrap gap-2">
                  {subCategories.map((cat) => (
                    <Button
                      key={cat}
                      variant={filters.subCategory === cat ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateFilter("subCategory", cat)}
                      data-testid={`button-category-${cat}`}
                    >
                      {getSubCategoryLabel(cat)}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">{isRTL ? "المقاس" : "Size"}</h4>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <Button
                      key={size}
                      variant={filters.sizes.includes(size) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleSize(size)}
                      className="min-w-[48px]"
                      data-testid={`button-size-${size}`}
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">{isRTL ? "اللون" : "Color"}</h4>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => toggleColor(color.value)}
                      className={cn(
                        "w-8 h-8 rounded-full border-2 transition-all",
                        filters.colors.includes(color.value) 
                          ? "ring-2 ring-primary ring-offset-2" 
                          : "hover:scale-110",
                        color.value === "#FFFFFF" && "border-gray-300"
                      )}
                      style={{ 
                        backgroundColor: color.value === "#MULTI" 
                          ? "linear-gradient(45deg, red, orange, yellow, green, blue, purple)" 
                          : color.value,
                        background: color.value === "#MULTI" 
                          ? "linear-gradient(45deg, red, orange, yellow, green, blue, purple)" 
                          : color.value
                      }}
                      title={isRTL ? color.labelAr : color.labelEn}
                      data-testid={`button-color-${color.labelEn.toLowerCase()}`}
                    />
                  ))}
                </div>
                {filters.colors.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {filters.colors.map(c => {
                      const colorObj = colors.find(col => col.value === c);
                      return (
                        <Badge key={c} variant="secondary" className="gap-1">
                          <div 
                            className="w-3 h-3 rounded-full border"
                            style={{ backgroundColor: c === "#MULTI" ? undefined : c }}
                          />
                          {isRTL ? colorObj?.labelAr : colorObj?.labelEn}
                          <X 
                            className="h-3 w-3 cursor-pointer" 
                            onClick={() => toggleColor(c)}
                          />
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-medium mb-3">{isRTL ? "الحالة" : "Condition"}</h4>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={!filters.condition ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateFilter("condition", "")}
                  >
                    {isRTL ? "الكل" : "All"}
                  </Button>
                  {conditions.map((cond) => (
                    <Button
                      key={cond}
                      variant={filters.condition === cond ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateFilter("condition", cond)}
                      data-testid={`button-condition-${cond}`}
                    >
                      {conditionLabels[cond as keyof typeof conditionLabels]}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">
                  {isRTL ? "نطاق السعر" : "Price Range"} 
                  <span className="text-muted-foreground text-sm mr-2 ml-2">
                    ({filters.priceRange[0]} - {filters.priceRange[1]} {isRTL ? "دينار" : "JOD"})
                  </span>
                </h4>
                <Slider
                  value={filters.priceRange}
                  onValueChange={(value) => updateFilter("priceRange", value as [number, number])}
                  max={maxPrice}
                  min={0}
                  step={1}
                  className="mt-2"
                  data-testid="slider-price"
                />
              </div>

              {uniqueBrands.length > 0 && (
                <div>
                  <h4 className="font-medium mb-3">{isRTL ? "الماركة" : "Brand"}</h4>
                  <Select value={filters.brand} onValueChange={(v) => updateFilter("brand", v)}>
                    <SelectTrigger data-testid="select-brand">
                      <SelectValue placeholder={isRTL ? "اختر الماركة" : "Select brand"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-brands">{isRTL ? "كل الماركات" : "All brands"}</SelectItem>
                      {uniqueBrands.map((brand) => (
                        <SelectItem key={brand} value={brand || "unknown"}>
                          {brand}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Button 
                className="w-full" 
                onClick={() => setIsOpen(false)}
                data-testid="button-apply-filters"
              >
                {isRTL ? "تطبيق الفلاتر" : "Apply Filters"}
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex flex-wrap gap-2">
        {subCategories.map((cat) => (
          <Button
            key={cat}
            variant={filters.subCategory === cat ? "default" : "outline"}
            size="sm"
            onClick={() => updateFilter("subCategory", cat)}
            className={cn(
              "transition-all",
              filters.subCategory === cat && "shadow-md"
            )}
            data-testid={`button-quick-filter-${cat}`}
          >
            {getSubCategoryLabel(cat)}
          </Button>
        ))}
      </div>

      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {isRTL ? "الفلاتر النشطة:" : "Active filters:"}
          </span>
          {filters.sizes.map(size => (
            <Badge key={size} variant="secondary" className="gap-1">
              {size}
              <X className="h-3 w-3 cursor-pointer" onClick={() => toggleSize(size)} />
            </Badge>
          ))}
          {filters.colors.map(c => {
            const colorObj = colors.find(col => col.value === c);
            return (
              <Badge key={c} variant="secondary" className="gap-1">
                <div 
                  className="w-3 h-3 rounded-full border"
                  style={{ backgroundColor: c === "#MULTI" ? undefined : c }}
                />
                {isRTL ? colorObj?.labelAr : colorObj?.labelEn}
                <X className="h-3 w-3 cursor-pointer" onClick={() => toggleColor(c)} />
              </Badge>
            );
          })}
          {filters.condition && (
            <Badge variant="secondary" className="gap-1">
              {conditionLabels[filters.condition as keyof typeof conditionLabels]}
              <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilter("condition", "")} />
            </Badge>
          )}
          {filters.brand && (
            <Badge variant="secondary" className="gap-1">
              {filters.brand}
              <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilter("brand", "")} />
            </Badge>
          )}
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs">
            {isRTL ? "مسح الكل" : "Clear all"}
          </Button>
        </div>
      )}
    </div>
  );
}
