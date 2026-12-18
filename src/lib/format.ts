import { getBackendUrl } from "@/lib/config";
import { Translations } from "@/i18n";

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatKm(km: number, unit = "km"): string {
  return `${new Intl.NumberFormat("en-IN").format(km)} ${unit}`;
}

export function resolveMediaUrl(url?: string | null): string {
  if (!url) {
    return "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1000&q=80";
  }
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  const backendUrl = getBackendUrl();
  if (!backendUrl) {
    return url;
  }
  return `${backendUrl}${url.startsWith("/") ? url : `/${url}`}`;
}

export function statusBadgeMeta(
  status: string,
  t?: Translations
): {
  label: string;
  className: string;
} {
  const labels = t?.enums.vehicleStatus;
  switch (status) {
    case "AVAILABLE":
      return {
        label: labels?.AVAILABLE ?? "Available",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "BOOKED":
      return {
        label: labels?.BOOKED ?? "Booked",
        className: "bg-amber-50 text-amber-700 border-amber-200",
      };
    case "IN_AUCTION":
      return {
        label: labels?.IN_AUCTION ?? "In Dealer Auction",
        className: "bg-violet-50 text-violet-700 border-violet-200",
      };
    case "SOLD":
      return {
        label: labels?.SOLD ?? "Sold",
        className: "bg-slate-100 text-slate-700 border-slate-200",
      };
    case "HANDED_OVER":
      return {
        label: labels?.HANDED_OVER ?? "Handed Over",
        className: "bg-slate-100 text-slate-600 border-slate-200",
      };
    case "ARCHIVED":
      return {
        label: labels?.ARCHIVED ?? "Archived",
        className: "bg-slate-100 text-slate-600 border-slate-200",
      };
    default:
      return {
        label: status,
        className: "bg-slate-100 text-slate-700 border-slate-200",
      };
  }
}

export function getFuelLabel(fuel: string, t: Translations): string {
  return (t.enums.fuelType as Record<string, string>)[fuel] ?? fuel;
}

export function getTransmissionLabel(tx: string, t: Translations): string {
  return (t.enums.transmission as Record<string, string>)[tx] ?? tx;
}

export function getBookingStatusLabel(status: string, t: Translations): string {
  return (t.enums.bookingStatus as Record<string, string>)[status] ?? status;
}

export function getAuctionStatusLabel(status: string, t: Translations): string {
  return (
    (t.enums.auctionStatus as Record<string, string>)[status] ??
    status.replaceAll("_", " ")
  );
}

export function getEnquiryStatusLabel(status: string, t: Translations): string {
  return (t.enums.enquiryStatus as Record<string, string>)[status] ?? status;
}

export function getHandoverStatusLabel(status: string, t: Translations): string {
  return (
    (t.enums.handoverStatus as Record<string, string>)[status] ??
    status.replaceAll("_", " ")
  );
}
