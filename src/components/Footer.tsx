import Link from "next/link";
import { Car, CheckCircle2, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Car className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-white">AutoVault</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Certified pre-owned cars and bikes with verified documentation,
            140-point inspection, and 100% free booking requests with zero deposits.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Explore Inventory
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/cars" className="transition hover:text-white">
                Certified Used Cars
              </Link>
            </li>
            <li>
              <Link href="/bikes" className="transition hover:text-white">
                Certified Used Bikes
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="transition hover:text-white">
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="transition hover:text-white">
                Track My Bookings
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Buyer Assurance
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Zero Booking Deposit
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Verified RC &amp; Insurance
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              140-Point Inspection
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Transparent Handover
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Showroom Support
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <span>Flagship Hub, Link Road, Andheri West, Mumbai</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-blue-400" />
              <span>+91 1800-200-4455</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-blue-400" />
              <span>support@autovault.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} AutoVault Vehicle Marketplace. All rights reserved.
      </div>
    </footer>
  );
}
