import {
  CreditCard,
  FileText,
  Image,
  Layers,
  Monitor,
  Palette,
  PartyPopper,
  Printer,
  Share2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export const SERVICE_ICON_MAP: Record<string, LucideIcon> = {
  Printer,
  Monitor,
  Share2,
  FileText,
  PartyPopper,
  CreditCard,
  Palette,
  Image,
  Sparkles,
  Layers,
};

export function getServiceIcon(iconName?: string): LucideIcon {
  if (!iconName) return Printer;
  return SERVICE_ICON_MAP[iconName] ?? Printer;
}
