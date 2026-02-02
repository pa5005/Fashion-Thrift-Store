import { Link, useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowRight, ArrowLeft, ShoppingCart, Heart, Share2, Check, Zap, Gift, Loader2, ChevronLeft, ChevronRight, ZoomIn, X } from "lucide-react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLanguage } from "@/contexts/language-context";
import { useCart } from "@/contexts/cart-context";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { trackViewContent } from "@/lib/facebook-pixel";
import { SizeGuide } from "@/components/SizeGuide";
import { getSizeDisplayInfo } from "@/lib/sizeGuide";
import type { Product } from "@shared/schema";

const conditionColors = {
  excellent: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  good: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
  fair: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
};

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const { t, language, isRTL } = useLanguage();
  const { addToCart } = useCart();
  const { formatProductPrice } = useCurrency();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;
  
  useEffect(() => {
    window.scrollTo(0, 0);
    setSelectedImageIndex(0);
  }, [params.id]);
  
  const [freeCodeDialogOpen, setFreeCodeDialogOpen] = useState(false);
  const [freeCode, setFreeCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [zoomDialogOpen, setZoomDialogOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });
  
  const verifyFreeCodeMutation = useMutation({
    mutationFn: async (code: string) => {
      const res = await apiRequest("POST", "/api/verify-free-code", { code });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.valid) {
        // Store verified code in localStorage for checkout
        localStorage.setItem("verifiedFreeCode", data.code);
        setFreeCodeDialogOpen(false);
        setFreeCode("");
        setCodeError("");
        const product = products.find((p) => p.id === params.id);
        if (product) {
          addToCart(product);
          navigate("/checkout");
        }
      } else {
        setCodeError(language === "ar" ? "الكود غير صحيح أو مستخدم" : "Invalid or used code");
      }
    },
    onError: () => {
      setCodeError(language === "ar" ? "حدث خطأ، حاول مرة أخرى" : "Error occurred, try again");
    },
  });
  
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const product = products.find((p) => p.id === params.id);

  const productName = product ? (language === "ar" ? product.nameAr : product.name) : "";
  const productDesc = product ? (language === "ar" ? product.descriptionAr : product.description) : "";

  useDocumentTitle(
    product 
      ? `${productName} - ${t.common.storeName}` 
      : `${t.productDetail.productNotFound} - ${t.common.storeName}`,
    productDesc || (language === "ar" ? "تفاصيل المنتج في متجر أسد ستور" : "Product details at ASAD STORE")
  );

  // Track Facebook Pixel ViewContent event
  useEffect(() => {
    if (product) {
      trackViewContent(product.id, product.name, product.price, product.category);
    }
  }, [product?.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Skeleton className="h-8 w-32 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Skeleton className="aspect-[3/4] rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
            <svg
              className="w-12 h-12 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-4">{t.productDetail.productNotFound}</h1>
          <p className="text-muted-foreground mb-6">
            {t.productDetail.productNotFoundDesc}
          </p>
          <Link href="/">
            <Button data-testid="button-go-home">
              {t.common.goHome}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isFree = product.category === "free";
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const categoryPath = `/${product.category}`;

  return (
    <div className="min-h-screen py-6 md:py-8 scroll-smooth">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground mb-6 md:mb-8 overflow-x-auto pb-2">
          <Link href="/" className="hover:text-primary transition-colors whitespace-nowrap">{t.nav.home}</Link>
          <Arrow className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
          <Link href={categoryPath} className="hover:text-primary transition-colors whitespace-nowrap">
            {t.nav[product.category as keyof typeof t.nav]}
          </Link>
          <Arrow className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
          <span className="text-foreground truncate">{productName}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
          {(() => {
            let imagesList: string[] = [];
            try {
              imagesList = product.images ? (typeof product.images === 'string' ? JSON.parse(product.images) : product.images) : [];
            } catch {
              imagesList = [];
            }
            const allImages = product.imageUrl ? [product.imageUrl, ...imagesList] : imagesList;
            const hasMultipleImages = allImages.length > 1;
            const safeIndex = Math.max(0, Math.min(selectedImageIndex, allImages.length - 1));
            const currentImage = allImages[safeIndex] || product.imageUrl;
            
            return (
              <div className="relative">
                <div 
                  className="aspect-square sm:aspect-[3/4] rounded-lg overflow-hidden bg-muted relative cursor-zoom-in"
                  onClick={() => {
                    setZoomDialogOpen(true);
                    setZoomLevel(1);
                    setZoomPosition({ x: 50, y: 50 });
                  }}
                >
                  <img
                    src={currentImage}
                    alt={`${productName} - ${safeIndex + 1}`}
                    className="w-full h-full object-cover"
                    data-testid="img-product-main"
                  />
                  <Button
                    size="icon"
                    variant="secondary"
                    className="absolute bottom-3 start-3"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomDialogOpen(true);
                      setZoomLevel(1);
                      setZoomPosition({ x: 50, y: 50 });
                    }}
                    data-testid="button-zoom-image"
                  >
                    <ZoomIn className="h-5 w-5" />
                  </Button>
                  {hasMultipleImages && (
                    <>
                      <Button
                        size="icon"
                        variant="secondary"
                        className="absolute start-2 top-1/2 -translate-y-1/2"
                        onClick={() => setSelectedImageIndex((i) => i === 0 ? allImages.length - 1 : i - 1)}
                        data-testid="button-prev-image"
                      >
                        {isRTL ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
                      </Button>
                      <Button
                        size="icon"
                        variant="secondary"
                        className="absolute end-2 top-1/2 -translate-y-1/2"
                        onClick={() => setSelectedImageIndex((i) => i === allImages.length - 1 ? 0 : i + 1)}
                        data-testid="button-next-image"
                      >
                        {isRTL ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                      </Button>
                      <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                        {allImages.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedImageIndex(idx)}
                            className={cn(
                              "w-2 h-2 rounded-full transition-colors",
                              idx === safeIndex ? "bg-white" : "bg-white/50"
                            )}
                            data-testid={`button-dot-${idx}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex flex-col gap-2">
                  {isFree && (
                    <Badge className="bg-accent text-accent-foreground text-base px-4 py-1">
                      {t.common.freeLabel}
                    </Badge>
                  )}
                  {hasDiscount && !isFree && (
                    <Badge className="bg-destructive text-destructive-foreground text-base px-4 py-1">
                      {t.common.discount}
                    </Badge>
                  )}
                </div>
                {hasMultipleImages && (
                  <div className="mt-3 grid grid-cols-5 sm:grid-cols-6 gap-2">
                    {allImages.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImageIndex(idx)}
                        className={cn(
                          "aspect-square rounded border-2 overflow-hidden transition-all",
                          idx === safeIndex ? "border-primary ring-1 ring-primary" : "border-transparent opacity-70 hover:opacity-100"
                        )}
                        data-testid={`button-thumbnail-${idx}`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${productName} - ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          <div>
            <div className="flex items-center gap-2 mb-3 sm:mb-4 flex-wrap">
              <Badge variant="outline" className="text-xs sm:text-sm">{t.nav[product.category as keyof typeof t.nav]}</Badge>
              <Badge variant="outline" className="text-xs sm:text-sm">{t.subCategories[product.subCategory as keyof typeof t.subCategories]}</Badge>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4" data-testid="text-product-name">
              {productName}
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground mb-4 sm:mb-6">
              {productDesc}
            </p>

            <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6 flex-wrap">
              {isFree ? (
                <span className="text-3xl sm:text-4xl font-bold text-accent">{t.common.free}</span>
              ) : (
                <>
                  <span className="text-3xl sm:text-4xl font-bold text-primary" data-testid="text-product-price">
                    {formatProductPrice(product.price)}
                  </span>
                  {hasDiscount && (
                    <span className="text-lg sm:text-xl text-muted-foreground line-through">
                      {formatProductPrice(product.originalPrice!)}
                    </span>
                  )}
                </>
              )}
            </div>

            <Card className="mb-4 sm:mb-6 border-card-border">
              <CardContent className="p-3 sm:p-4 grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm text-muted-foreground">{t.common.size}</p>
                    <SizeGuide />
                  </div>
                  {(() => {
                    const sizeInfo = getSizeDisplayInfo(product.size, product.category);
                    return (
                      <div className="space-y-1">
                        <Badge variant="secondary" className="text-base">
                          {product.size}
                        </Badge>
                        {sizeInfo.equivalents.length > 0 && (
                          <p className="text-xs text-muted-foreground">
                            {language === "ar" ? "يناسب أيضاً:" : "Also fits:"} {sizeInfo.equivalents.join(" / ")}
                          </p>
                        )}
                        {sizeInfo.measurements && (
                          <p className="text-xs text-muted-foreground">
                            {sizeInfo.measurements}
                          </p>
                        )}
                      </div>
                    );
                  })()}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t.common.color}</p>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded-full border-2 border-border"
                      style={{ backgroundColor: product.color }}
                    />
                    <span>{language === "ar" ? product.colorAr : product.color}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t.common.condition}</p>
                  <Badge variant="outline" className={conditionColors[product.condition]}>
                    {t.condition[product.condition]}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{language === "ar" ? "حالة المنتج" : "Product Status"}</p>
                  {product.isNew ? (
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20">
                      {language === "ar" ? "جديد" : "New"}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">
                      {language === "ar" ? "مستعمل" : "Used"}
                    </Badge>
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t.common.availability}</p>
                  {product.inStock ? (
                    <Badge variant="outline" className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20">
                      <Check className="w-3 h-3 ltr:mr-1 rtl:ml-1" />
                      {t.common.available}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20">
                      {t.common.unavailable}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {(product.availableSizes || product.availableColors) && (
              <Card className="mb-4 sm:mb-6 border-card-border">
                <CardContent className="p-3 sm:p-4 space-y-4">
                  {product.availableSizes && (() => {
                    const availableSizes: string[] = JSON.parse(product.availableSizes);
                    return availableSizes.length > 0 && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {language === "ar" ? "الأحجام المتوفرة" : "Available Sizes"}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {availableSizes.map(size => (
                            <Badge key={size} variant="outline" className="text-sm">
                              {size}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                  {product.availableColors && (() => {
                    const availableColors: Array<{hex: string; ar: string; en: string}> = JSON.parse(product.availableColors);
                    return availableColors.length > 0 && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {language === "ar" ? "الألوان المتوفرة" : "Available Colors"}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {availableColors.map(color => (
                            <Badge key={color.hex} variant="outline" className="text-sm gap-1.5">
                              <div 
                                className="w-3 h-3 rounded-full border" 
                                style={{ backgroundColor: color.hex }}
                              />
                              {language === "ar" ? color.ar : color.en}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            )}

            <div className="flex flex-col gap-3 mb-4 sm:mb-6">
              <Button 
                size="lg" 
                className="w-full gap-2 min-h-[52px] text-base"
                disabled={!product.inStock}
                onClick={() => {
                  if (isFree) {
                    // Check if there's already a verified code stored
                    const storedCode = localStorage.getItem("verifiedFreeCode");
                    if (storedCode) {
                      // Already verified, proceed to checkout
                      addToCart(product);
                      navigate("/checkout");
                    } else {
                      setFreeCodeDialogOpen(true);
                    }
                  } else {
                    addToCart(product);
                    navigate("/checkout");
                  }
                }}
                data-testid="button-buy-now"
              >
                {isFree ? <Gift className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                {isFree 
                  ? (language === "ar" ? "احصل عليه الآن" : "Get it Now")
                  : (language === "ar" ? "اشتري الآن" : "Buy Now")
                }
              </Button>
              {!isFree && (
                <Button 
                  size="lg" 
                  variant="outline"
                  className="w-full gap-2 min-h-[52px] text-base"
                  disabled={!product.inStock}
                  onClick={() => {
                    addToCart(product);
                    toast({
                      title: language === "ar" ? "تمت الإضافة للسلة" : "Added to cart",
                      description: language === "ar" ? productName : productName,
                    });
                  }}
                  data-testid="button-add-to-cart"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {t.common.addToCart}
                </Button>
              )}
            </div>

            <Dialog open={freeCodeDialogOpen} onOpenChange={setFreeCodeDialogOpen}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {language === "ar" ? "أدخل كود الحصول على المنتج" : "Enter Product Code"}
                  </DialogTitle>
                  <DialogDescription>
                    {language === "ar" 
                      ? "يرجى إدخال الكود الذي حصلت عليه للمتابعة"
                      : "Please enter the code you received to continue"
                    }
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="free-code">
                      {language === "ar" ? "الكود" : "Code"}
                    </Label>
                    <Input
                      id="free-code"
                      value={freeCode}
                      onChange={(e) => {
                        setFreeCode(e.target.value);
                        setCodeError("");
                      }}
                      placeholder={language === "ar" ? "أدخل الكود هنا" : "Enter code here"}
                      className="text-center text-lg tracking-widest"
                      data-testid="input-free-code"
                    />
                    {codeError && (
                      <p className="text-sm text-destructive">{codeError}</p>
                    )}
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => verifyFreeCodeMutation.mutate(freeCode)}
                    disabled={!freeCode.trim() || verifyFreeCodeMutation.isPending}
                    data-testid="button-verify-free-code"
                  >
                    {verifyFreeCodeMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin ltr:mr-2 rtl:ml-2" />
                    ) : null}
                    {language === "ar" ? "تأكيد" : "Confirm"}
                  </Button>
                  
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">
                        {language === "ar" ? "أو" : "or"}
                      </span>
                    </div>
                  </div>
                  
                  <Link href={`/get-free-code?productId=${params.id}`}>
                    <Button
                      variant="outline"
                      className="w-full gap-2"
                      onClick={() => setFreeCodeDialogOpen(false)}
                      data-testid="button-get-code"
                    >
                      <Gift className="w-4 h-4" />
                      {language === "ar" 
                        ? "ليس لديك كود؟ اضغط هنا للحصول عليه" 
                        : "Don't have a code? Click here to get one"}
                    </Button>
                  </Link>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={zoomDialogOpen} onOpenChange={setZoomDialogOpen}>
              <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 bg-black/95 border-0">
                <DialogHeader className="absolute top-4 start-4 end-4 z-10 flex flex-row items-center justify-between">
                  <DialogTitle className="text-white sr-only">
                    {language === "ar" ? "تكبير الصورة" : "Image Zoom"}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    {language === "ar" ? "اضغط للتكبير أو التصغير" : "Click to zoom in or out"}
                  </DialogDescription>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setZoomLevel(z => Math.max(1, z - 0.5))}
                      disabled={zoomLevel <= 1}
                      data-testid="button-zoom-out"
                    >
                      {language === "ar" ? "تصغير -" : "Zoom -"}
                    </Button>
                    <span className="text-white text-sm min-w-[50px] text-center">
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setZoomLevel(z => Math.min(4, z + 0.5))}
                      disabled={zoomLevel >= 4}
                      data-testid="button-zoom-in"
                    >
                      {language === "ar" ? "تكبير +" : "Zoom +"}
                    </Button>
                  </div>
                  <Button
                    size="icon"
                    variant="outline"
                    className="bg-white/10 border-white/20 text-white"
                    onClick={() => setZoomDialogOpen(false)}
                    data-testid="button-close-zoom"
                  >
                    <X className="h-6 w-6" />
                  </Button>
                </DialogHeader>
                <div 
                  className="w-full h-[90vh] overflow-auto flex items-center justify-center"
                  onMouseMove={(e) => {
                    if (zoomLevel > 1) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = ((e.clientX - rect.left) / rect.width) * 100;
                      const y = ((e.clientY - rect.top) / rect.height) * 100;
                      setZoomPosition({ x, y });
                    }
                  }}
                >
                  {(() => {
                    let imagesList: string[] = [];
                    try {
                      imagesList = product.images ? (typeof product.images === 'string' ? JSON.parse(product.images) : product.images) : [];
                    } catch {
                      imagesList = [];
                    }
                    const allImages = product.imageUrl ? [product.imageUrl, ...imagesList] : imagesList;
                    const safeIndex = Math.max(0, Math.min(selectedImageIndex, allImages.length - 1));
                    const currentImage = allImages[safeIndex] || product.imageUrl;
                    
                    return (
                      <img
                        src={currentImage}
                        alt={`${productName} - ${language === "ar" ? "تكبير" : "Zoomed"}`}
                        className="max-w-none transition-transform duration-200"
                        style={{
                          transform: `scale(${zoomLevel})`,
                          transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                          cursor: zoomLevel > 1 ? 'move' : 'zoom-in'
                        }}
                        onClick={() => {
                          if (zoomLevel < 4) {
                            setZoomLevel(z => Math.min(4, z + 0.5));
                          } else {
                            setZoomLevel(1);
                          }
                        }}
                        data-testid="img-zoomed"
                      />
                    );
                  })()}
                </div>
              </DialogContent>
            </Dialog>

            <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
              <Button variant="ghost" size="sm" className="gap-2 min-h-[44px]" data-testid="button-favorite">
                <Heart className="w-4 h-4" />
                <span className="text-sm">{t.productDetail.addToFavorites}</span>
              </Button>
              <Button variant="ghost" size="sm" className="gap-2 min-h-[44px]" data-testid="button-share">
                <Share2 className="w-4 h-4" />
                <span className="text-sm">{t.productDetail.shareProduct}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
