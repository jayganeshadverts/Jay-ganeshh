import { useEffect, useMemo, useRef, useState } from "react";
import { Clock, ExternalLink, Instagram, Mail, MapPin, Phone, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { useSiteData } from "@/context/SiteDataContext";
import { createInquiry } from "@/lib/cmsStore";
import { buildTelHref, buildWhatsAppUrl } from "@/lib/contactHelpers";
import {
  cleanPlainText,
  containsUnsafeMarkup,
  INQUIRY_LIMITS,
  validateInquiryPayload,
} from "@/lib/validation";

export const ContactSection = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { data, trackEvent } = useSiteData();
  const { contact } = data.config;

  const serviceOptions = useMemo(
    () => data.services.filter((s) => s.visible).map((s) => s.title),
    [data.services]
  );

  const resolveServiceParam = (rawParam: string | null): string => {
    const cleaned = cleanPlainText(rawParam ?? "", INQUIRY_LIMITS.serviceMax);
    if (!cleaned || containsUnsafeMarkup(cleaned)) {
      return serviceOptions[0] || "Flex & Vinyl Printing";
    }
    if (serviceOptions.includes(cleaned) || cleaned === "Other Custom Printing") {
      return cleaned;
    }
    return "Other Custom Printing";
  };

  const resolveProjectParam = (rawParam: string | null): string => {
    const cleaned = cleanPlainText(rawParam ?? "", 120);
    if (!cleaned || containsUnsafeMarkup(cleaned)) return "";
    return `Interested in a design/board similar to: ${cleaned}`;
  };

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState(() => resolveServiceParam(searchParams.get("service")));
  const [message, setMessage] = useState(() => resolveProjectParam(searchParams.get("project")));
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmittedText, setLastSubmittedText] = useState<string | null>(null);
  const lastSubmitAtRef = useRef<number>(0);

  useEffect(() => {
    const paramService = searchParams.get("service");
    const paramProject = searchParams.get("project");
    if (paramService) {
      setService(resolveServiceParam(paramService));
    }
    if (paramProject) {
      const nextMsg = resolveProjectParam(paramProject);
      if (nextMsg) setMessage(nextMsg);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, serviceOptions]);

  const handlePhoneChange = (rawValue: string) => {
    // Allow digits, spaces, +, -, () only while typing
    const filtered = rawValue.replace(/[^\d+\s\-()]/g, "").slice(0, 18);
    setPhone(filtered);
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Silently ignore automated bot fills on hidden honeypot field
    if (websiteTrap.trim()) {
      toast.success(t("contact_sec.form.success"));
      return;
    }

    const now = Date.now();
    if (now - lastSubmitAtRef.current < 4000) {
      toast.error("Please wait a moment before sending another inquiry.");
      return;
    }

    const validation = validateInquiryPayload(
      { name, phone, email, service, message },
      serviceOptions
    );

    if (!validation.valid) {
      setErrors(validation.errors);
      const firstKey = Object.keys(validation.errors)[0];
      const fieldIdMap: Record<string, string> = {
        name: "quote-name",
        phone: "quote-phone",
        email: "quote-email",
        message: "quote-message",
      };
      const el = document.getElementById(fieldIdMap[firstKey]);
      el?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await createInquiry(validation.sanitized);
      lastSubmitAtRef.current = Date.now();
      trackEvent("quote_submit", location.pathname, validation.sanitized.service);

      const waSummary = `Hello, I am ${validation.sanitized.name} (${validation.sanitized.phone}). Service: ${validation.sanitized.service}. Details: ${validation.sanitized.message}`;
      setLastSubmittedText(waSummary);
      toast.success(t("contact_sec.form.success"));
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
      setErrors({});
    } catch (err) {
      const errMsg =
        err instanceof Error && err.message
          ? err.message
          : "Could not save inquiry right now. Please message us directly on WhatsApp.";
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = buildWhatsAppUrl(contact.whatsapp, contact.whatsappPrefill);

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-16 md:py-20 bg-primary/5 border-t border-border"
    >
      <div className="container mx-auto">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
            {t("contact_sec.badge")}
          </p>
          <h2 id="contact-heading" className="text-3xl md:text-4xl font-bold text-foreground">
            {t("contact_sec.heading")}
          </h2>
        </div>

        <div className="grid gap-8 lg:grid-cols-2 items-start">
          <Card className="rounded-2xl bg-background shadow-lux-md">
            <CardContent className="p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-1.5">
                  {t("contact_sec.connect_title")}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {t("contact_sec.connect_desc")}
                </p>
              </div>

              <div className="space-y-3">
                <a
                  href={`mailto:${contact.email}`}
                  onClick={() => trackEvent("email_click", location.pathname, contact.email)}
                  className="flex items-start gap-3.5 rounded-lg p-3 transition-colors hover:bg-muted"
                >
                  <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">{t("contact_sec.email")}</p>
                    <p className="text-sm font-medium text-foreground break-all">{contact.email}</p>
                  </div>
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", location.pathname, "Contact Card WhatsApp")}
                  className="flex items-start gap-3.5 rounded-lg p-3 transition-colors hover:bg-muted"
                >
                  <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <WhatsAppIcon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">{t("contact_sec.whatsapp")}</p>
                    <p className="text-sm font-medium text-foreground tabular-nums">{contact.whatsapp}</p>
                  </div>
                </a>

                {contact.secondaryPhone && (
                  <a
                    href={buildTelHref(contact.secondaryPhone)}
                    onClick={() => trackEvent("phone_click", location.pathname, contact.secondaryPhone)}
                    className="flex items-start gap-3.5 rounded-lg p-3 transition-colors hover:bg-muted"
                  >
                    <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">{t("contact_sec.phone")}</p>
                      <p className="text-sm font-medium text-foreground tabular-nums">
                        {contact.whatsapp} / {contact.secondaryPhone}
                      </p>
                    </div>
                  </a>
                )}

                {contact.instagramUrl && (
                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3.5 rounded-lg p-3 transition-colors hover:bg-muted"
                  >
                    <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Instagram className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">{t("contact_sec.instagram")}</p>
                      <p className="text-sm font-medium text-foreground break-all">
                        {contact.instagramHandle}
                      </p>
                    </div>
                  </a>
                )}

                <div className="flex items-start gap-3.5 rounded-lg p-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">{t("contact_sec.address")}</p>
                    <p className="text-sm font-medium text-foreground leading-relaxed">{contact.address}</p>
                    {contact.mapsUrl && (
                      <a
                        href={contact.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        <span>{t("contact_sec.open_maps")}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                {contact.hours && (
                  <div className="flex items-start gap-3.5 rounded-lg p-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Clock className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">{t("contact_sec.hours")}</p>
                      <p className="text-sm font-medium text-foreground">{contact.hours}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl bg-background shadow-lux-md">
            <CardContent className="p-6 sm:p-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-labelledby="contact-heading">
                {/* Invisible anti-bot honeypot field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="quote-company-site">Company Website</label>
                  <input
                    id="quote-company-site"
                    name="companyWebsite"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteTrap}
                    onChange={(e) => setWebsiteTrap(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="quote-name">
                    {t("contact_sec.form.name")} <span aria-hidden="true" className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="quote-name"
                    name="name"
                    type="text"
                    required
                    maxLength={INQUIRY_LIMITS.nameMax}
                    autoComplete="name"
                    placeholder={t("contact_sec.form.name_ph")}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "err-name" : undefined}
                    className="h-12 text-base"
                  />
                  {errors.name && (
                    <p id="err-name" className="text-xs font-medium text-destructive" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="quote-phone">
                      {t("contact_sec.form.phone")} <span aria-hidden="true" className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="quote-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      required
                      maxLength={18}
                      autoComplete="tel"
                      placeholder={t("contact_sec.form.phone_ph")}
                      value={phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "err-phone" : undefined}
                      className="h-12 text-base tabular-nums"
                    />
                    {errors.phone && (
                      <p id="err-phone" className="text-xs font-medium text-destructive" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="quote-email">{t("contact_sec.form.email")}</Label>
                    <Input
                      id="quote-email"
                      name="email"
                      type="email"
                      maxLength={INQUIRY_LIMITS.emailMax}
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder={t("contact_sec.form.email_ph")}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value.replace(/\s/g, ""));
                        if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "err-email" : undefined}
                      className="h-12 text-base"
                    />
                    {errors.email && (
                      <p id="err-email" className="text-xs font-medium text-destructive" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="quote-service">{t("contact_sec.form.service")}</Label>
                  <select
                    id="quote-service"
                    name="service"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="flex h-12 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {serviceOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                    <option value="Other Custom Printing">Other Custom Printing</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="quote-message">
                      {t("contact_sec.form.message")} <span aria-hidden="true" className="text-destructive">*</span>
                    </Label>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {message.length}/{INQUIRY_LIMITS.messageMax}
                    </span>
                  </div>
                  <Textarea
                    id="quote-message"
                    name="message"
                    required
                    rows={4}
                    maxLength={INQUIRY_LIMITS.messageMax}
                    placeholder={t("contact_sec.form.message_ph")}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: "" }));
                    }}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? "err-message" : undefined}
                    className="text-base"
                  />
                  {errors.message && (
                    <p id="err-message" className="text-xs font-medium text-destructive" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 text-base bg-primary text-primary-foreground hover:bg-primary/90 shadow-lux-sm lux-btn-pop"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{submitting ? t("contact_sec.form.submitting") : t("contact_sec.form.submit")}</span>
                </Button>

                {lastSubmittedText && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-lg border border-primary/30 bg-primary/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <p className="text-sm text-foreground">{t("contact_sec.form.success")}</p>
                    <Button asChild size="sm" className="shrink-0 bg-primary text-primary-foreground">
                      <a
                        href={buildWhatsAppUrl(contact.whatsapp, lastSubmittedText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent("whatsapp_click", location.pathname, "Post-Form WhatsApp")}
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        <span>{t("contact_sec.form.send_whatsapp")}</span>
                      </a>
                    </Button>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
