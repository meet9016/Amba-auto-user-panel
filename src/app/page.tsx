"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Bike,
  Car,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/format";
import { Banner, SiteContent, Vehicle } from "@/types";
import { VehicleCard } from "@/components/VehicleCard";

interface HomeData {
  banners: Banner[];
  contents: SiteContent[];
  featuredCars: Vehicle[];
  featuredBikes: Vehicle[];
  availableCounts: { type: "CAR" | "BIKE"; _count: { _all: number } }[];
}

export default function HomePage() {
  const router = useRouter();
  const [data, setData] = useState<HomeData | null>(null);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [searchType, setSearchType] = useState<"CAR" | "BIKE">("CAR");
  const [searchQuery, setSearchQuery] = useState("");
  const [maxBudget, setMaxBudget] = useState("");

  useEffect(() => {
    apiFetch<HomeData>("/public/home")
      .then(setData)
      .catch(() => {});
  }, []);

  const banners = data?.banners?.length
    ? data.banners
    : [
        {
          id: "fallback",
          title: "Certified Pre-Owned Cars & Bikes",
          subtitle:
            "140-point inspected vehicles with verified documents and 100% free booking requests — zero deposits.",
          badgeText: "Zero Booking Fee",
          imageUrl:
            "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1600&q=80",
          ctaLabel: "Explore Cars",
          ctaLink: "/cars",
        },
      ];

  const activeBanner = banners[bannerIdx % banners.length];
  const trustContent = data?.contents?.find((c) => c.key === "hero_trust_strip");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (maxBudget) params.set("maxPrice", maxBudget);
    const target = searchType === "CAR" ? "/cars" : "/bikes";
    router.push(`${target}${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="pb-16">
      {/* Hero Banner Carousel */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0">
          <img
            src={resolveMediaUrl(activeBanner.imageUrl)}
            alt={activeBanner.title}
            className="h-full w-full object-cover opacity-40 transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-slate-950/30" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-2xl animate-fade-up">
            {activeBanner.badgeText && (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-medium text-blue-300">
                <Sparkles className="h-3.5 w-3.5" />
                {activeBanner.badgeText}
              </span>
            )}
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              {activeBanner.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              {activeBanner.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={activeBanner.ctaLink || "/cars"}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                {activeBanner.ctaLabel || "Browse Vehicles"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/bikes"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <Bike className="h-4 w-4 text-amber-300" />
                Explore Bikes
              </Link>
            </div>
          </div>

          {banners.length > 1 && (
            <div className="mt-8 flex items-center gap-2">
              <button
                onClick={() =>
                  setBannerIdx((i) => (i - 1 + banners.length) % banners.length)
                }
                className="rounded-lg border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Previous banner"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setBannerIdx((i) => (i + 1) % banners.length)}
                className="rounded-lg border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Next banner"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <span className="ml-2 text-xs text-slate-400">
                {(bannerIdx % banners.length) + 1} / {banners.length}
              </span>
            </div>
          )}

          {/* Quick Search Card */}
          <form
            onSubmit={handleSearch}
            className="mt-10 rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-lg sm:p-5"
          >
            <div className="grid gap-3 md:grid-cols-12 md:items-center">
              <div className="flex rounded-lg bg-slate-100 p-1 md:col-span-3">
                <button
                  type="button"
                  onClick={() => setSearchType("CAR")}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-semibold transition ${
                    searchType === "CAR"
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Car className="h-4 w-4" />
                  Cars
                </button>
                <button
                  type="button"
                  onClick={() => setSearchType("BIKE")}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-semibold transition ${
                    searchType === "BIKE"
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Bike className="h-4 w-4" />
                  Bikes
                </button>
              </div>

              <div className="relative md:col-span-5">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${searchType === "CAR" ? "Creta, City, Swift" : "Classic 350, R15, Duke"} or city...`}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="md:col-span-2">
                <select
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
                >
                  <option value="">Any Budget</option>
                  {searchType === "CAR" ? (
                    <>
                      <option value="800000">Under ₹8L</option>
                      <option value="1500000">Under ₹15L</option>
                      <option value="2500000">Under ₹25L</option>
                    </>
                  ) : (
                    <>
                      <option value="180000">Under ₹1.8L</option>
                      <option value="250000">Under ₹2.5L</option>
                      <option value="350000">Under ₹3.5L</option>
                    </>
                  )}
                </select>
              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 md:col-span-2"
              >
                Find Now
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Value Props */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <BadgeCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-slate-900">
                100% Free Booking Request
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Reserve any available car or bike directly with zero deposits and no upfront payment.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-slate-900">
                140-Point Certified Inspection
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Engine, transmission, chassis, and odometer verified by certified technicians.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-slate-900">
                Verified RC &amp; Documents
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {trustContent?.content ||
                  "Complete ownership history, insurance, and clean documentation verified before listing."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Cars */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Four-Wheelers
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              Featured Certified Cars
            </h2>
          </div>
          <Link
            href="/cars"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
          >
            View All Cars <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.featuredCars ?? []).slice(0, 3).map((car) => (
            <VehicleCard key={car.id} vehicle={car} />
          ))}
        </div>
      </section>

      {/* Featured Bikes */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">
              Two-Wheelers
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              Featured Certified Bikes
            </h2>
          </div>
          <Link
            href="/bikes"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
          >
            View All Bikes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.featuredBikes ?? []).slice(0, 3).map((bike) => (
            <VehicleCard key={bike.id} vehicle={bike} />
          ))}
        </div>
      </section>

      {/* Bottom Enquiry CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-800 bg-slate-900 p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight">
              Looking for a specific car or motorcycle?
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-300">
              Send us an enquiry and our inspection specialists will notify you as
              soon as a matching certified vehicle arrives in our showroom.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
          >
            Send Enquiry
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
