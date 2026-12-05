import { useTranslation } from "react-i18next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";

const LANGUAGES = [
  { code: "en", short: "EN", label: "English" },
  { code: "hi", short: "हिं", label: "हिंदी (Hindi)" },
  { code: "mr", short: "मर", label: "मराठी (Marathi)" },
] as const;

export function LanguageSelector() {
  const { i18n } = useTranslation();
  const active = LANGUAGES.find((l) => i18n.resolvedLanguage?.startsWith(l.code)) ?? LANGUAGES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-10 gap-1.5 px-3 text-xs font-medium"
          aria-label="Switch language"
        >
          <Globe className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span>{active.short}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => i18n.changeLanguage(lang.code)}
            className={active.code === lang.code ? "bg-accent font-medium text-accent-foreground" : ""}
          >
            {lang.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
