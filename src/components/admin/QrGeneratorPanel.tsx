import { useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSiteData } from "@/context/SiteDataContext";
import { buildWhatsAppUrl } from "@/lib/contactHelpers";
import { isSafeUrl } from "@/lib/validation";

export function QrGeneratorPanel() {
  const { data } = useSiteData();
  const originDefault = typeof window !== "undefined" ? window.location.origin : "https://jay-ganesh.onrender.com";
  const [siteBaseUrl, setSiteBaseUrl] = useState(originDefault);
  const portfolioQrRef = useRef<HTMLDivElement>(null);
  const waQrRef = useRef<HTMLDivElement>(null);

  const isValidBase = isSafeUrl(siteBaseUrl, { allowRelative: false });
  const safeBase = (isValidBase ? siteBaseUrl.trim() : originDefault).replace(/\/$/, "");
  const portfolioUrl = `${safeBase}/portfolio`;
  const whatsappUrl = buildWhatsAppUrl(data.config.contact.whatsapp, data.config.contact.whatsappPrefill);

  const downloadSvg = (ref: React.RefObject<HTMLDivElement | null>, filename: string) => {
    const svg = ref.current?.querySelector("svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Shop Counter QR Codes</h2>
          <p className="text-sm text-muted-foreground">
            Print and place at your Kothrud counter so walk-in customers can scan your Portfolio or WhatsApp instantly.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => window.print()} className="h-10 w-fit">
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>Print QR Cards</span>
        </Button>
      </div>

      <Card className="border-border bg-background">
        <CardContent className="p-5">
          <div className="max-w-md space-y-1.5">
            <Label htmlFor="qr-base">Live Website URL (used for Portfolio QR)</Label>
            <Input
              id="qr-base"
              value={siteBaseUrl}
              onChange={(e) => setSiteBaseUrl(e.target.value)}
              placeholder="https://your-domain.com"
              aria-invalid={!isValidBase}
              className="h-11"
            />
            {!isValidBase && (
              <p className="text-xs font-medium text-destructive" role="alert">
                Enter a valid URL starting with https:// (using {originDefault} in QR preview).
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-border bg-background text-center">
          <CardHeader>
            <CardTitle className="text-lg">Browse Our Portfolio</CardTitle>
            <CardDescription>{portfolioUrl}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4 pb-6">
            <div ref={portfolioQrRef} className="rounded-xl border border-border bg-white p-5">
              <QRCodeSVG value={portfolioUrl} size={196} level="M" fgColor="#09090b" />
            </div>
            <p className="text-xs text-muted-foreground">
              Scan to view Flex Banners, LED Boards & Card Samples
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => downloadSvg(portfolioQrRef, "jay-ganesh-portfolio-qr.svg")}
              className="h-9"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download QR File</span>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border bg-background text-center">
          <CardHeader>
            <CardTitle className="text-lg">Chat on WhatsApp</CardTitle>
            <CardDescription>{data.config.contact.whatsapp}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4 pb-6">
            <div ref={waQrRef} className="rounded-xl border border-border bg-white p-5">
              <QRCodeSVG value={whatsappUrl} size={196} level="M" fgColor="#09090b" />
            </div>
            <p className="text-xs text-muted-foreground">
              Scan to send artwork or request a quick quote on WhatsApp
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => downloadSvg(waQrRef, "jay-ganesh-whatsapp-qr.svg")}
              className="h-9"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download QR File</span>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
