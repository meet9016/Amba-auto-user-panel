"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Bike,
  Car,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Vehicle, VehicleType } from "@/types";
import { VehicleCard } from "./VehicleCard";

interface CatalogResponse {
  items: Vehicle[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  facets: {
    brands: string[];
  };
}

export function CatalogView({ defaultType }: { defaultType: VehicleType }) {
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [fuelType, setFuelType] = useState("");
  const [transmission, setTransmission] = useState("");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [minYear, setMinYear] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<CatalogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileFilters, setMobileFilters] = useState(false);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("type", defaultType);
      params.set("page", String(page));
      params.set("limit", "9");
      params.set("sort", sort);
      if (q.trim()) params.set("q", q.trim());
      if (brand) params.set("brand", brand);
      if (fuelType) params.set("fuelType", fuelType);
      if (transmission) params.set("transmission", transmission);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (minYear) params.set("minYear", minYear);
      if (status) params.set("status", status);

      const res = await apiFetch<CatalogResponse>(
        `/public/vehicles?${params.toString()}`
      );
      setData(res);
    } catch {
      setData({
        items: [],
        pagination: { total: 0, page: 1, limit: 9, totalPages: 1 },
        facets: { brands: [] },
      });
    } finally {
      setLoading(false);
    }
  }, [defaultType, page, sort, q, brand, fuelType, transmission, maxPrice, minYear, status]);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const resetFilters = () => {
    setQ("");
    setBrand("");
    setFuelType("");
    setTransmission("");
    setMaxPrice("");
    setMinYear("");
    setStatus("");
    setSort("newest");
    setPage(1);
  };

  const filterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
          <Filter className="h-4 w-4 text-blue-600" />
          Filter {defaultType === "CAR" ? "Cars" : "Bikes"}
        </h3>
        <button
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Brand
        </label>
        <select
          value={brand}
          onChange={(e) => {
            setBrand(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">All Brands</option>
          {(data?.facets.brands ?? []).map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Fuel Type
        </label>
        <select
          value={fuelType}
          onChange={(e) => {
            setFuelType(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">Any Fuel</option>
          <option value="PETROL">Petrol</option>
          <option value="DIESEL">Diesel</option>
          <option value="ELECTRIC">Electric</option>
          <option value="CNG">CNG</option>
          <option value="HYBRID">Hybrid</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Transmission
        </label>
        <select
          value={transmission}
          onChange={(e) => {
            setTransmission(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">Any Transmission</option>
          <option value="MANUAL">Manual</option>
          <option value="AUTOMATIC">Automatic</option>
          <option value="CVT">CVT</option>
          <option value="DCT">DCT</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Max Budget (INR)
        </label>
        <select
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">No Budget Cap</option>
          {defaultType === "CAR" ? (
            <>
              <option value="700000">Under ₹7 Lakh</option>
              <option value="1200000">Under ₹12 Lakh</option>
              <option value="1600000">Under ₹16 Lakh</option>
              <option value="2500000">Under ₹25 Lakh</option>
            </>
          ) : (
            <>
              <option value="150000">Under ₹1.5 Lakh</option>
              <option value="220000">Under ₹2.2 Lakh</option>
              <option value="350000">Under ₹3.5 Lakh</option>
            </>
          )}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Minimum Year
        </label>
        <select
          value={minYear}
          onChange={(e) => {
            setMinYear(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">Any Year</option>
          <option value="2023">2023 &amp; Newer</option>
          <option value="2022">2022 &amp; Newer</option>
          <option value="2020">2020 &amp; Newer</option>
          <option value="2018">2018 &amp; Newer</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Availability
        </label>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="AVAILABLE">Available for Free Booking</option>
          <option value="BOOKED">Booked</option>
          <option value="IN_AUCTION">In Dealer Auction</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-medium text-blue-300">
            {defaultType === "CAR" ? (
              <Car className="h-3.5 w-3.5" />
            ) : (
              <Bike className="h-3.5 w-3.5" />
            )}
            140-Point Certified Inventory
          </div>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            {defaultType === "CAR" ? "Certified Used Cars" : "Certified Used Bikes"}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Reserve any available vehicle completely free — zero booking deposit required.
          </p>
        </div>

        {/* Search Input */}
        <div className="flex w-full items-center gap-2 sm:w-80">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search brand, model, city..."
              className="w-full rounded-xl border border-slate-700 bg-slate-800 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-400 outline-none focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => setMobileFilters(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white lg:hidden"
            aria-label="Open filters"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Desktop Sidebar */}
        <aside className="hidden h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:block">
          {filterPanel}
        </aside>

        {/* Mobile Filter Modal */}
        {mobileFilters && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs lg:hidden">
            <div className="h-full w-80 overflow-y-auto bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="font-semibold text-slate-900">Filters</span>
                <button
                  onClick={() => setMobileFilters(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterPanel}
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div className="lg:col-span-3">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              Showing{" "}
              <span className="font-semibold text-slate-900">
                {data?.pagination.total ?? 0}
              </span>{" "}
              verified {defaultType === "CAR" ? "cars" : "bikes"}
            </p>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="newest">Sort: Recently Added</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="year_desc">Year: Newest First</option>
              <option value="km_asc">Lowest Kilometers</option>
            </select>
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : data && data.items.length > 0 ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {data.items.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>

              {data.pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="px-3 text-sm text-slate-600">
                    Page {data.pagination.page} of {data.pagination.totalPages}
                  </span>
                  <button
                    disabled={page >= data.pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-base font-semibold text-slate-800">
                No vehicles match your selected filters
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing some filters or searching another model.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
