import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Ruler, HelpCircle } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";
import {
  womenClothingSizeConversion,
  menClothingSizeConversion,
  womenShoeSizeConversion,
  menShoeSizeConversion,
  pantsSizeConversion,
  sizeGuideTranslations,
} from "@/lib/sizeGuide";

export function SizeGuide() {
  const { language, isRTL } = useLanguage();
  const t = sizeGuideTranslations[language as keyof typeof sizeGuideTranslations];
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" data-testid="button-size-guide">
          <Ruler className="h-4 w-4" />
          {t.sizeGuide}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" dir={isRTL ? "rtl" : "ltr"}>
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Ruler className="h-5 w-5" />
            {t.sizeGuide}
          </DialogTitle>
          <DialogDescription>
            {t.findYourSize}
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="women-clothing" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-4">
            <TabsTrigger value="women-clothing" className="text-xs md:text-sm">
              {t.womenClothing}
            </TabsTrigger>
            <TabsTrigger value="men-clothing" className="text-xs md:text-sm">
              {t.menClothing}
            </TabsTrigger>
            <TabsTrigger value="women-shoes" className="text-xs md:text-sm">
              {t.womenShoes}
            </TabsTrigger>
            <TabsTrigger value="men-shoes" className="text-xs md:text-sm">
              {t.menShoes}
            </TabsTrigger>
            <TabsTrigger value="pants" className="text-xs md:text-sm">
              {t.pants}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="women-clothing">
            <div className="space-y-4">
              <div className="bg-muted/50 p-3 rounded-lg">
                <h4 className="font-medium flex items-center gap-2 mb-2">
                  <HelpCircle className="h-4 w-4" />
                  {t.howToMeasure}
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• <strong>{t.bust}:</strong> {t.bustGuide}</li>
                  <li>• <strong>{t.waist}:</strong> {t.waistGuide}</li>
                  <li>• <strong>{t.hips}:</strong> {t.hipsGuide}</li>
                </ul>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="p-2 text-start">{language === "ar" ? "قياسي" : "Standard"}</th>
                      <th className="p-2 text-start">EU</th>
                      <th className="p-2 text-start">UK</th>
                      <th className="p-2 text-start">US</th>
                      <th className="p-2 text-start">{t.bust} (cm)</th>
                      <th className="p-2 text-start">{t.waist} (cm)</th>
                      <th className="p-2 text-start">{t.hips} (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {womenClothingSizeConversion.map((row, i) => (
                      <tr key={i} className="border-b hover:bg-muted/20">
                        <td className="p-2 font-medium">{row.standard}</td>
                        <td className="p-2">{row.eu}</td>
                        <td className="p-2">{row.uk}</td>
                        <td className="p-2">{row.us}</td>
                        <td className="p-2">{row.bust}</td>
                        <td className="p-2">{row.waist}</td>
                        <td className="p-2">{row.hips}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="men-clothing">
            <div className="space-y-4">
              <div className="bg-muted/50 p-3 rounded-lg">
                <h4 className="font-medium flex items-center gap-2 mb-2">
                  <HelpCircle className="h-4 w-4" />
                  {t.howToMeasure}
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• <strong>{t.chest}:</strong> {t.bustGuide}</li>
                  <li>• <strong>{t.waist}:</strong> {t.waistGuide}</li>
                  <li>• <strong>{t.hips}:</strong> {t.hipsGuide}</li>
                </ul>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="p-2 text-start">{language === "ar" ? "قياسي" : "Standard"}</th>
                      <th className="p-2 text-start">EU</th>
                      <th className="p-2 text-start">UK</th>
                      <th className="p-2 text-start">US</th>
                      <th className="p-2 text-start">{t.chest} (cm)</th>
                      <th className="p-2 text-start">{t.waist} (cm)</th>
                      <th className="p-2 text-start">{t.hips} (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menClothingSizeConversion.map((row, i) => (
                      <tr key={i} className="border-b hover:bg-muted/20">
                        <td className="p-2 font-medium">{row.standard}</td>
                        <td className="p-2">{row.eu}</td>
                        <td className="p-2">{row.uk}</td>
                        <td className="p-2">{row.us}</td>
                        <td className="p-2">{row.chest}</td>
                        <td className="p-2">{row.waist}</td>
                        <td className="p-2">{row.hips}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="women-shoes">
            <div className="space-y-4">
              <div className="bg-muted/50 p-3 rounded-lg">
                <h4 className="font-medium flex items-center gap-2 mb-2">
                  <HelpCircle className="h-4 w-4" />
                  {t.howToMeasure}
                </h4>
                <p className="text-sm text-muted-foreground">
                  <strong>{t.footLength}:</strong> {t.footGuide}
                </p>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="p-2 text-start">EU</th>
                      <th className="p-2 text-start">UK</th>
                      <th className="p-2 text-start">US</th>
                      <th className="p-2 text-start">{t.footLength} (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {womenShoeSizeConversion.map((row, i) => (
                      <tr key={i} className="border-b hover:bg-muted/20">
                        <td className="p-2 font-medium">{row.eu}</td>
                        <td className="p-2">{row.uk}</td>
                        <td className="p-2">{row.us}</td>
                        <td className="p-2">{row.cm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="men-shoes">
            <div className="space-y-4">
              <div className="bg-muted/50 p-3 rounded-lg">
                <h4 className="font-medium flex items-center gap-2 mb-2">
                  <HelpCircle className="h-4 w-4" />
                  {t.howToMeasure}
                </h4>
                <p className="text-sm text-muted-foreground">
                  <strong>{t.footLength}:</strong> {t.footGuide}
                </p>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="p-2 text-start">EU</th>
                      <th className="p-2 text-start">UK</th>
                      <th className="p-2 text-start">US</th>
                      <th className="p-2 text-start">{t.footLength} (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menShoeSizeConversion.map((row, i) => (
                      <tr key={i} className="border-b hover:bg-muted/20">
                        <td className="p-2 font-medium">{row.eu}</td>
                        <td className="p-2">{row.uk}</td>
                        <td className="p-2">{row.us}</td>
                        <td className="p-2">{row.cm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="pants">
            <div className="space-y-4">
              <div className="bg-muted/50 p-3 rounded-lg">
                <h4 className="font-medium flex items-center gap-2 mb-2">
                  <HelpCircle className="h-4 w-4" />
                  {t.howToMeasure}
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• <strong>{t.waist}:</strong> {t.waistGuide}</li>
                  <li>• <strong>{t.hips}:</strong> {t.hipsGuide}</li>
                </ul>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="p-2 text-start">{t.size}</th>
                      <th className="p-2 text-start">{t.waist} (cm)</th>
                      <th className="p-2 text-start">{t.hips} (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pantsSizeConversion.map((row, i) => (
                      <tr key={i} className="border-b hover:bg-muted/20">
                        <td className="p-2 font-medium">{row.size}</td>
                        <td className="p-2">{row.waistCm}</td>
                        <td className="p-2">{row.hipsCm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

// Mini size badge that shows equivalents
export function SizeBadge({ size, category }: { size: string; category: string }) {
  const { language } = useLanguage();
  const gender = category === "women" ? "women" : "men";
  
  // Get equivalent sizes
  const { getSizeDisplayInfo } = require("@/lib/sizeGuide");
  const info = getSizeDisplayInfo(size, category);
  
  if (info.equivalents.length === 0 && !info.measurements) {
    return <span>{size}</span>;
  }
  
  return (
    <span className="inline-flex items-center gap-1">
      <span className="font-medium">{size}</span>
      {info.equivalents.length > 0 && (
        <span className="text-xs text-muted-foreground">
          ({info.equivalents.slice(0, 2).join(" / ")})
        </span>
      )}
    </span>
  );
}
