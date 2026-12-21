"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  Fuel,
  Gauge,
  Heart,
  MapPin,
  MessageSquare,
  Palette,
  Settings2,
  Share2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  formatKm,
  formatPrice,
  getFuelLabel,
  getTransmissionLabel,
  resolveMediaUrl,
  statusBadgeMeta,
} from "@/lib/format";
import { Vehicle } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useLanguage, useTranslatedText } from "@/context/LanguageContext";
import { TranslatedText } from "@/components/TranslatedText";
import { VehicleCard } from "@/components/VehicleCard";

export default function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [similar, setSimilar] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  // Free booking modal state
  const [bookingOpen, setBookingOpen] = useState(false);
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
        setEnqSubject(t.vehicleDetail.enquirySubjectDefault(res.vehicle.title));
      })
      .catch(() => setVehicle(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user?.phone) {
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
            phone: user?.phone || undefined,
            customerNotes: customerNotes.trim() || undefined,
          }),
        }
      );
      setBookingMsg({
        type: "ok",
        text: t.vehicleDetail.bookingSuccess(created.bookingCode),
      });
      setVehicle({ ...vehicle, existingBooking: created as unknown as Vehicle["existingBooking"] });
    } catch (err) {
      setBookingMsg({
        type: "err",
        text: err instanceof Error ? err.message : t.vehicleDetail.bookingFailed,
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
          name: user?.name || t.common.prospectiveBuyer,
          email: user?.email || "guest@autovault.com",
          phone: enqPhone,
          subject: enqSubject,
          message: enqMessage,
        }),
      });
      setEnqFeedback(t.vehicleDetail.enquirySuccess);
      setEnqMessage("");
    } catch (err) {
      setEnqFeedback(err instanceof Error ? err.message : t.vehicleDetail.enquiryFailed);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">{t.vehicleDetail.notFound}</h1>
        <Link href="/cars" className="mt-4 inline-block text-sm font-semibold text-blue-600">
          {t.vehicleDetail.backToInventory}
        </Link>
      </div>
    );
  }

  const images = vehicle.images?.length
    ? vehicle.images
    : [{ id: "default", url: "", isPrimary: true, sortOrder: 0 }];
  const badge = statusBadgeMeta(vehicle.status, t);
  const canBook = vehicle.status === "AVAILABLE" && !vehicle.existingBooking;

  return (
    <VehicleDetailInner
      vehicle={vehicle}
      similar={similar}
      images={images}
      activeImage={activeImage}
      setActiveImage={setActiveImage}
      badge={badge}
      canBook={canBook}
      user={user}
      handleToggleWishlist={handleToggleWishlist}
      setBookingOpen={setBookingOpen}
      setEnquiryOpen={setEnquiryOpen}
      bookingOpen={bookingOpen}
      customerNotes={customerNotes}
      setCustomerNotes={setCustomerNotes}
      bookingMsg={bookingMsg}
      submittingBooking={submittingBooking}
      handleBookingSubmit={handleBookingSubmit}
      enquiryOpen={enquiryOpen}
      enqPhone={enqPhone}
      setEnqPhone={setEnqPhone}
      enqSubject={enqSubject}
      setEnqSubject={setEnqSubject}
      enqMessage={enqMessage}
      setEnqMessage={setEnqMessage}
      enqFeedback={enqFeedback}
      handleEnquirySubmit={handleEnquirySubmit}
    />
  );
}

function VehicleDetailInner({
  vehicle,
  similar,
  images,
  activeImage,
  setActiveImage,
  badge,
  canBook,
  user,
  handleToggleWishlist,
  setBookingOpen,
  setEnquiryOpen,
  bookingOpen,
  customerNotes,
  setCustomerNotes,
  bookingMsg,
  submittingBooking,
  handleBookingSubmit,
  enquiryOpen,
  enqPhone,
  setEnqPhone,
  enqSubject,
  setEnqSubject,
  enqMessage,
  setEnqMessage,
  enqFeedback,
  handleEnquirySubmit,
}: {
  vehicle: Vehicle;
  similar: Vehicle[];
  images: Vehicle["images"];
  activeImage: number;
  setActiveImage: (i: number) => void;
  badge: { label: string; className: string };
  canBook: boolean;
  user: ReturnType<typeof useAuth>["user"];
  handleToggleWishlist: () => void;
  setBookingOpen: (v: boolean) => void;
  setEnquiryOpen: (v: boolean) => void;
  bookingOpen: boolean;
  customerNotes: string;
  setCustomerNotes: (v: string) => void;
  bookingMsg: { type: "ok" | "err"; text: string } | null;
  submittingBooking: boolean;
  handleBookingSubmit: (e: React.FormEvent) => void;
  enquiryOpen: boolean;
  enqPhone: string;
  setEnqPhone: (v: string) => void;
  enqSubject: string;
  setEnqSubject: (v: string) => void;
  enqMessage: string;
  setEnqMessage: (v: string) => void;
  enqFeedback: string | null;
  handleEnquirySubmit: (e: React.FormEvent) => void;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const translatedCity = useTranslatedText(vehicle.registrationCity);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href={vehicle.type === "CAR" ? "/cars" : "/bikes"}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        {vehicle.type === "CAR" ? t.vehicleDetail.backToCars : t.vehicleDetail.backToBikes}
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Gallery & Details */}
        <div className="space-y-8 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="relative aspect-[16/10] bg-slate-100">
              <img
                src={resolveMediaUrl(images[activeImage]?.url)}
                alt={vehicle.title}
                className="h-full w-full object-cover"
              />
              <span
                className={`absolute left-4 top-4 rounded-md border px-3 py-1 text-xs font-semibold ${badge.className}`}
              >
                {badge.label}
              </span>
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImage(
                        (activeImage - 1 + images.length) % images.length
                      )
                    }
                    aria-label={t.vehicleDetail.prevPhoto}
                    className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/75 text-white transition hover:bg-slate-900"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImage((activeImage + 1) % images.length)
                    }
                    aria-label={t.vehicleDetail.nextPhoto}
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/75 text-white transition hover:bg-slate-900"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <span className="absolute bottom-3 right-3 rounded-md bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white">
                    {activeImage + 1} / {images.length}
                  </span>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto p-4">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImage(i)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${i === activeImage ? "border-blue-600" : "border-transparent opacity-70"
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
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-lg font-bold text-slate-900">{t.vehicleDetail.overview}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              <TranslatedText text={vehicle.description} />
            </p>

            {vehicle.highlights?.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-slate-900">
                  {t.vehicleDetail.keyHighlights}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {vehicle.highlights.map((h) => (
                    <span
                      key={h}
                      className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <TranslatedText text={h} />
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Specifications Grid */}
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-slate-900">
                {t.vehicleDetail.technicalSpecs}
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {Object.entries(vehicle.specifications || {}).map(([key, val]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm"
                  >
                    <span className="text-slate-500">
                      <TranslatedText text={key} />
                    </span>
                    <span className="font-semibold text-slate-900">
                      <TranslatedText text={String(val)} />
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Verified Documents */}
            {vehicle.documents && vehicle.documents.length > 0 && (
              <div className="mt-8">
                <h3 className="text-sm font-semibold text-slate-900">
                  {t.vehicleDetail.verifiedDocs}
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
                          <p className="text-sm font-semibold text-slate-900">
                            <TranslatedText text={doc.title} />
                          </p>
                          <p className="text-xs text-slate-500">
                            <TranslatedText text={doc.docType} />
                          </p>
                        </div>
                      </div>
                      {doc.isVerified && (
                        <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          {t.vehicleDetail.verified}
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
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-wide text-blue-600">
                  {vehicle.code} • <TranslatedText text={vehicle.brand} />
                </p>
                <h1 className="mt-1 text-2xl font-bold text-slate-900">
                  <TranslatedText text={vehicle.title} />
                </h1>
                {vehicle.variant && (
                  <p className="mt-0.5 text-sm text-slate-500">
                    <TranslatedText text={vehicle.variant} />
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${copiedLink
                      ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  title={copiedLink ? t.common.linkCopied : t.common.copyLink}
                  aria-label={copiedLink ? t.common.linkCopied : t.common.copyLink}
                >
                  {copiedLink ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <Share2 className="h-5 w-5" />
                  )}
                </button>
                <button
                  onClick={handleToggleWishlist}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${vehicle.isWishlisted
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  title={t.vehicleDetail.saveToWishlist}
                  aria-label={t.vehicleDetail.saveToWishlist}
                >
                  <Heart className={`h-5 w-5 ${vehicle.isWishlisted ? "fill-current" : ""}`} />
                </button>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-slate-900 p-5 text-white">
              <p className="text-xs font-medium text-slate-300">{t.vehicleDetail.directPrice}</p>
              <p className="mt-1 text-3xl font-bold">{formatPrice(vehicle.price)}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                {t.vehicleDetail.freeBookingSub}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-[13px]">
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Calendar className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">{t.vehicleDetail.modelYear}</p>
                  <p className="font-semibold text-slate-900">{vehicle.year}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Gauge className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">{t.vehicleDetail.odometer}</p>
                  <p className="font-semibold text-slate-900">
                    {formatKm(vehicle.mileageKm, t.common.km)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Fuel className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">{t.vehicleDetail.fuel}</p>
                  <p className="font-semibold text-slate-900">
                    {getFuelLabel(vehicle.fuelType, t)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Settings2 className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">{t.vehicleDetail.transmission}</p>
                  <p className="font-semibold text-slate-900">
                    {getTransmissionLabel(vehicle.transmission, t)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Users className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">{t.vehicleDetail.ownership}</p>
                  <p className="font-semibold text-slate-900">
                    {vehicle.ownersCount} {t.common.ownerSuffix}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
                <Palette className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-slate-500">{t.vehicleDetail.color}</p>
                  <p className="font-semibold text-slate-900">
                    <TranslatedText text={vehicle.color} />
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
              <MapPin className="h-3.5 w-3.5" />
              {t.vehicleDetail.registeredIn(translatedCity, vehicle.registrationNumber)}
            </div>

            <div className="mt-6 space-y-3">
              {vehicle.existingBooking ? (
                <Link
                  href="/dashboard"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {t.vehicleDetail.bookedTrack(vehicle.existingBooking.bookingCode)}
                </Link>
              ) : canBook ? (
                <div className="space-y-1.5">
                  <button
                    onClick={() => {
                      if (!user) {
                        router.push("/login");
                        return;
                      }
                      setBookingOpen(true);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3.5 text-[15px] font-semibold text-white shadow-xs transition hover:bg-blue-700"
                  >
                    {t.vehicleDetail.requestFreeBooking}
                  </button>
                  {!user && (
                    <p className="text-center text-xs text-slate-500">
                      {t.vehicleDetail.signInRequiredNote}
                    </p>
                  )}
                </div>
              ) : (
                <button
                  disabled
                  className="w-full cursor-not-allowed rounded-xl bg-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-500"
                >
                  {t.vehicleDetail.currentlyUnavailable(badge.label)}
                </button>
              )}

              <button
                onClick={() => setEnquiryOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <MessageSquare className="h-4 w-4 text-blue-600" />
                {t.vehicleDetail.askQuestion}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Vehicles */}
      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-bold text-slate-900">
            {t.vehicleDetail.similarAvailable}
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
          <div className="w-full max-w-[480px] rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {t.vehicleDetail.bookingModalTitle}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-emerald-600">
                  {t.vehicleDetail.bookingModalSub}
                </p>
              </div>
              <button
                onClick={() => setBookingOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label={t.vehicleDetail.closeBookingModal}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleBookingSubmit} className="mt-5 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {t.vehicleDetail.notesLabel}
                </label>
                <textarea
                  rows={4}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder={t.vehicleDetail.notesPlaceholder}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                />
              </div>

              {bookingMsg && (
                <div
                  className={`rounded-xl p-3.5 text-sm font-medium ${bookingMsg.type === "ok"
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
                className="w-full rounded-xl bg-blue-600 py-3.5 text-base font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {submittingBooking ? t.vehicleDetail.submitting : t.vehicleDetail.confirmBookingBtn}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Enquiry Modal */}
      {enquiryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">{t.vehicleDetail.enquiryModalTitle}</h3>
              <button
                onClick={() => setEnquiryOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleEnquirySubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {t.vehicleDetail.phoneLabel}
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
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {t.vehicleDetail.subjectLabel}
                </label>
                <input
                  required
                  value={enqSubject}
                  onChange={(e) => setEnqSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {t.vehicleDetail.messageLabel}
                </label>
                <textarea
                  required
                  rows={3}
                  value={enqMessage}
                  onChange={(e) => setEnqMessage(e.target.value)}
                  placeholder={t.vehicleDetail.messagePlaceholder}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              {enqFeedback && (
                <p className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm font-medium text-blue-700">
                  {enqFeedback}
                </p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                {t.vehicleDetail.sendEnquiryBtn}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
