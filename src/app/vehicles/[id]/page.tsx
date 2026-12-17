"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileCheck2,
  Fuel,
  Gauge,
  Heart,
  MapPin,
  MessageSquare,
  Palette,
  Settings2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatKm, formatPrice, resolveMediaUrl, statusBadgeMeta } from "@/lib/format";
import { Vehicle } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { VehicleCard } from "@/components/VehicleCard";

export default function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [similar, setSimilar] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  // Free booking modal state
  const [bookingOpen, setBookingOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [bookingMsg, setBookingMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Enquiry modal state
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enqSubject, setEnqSubject] = useState("");
  const [enqMessage, setEnqMessage] = useState("");
  const [enqPhone, setEnqPhone] = useState("");
  const [enqFeedback, setEnqFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiFetch<{ vehicle: Vehicle; similar: Vehicle[] }>(`/public/vehicles/${id}`)
      .then((res) => {
        setVehicle(res.vehicle);
        setSimilar(res.similar);
        setEnqSubject(`Enquiry about ${res.vehicle.title}`);
      })
      .catch(() => setVehicle(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user?.phone) {
      setPhone(user.phone);
      setEnqPhone(user.phone);
    }
  }, [user]);

  const handleToggleWishlist = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!vehicle) return;
    const res = await apiFetch<{ wishlisted: boolean }>("/customer/wishlist/toggle", {
      method: "POST",
      body: JSON.stringify({ vehicleId: vehicle.id }),
    });
    setVehicle({ ...vehicle, isWishlisted: res.wishlisted });
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle) return;
    setSubmittingBooking(true);
    setBookingMsg(null);
    try {
      const created = await apiFetch<{ id: string; bookingCode: string; status: string }>(
        "/customer/bookings",
        {
          method: "POST",
          body: JSON.stringify({
            vehicleId: vehicle.id,
            phone,
            preferredDate: preferredDate ? new Date(preferredDate).toISOString() : undefined,
            customerNotes,
          }),
        }
      );
      setBookingMsg({
        type: "ok",
        text: `Free booking ${created.bookingCode} submitted! Track status in your dashboard.`,
      });
      setVehicle({ ...vehicle, existingBooking: created as unknown as Vehicle["existingBooking"] });
    } catch (err) {
      setBookingMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to submit booking",
      });
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle) return;
    try {
      await apiFetch("/public/enquiries", {
        method: "POST",
        body: JSON.stringify({
          vehicleId: vehicle.id,
          name: user?.name || "Prospective Buyer",
          email: user?.email || "guest@autovault.com",
          phone: enqPhone,
          subject: enqSubject,
          message: enqMessage,
        }),
      });
      setEnqFeedback("Enquiry sent! Our team will respond shortly.");
      setEnqMessage("");
    } catch (err) {
      setEnqFeedback(err instanceof Error ? err.message : "Could not submit enquiry");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Vehicle not found</h1>
        <Link href="/cars" className="mt-4 inline-block text-sm font-semibold text-blue-600">
          Back to inventory
        </Link>
      </div>
    );
  }

  const images = vehicle.images?.length
    ? vehicle.images
    : [{ id: "default", url: "", isPrimary: true, sortOrder: 0 }];
  const badge = statusBadgeMeta(vehicle.status);
  const canBook = vehicle.status === "AVAILABLE" && !vehicle.existingBooking;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href={vehicle.type === "CAR" ? "/cars" : "/bikes"}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {vehicle.type === "CAR" ? "Used Cars" : "Used Bikes"}
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Gallery & Details */}
        <div className="space-y-8 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="relative aspect-[16/10] bg-slate-100">
              <img
                src={resolveMediaUrl(images[activeImage]?.url)}
                alt={vehicle.title}
                className="h-full w-full object-cover"
              />
              <span
                className={`absolute left-4 top-4 rounded-full border px-3 py-1 text-xs font-semibold ${badge.className}`}
              >
                {badge.label}
              </span>
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto p-4">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImage(i)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      i === activeImage ? "border-blue-600" : "border-transparent opacity-70"
                    }`}
                  >
                    <img
                      src={resolveMediaUrl(img.url)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Overview & Highlights */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-lg font-bold text-slate-900">Vehicle Overview</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {vehicle.description}
            </p>

            {vehicle.highlights?.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-slate-900">Key Highlights</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {vehicle.highlights.map((h) => (
                    <span
                      key={h}
                      className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Specifications Grid */}
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-slate-900">
                Technical Specifications
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {Object.entries(vehicle.specifications || {}).map(([key, val]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm"
                  >
                    <span className="text-slate-500">{key}</span>
                    <span className="font-semibold text-slate-900">{String(val)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Verified Documents */}
            {vehicle.documents && vehicle.documents.length > 0 && (
              <div className="mt-8">
                <h3 className="text-sm font-semibold text-slate-900">
                  Verified Documents
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {vehicle.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileCheck2 className="h-4 w-4 text-emerald-600" />
                        <div>
                          <p className="text-xs font-semibold text-slate-900">{doc.title}</p>
                          <p className="text-[11px] text-slate-500">{doc.docType}</p>
                        </div>
                      </div>
                      {doc.isVerified && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Verified
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Pricing & Free Booking Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  {vehicle.code} • {vehicle.brand}
                </p>
                <h1 className="mt-1 text-2xl font-bold text-slate-900">
                  {vehicle.title}
                </h1>
                {vehicle.variant && (
                  <p className="mt-0.5 text-sm text-slate-500">{vehicle.variant}</p>
                )}
              </div>
              <button
                onClick={handleToggleWishlist}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${
                  vehicle.isWishlisted
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
                title="Save to Wishlist"
              >
                <Heart className={`h-5 w-5 ${vehicle.isWishlisted ? "fill-current" : ""}`} />
              </button>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-900 p-5 text-white">
              <p className="text-xs text-slate-400">Direct Showroom Price</p>
              <p className="mt-1 text-3xl font-bold">{formatPrice(vehicle.price)}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                100% Free Booking Request • Zero Deposit Required
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Calendar className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">Model Year</p>
                  <p className="font-semibold text-slate-900">{vehicle.year}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Gauge className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">Odometer</p>
                  <p className="font-semibold text-slate-900">{formatKm(vehicle.mileageKm)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Fuel className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">Fuel</p>
                  <p className="font-semibold text-slate-900">{vehicle.fuelType}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Settings2 className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">Transmission</p>
                  <p className="font-semibold text-slate-900">{vehicle.transmission}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Users className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">Ownership</p>
                  <p className="font-semibold text-slate-900">{vehicle.ownersCount} Owner</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Palette className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">Color</p>
                  <p className="font-semibold text-slate-900">{vehicle.color}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5" />
              Registered in {vehicle.registrationCity} ({vehicle.registrationNumber})
            </div>

            <div className="mt-6 space-y-3">
              {vehicle.existingBooking ? (
                <Link
                  href="/dashboard"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Booked ({vehicle.existingBooking.bookingCode}) — Track Status
                </Link>
              ) : canBook ? (
                <button
                  onClick={() => {
                    if (!user) {
                      router.push("/login");
                      return;
                    }
                    setBookingOpen(true);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
                >
                  Request Free Booking (Zero Deposit)
                </button>
              ) : (
                <button
                  disabled
                  className="w-full cursor-not-allowed rounded-xl bg-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-500"
                >
                  Currently {badge.label} — Booking Unavailable
                </button>
              )}

              <button
                onClick={() => setEnquiryOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <MessageSquare className="h-4 w-4 text-blue-600" />
                Ask a Question / Send Enquiry
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Vehicles */}
      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-bold text-slate-900">
            Similar Available Vehicles
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((item) => (
              <VehicleCard key={item.id} vehicle={item} />
            ))}
          </div>
        </section>
      )}

      {/* Free Booking Modal */}
      {bookingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Free Vehicle Booking Request
                </h3>
                <p className="text-xs text-emerald-600">
                  Zero deposit • No payment required
                </p>
              </div>
              <button
                onClick={() => setBookingOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleBookingSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Contact Phone Number *
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Preferred Inspection Date
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Notes for Showroom Team
                </label>
                <textarea
                  rows={3}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="Preferred visit time or questions..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {bookingMsg && (
                <div
                  className={`rounded-xl p-3 text-xs font-medium ${
                    bookingMsg.type === "ok"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {bookingMsg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submittingBooking || bookingMsg?.type === "ok"}
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {submittingBooking ? "Submitting..." : "Confirm Free Booking Request"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Enquiry Modal */}
      {enquiryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Vehicle Enquiry</h3>
              <button
                onClick={() => setEnquiryOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleEnquirySubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Phone Number *
                </label>
                <input
                  required
                  value={enqPhone}
                  onChange={(e) => setEnqPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Subject *
                </label>
                <input
                  required
                  value={enqSubject}
                  onChange={(e) => setEnqSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Message *
                </label>
                <textarea
                  required
                  rows={3}
                  value={enqMessage}
                  onChange={(e) => setEnqMessage(e.target.value)}
                  placeholder="Ask about service history, inspection slots, or features..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              {enqFeedback && (
                <p className="rounded-xl bg-blue-50 p-3 text-xs font-medium text-blue-700">
                  {enqFeedback}
                </p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Send Enquiry
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
