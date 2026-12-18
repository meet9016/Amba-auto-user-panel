"use client";

import Link from "next/link";
import { Car, CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Car className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              {t.common.brandFull}
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            {t.footer.description}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">
            {t.footer.exploreInventory}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/cars" className="transition hover:text-white">
                {t.footer.certifiedCars}
              </Link>
            </li>
            <li>
              <Link href="/bikes" className="transition hover:text-white">
                {t.footer.certifiedBikes}
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="transition hover:text-white">
                {t.footer.savedWishlist}
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="transition hover:text-white">
                {t.footer.trackBookings}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">
            {t.footer.buyerAssurance}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              {t.footer.zeroDeposit}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              {t.footer.verifiedDocs}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              {t.footer.inspection140}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              {t.footer.transparentHandover}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">
            {t.footer.showroomSupport}
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <span>{t.footer.addressValue}</span>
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

      <div className="border-t border-slate-800/80 py-5 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} {t.footer.rightsReserved}
      </div>
    </footer>
  );
}
