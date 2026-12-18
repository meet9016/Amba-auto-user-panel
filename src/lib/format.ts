import { getBackendUrl } from "@/lib/config";

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatKm(km: number): string {
  return `${new Intl.NumberFormat("en-IN").format(km)} km`;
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

export function statusBadgeMeta(status: string): {
  label: string;
  className: string;
} {
  switch (status) {
    case "AVAILABLE":
      return {
        label: "Available",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "BOOKED":
      return {
        label: "Booked",
        className: "bg-amber-50 text-amber-700 border-amber-200",
      };
    case "IN_AUCTION":
      return {
        label: "In Dealer Auction",
        className: "bg-violet-50 text-violet-700 border-violet-200",
      };
    case "SOLD":
      return {
        label: "Sold",
        className: "bg-slate-100 text-slate-700 border-slate-200",
      };
    case "HANDED_OVER":
      return {
        label: "Handed Over",
        className: "bg-slate-100 text-slate-600 border-slate-200",
      };
    default:
      return {
        label: status,
        className: "bg-slate-100 text-slate-700 border-slate-200",
      };
  }
}
