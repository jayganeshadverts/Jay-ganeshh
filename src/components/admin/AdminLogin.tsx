import { useState } from "react";
import { ArrowLeft, Check, Copy, Eye, EyeOff, HelpCircle, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { verifyAdminPin } from "@/lib/cmsStore";
import { isSupabaseConfigured } from "@/lib/supabase";
import { INQUIRY_LIMITS, validatePinFormat } from "@/lib/validation";
import brandMark from "@/assets/brand-mark.png";

interface AdminLoginProps {
  onSuccess: () => void;
}

const SQL_RESET_SNIPPET = "SELECT private.set_admin_pin('1717');";

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validatePinFormat(pin);
    if (!check.valid) {
      setError(check.error || "Please enter a valid passcode.");
      return;
    }

    setChecking(true);
    setError("");
    try {
      const ok = await verifyAdminPin(check.pin);
      if (ok) {
        onSuccess();
      } else {
        setError("Incorrect passcode. Please try again.");
      }
    } catch {
      setError("Unable to verify passcode right now.");
    } finally {
      setChecking(false);
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SQL_RESET_SNIPPET);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="min-h-dvh bg-muted/40 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Website</span>
        </Link>

        <Card className="border-border bg-background shadow-lux-md">
          <CardHeader className="space-y-2 text-center pb-4">
            <div className="mx-auto h-12 w-12 rounded-xl border border-border bg-muted/40 p-2 flex items-center justify-center">
              <img src={brandMark} alt="Jay Ganesh Advertising" className="h-full w-full object-contain" />
            </div>
            <CardTitle className="text-xl font-bold">Jay Ganesh Admin</CardTitle>
            <CardDescription>
              Enter your shop PIN to update portfolio, clients, reviews, services, and contact details.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="admin-pin">Staff Passcode (PIN)</Label>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Forgot PIN?</span>
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="admin-pin"
                    name="pin"
                    type={showPin ? "text" : "password"}
                    inputMode="numeric"
                    autoComplete="current-password"
                    autoFocus
                    maxLength={INQUIRY_LIMITS.pinMax}
                    placeholder="Enter your staff PIN"
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value.replace(/\s/g, ""));
                      if (error) setError("");
                    }}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "pin-error" : undefined}
                    className="h-12 pr-12 text-base tracking-widest"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((v) => !v)}
                    aria-pressed={showPin}
                    aria-label={showPin ? "Hide passcode" : "Show passcode"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                  >
                    {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {error && (
                  <p id="pin-error" role="alert" className="text-xs font-medium text-destructive">
                    {error}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={checking}
                className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lux-sm lux-btn-pop"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{checking ? "Verifying..." : "Unlock Dashboard"}</span>
              </Button>
            </form>

            <div className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground text-center">
              Database Mode:{" "}
              <span className="font-medium text-foreground">
                {isSupabaseConfigured ? "Supabase Cloud Connected" : "Local Browser Mode"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reset Forgotten Admin PIN</DialogTitle>
            <DialogDescription>
              For security, the staff PIN cannot be reset from the public website without database owner access.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-foreground">
            <p className="text-muted-foreground leading-relaxed">
              Sign in to your <strong>Supabase Dashboard → SQL Editor</strong> and run the command below (replace{" "}
              <code className="font-mono text-foreground">1717</code> with your desired 4–20 character PIN):
            </p>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2.5">
              <code className="text-xs font-mono text-foreground select-all break-all">
                {SQL_RESET_SNIPPET}
              </code>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopySql}
                className="h-8 shrink-0 gap-1.5"
              >
                {copiedSql ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedSql ? "Copied" : "Copy"}</span>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Once executed, return here and unlock the dashboard immediately with your new PIN.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
