"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Heart,
  MessageSquare,
  User as UserIcon,
  XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { TranslatedText } from "@/components/TranslatedText";
import {
  formatPrice,
  getBookingStatusLabel,
  getEnquiryStatusLabel,
  resolveMediaUrl,
} from "@/lib/format";
import { Booking, Enquiry, NotificationItem, Vehicle } from "@/types";

type Tab = "bookings" | "wishlist" | "enquiries" | "notifications" | "profile";

export default function CustomerDashboardPage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("bookings");

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wishlist, setWishlist] = useState<{ id: string; vehicle: Vehicle }[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  // Profile edit
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileCity, setProfileCity] = useState("");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [b, w, e, n] = await Promise.all([
        apiFetch<Booking[]>("/customer/bookings"),
        apiFetch<{ id: string; vehicle: Vehicle }[]>("/customer/wishlist"),
        apiFetch<Enquiry[]>("/customer/enquiries"),
        apiFetch<NotificationItem[]>("/customer/notifications"),
      ]);
      setBookings(b);
      setWishlist(w);
      setEnquiries(e);
      setNotifications(n);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    setProfileName(user.name);
    setProfilePhone(user.phone || "");
    setProfileCity(user.city || "");
    loadDashboard();
  }, [user, authLoading, router, loadDashboard]);

  const handleCancelBooking = async (bookingId: string) => {
    await apiFetch(`/customer/bookings/${bookingId}/cancel`, { method: "PATCH" });
    setConfirmCancelId(null);
    loadDashboard();
  };

  const handleMarkAllRead = async () => {
    await apiFetch("/customer/notifications/read-all", { method: "PATCH" });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    await apiFetch("/auth/me", {
      method: "PATCH",
      body: JSON.stringify({
        name: profileName,
        phone: profilePhone,
        city: profileCity,
      }),
    });
    await refreshUser();
    setProfileMsg(t.dashboard.profileUpdated);
  };

  if (authLoading || !user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-500">
        {t.dashboard.loadingDashboard}
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {t.dashboard.welcomeBack(user.name)}
          </h1>
          <p className="text-sm text-slate-500">
            {t.dashboard.subtitle}
          </p>
        </div>
        <Link
          href="/cars"
          className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {t.dashboard.exploreMore}
        </Link>
      </div>

      {/* Overview Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:border-blue-300 hover:shadow-sm"
        >
          <p className="text-sm font-medium text-slate-500">{t.dashboard.totalBookings}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{bookings.length}</p>
        </button>
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:border-emerald-300 hover:shadow-sm"
        >
          <p className="text-sm font-medium text-slate-500">{t.dashboard.confirmedBookings}</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {bookings.filter((b) => b.status === "CONFIRMED" || b.status === "COMPLETED").length}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setTab("wishlist")}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:border-rose-300 hover:shadow-sm"
        >
          <p className="text-sm font-medium text-slate-500">{t.dashboard.savedWishlist}</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">{wishlist.length}</p>
        </button>
        <button
          type="button"
          onClick={() => setTab("notifications")}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:border-blue-300 hover:shadow-sm"
        >
          <p className="text-sm font-medium text-slate-500">{t.dashboard.unreadAlerts}</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">{unreadCount}</p>
        </button>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "bookings", label: t.dashboard.tabBookings, icon: CalendarCheck2 },
          { id: "wishlist", label: t.dashboard.tabWishlist, icon: Heart },
          { id: "enquiries", label: t.dashboard.tabEnquiries, icon: MessageSquare },
          {
            id: "notifications",
            label: `${t.dashboard.tabNotifications}${unreadCount ? ` (${unreadCount})` : ""}`,
            icon: Bell,
          },
          { id: "profile", label: t.dashboard.tabProfile, icon: UserIcon },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as Tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                active
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
      ) : (
        <>
          {/* Bookings Tab */}
          {tab === "bookings" && (
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-xs">
                  <p className="text-sm font-medium text-slate-700">
                    {t.dashboard.noBookings}
                  </p>
                  <Link
                    href="/cars"
                    className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    {t.dashboard.browseAvailable}
                  </Link>
                </div>
              ) : (
                bookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={resolveMediaUrl(b.vehicle.images?.[0]?.url)}
                        alt={b.vehicle.title}
                        className="h-20 w-28 rounded-xl object-cover"
                      />
                      <div>
                        <span className="text-xs font-semibold text-blue-600">
                          {b.bookingCode} • {t.dashboard.zeroDepositTag}
                        </span>
                        <Link
                          href={`/vehicles/${b.vehicleId}`}
                          className="block text-base font-bold text-slate-900 hover:underline"
                        >
                          <TranslatedText text={b.vehicle.title} />
                        </Link>
                        <p className="text-sm font-semibold text-slate-700">
                          {formatPrice(b.vehicle.price)}
                        </p>
                        {b.adminNotes && (
                          <p className="mt-1 text-sm text-slate-600">
                            {t.dashboard.adminNote}: <TranslatedText text={b.adminNotes} />
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-2 sm:items-end">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                          b.status === "CONFIRMED" || b.status === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-700"
                            : b.status === "PENDING"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {b.status === "CONFIRMED" || b.status === "COMPLETED" ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : b.status === "PENDING" ? (
                          <Clock className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        {getBookingStatusLabel(b.status, t)}
                      </span>
                      <p className="text-xs text-slate-500">
                        {t.dashboard.requestedOn(
                          new Date(b.createdAt).toLocaleDateString(t.common.locale)
                        )}
                      </p>
                      {(b.status === "PENDING" || b.status === "CONFIRMED") && (
                        confirmCancelId === b.id ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-slate-500">
                              {t.dashboard.confirmCancelPrompt}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCancelBooking(b.id)}
                              className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                              {t.dashboard.confirmYes}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                            >
                              {t.dashboard.confirmKeep}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(b.id)}
                            className="text-sm font-semibold text-rose-600 hover:underline"
                          >
                            {t.dashboard.cancelRequest}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Wishlist Tab */}
          {tab === "wishlist" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {wishlist.length === 0 ? (
                <p className="text-sm text-slate-500">{t.dashboard.noWishlist}</p>
              ) : (
                wishlist.map((w) => (
                  <Link
                    key={w.id}
                    href={`/vehicles/${w.vehicle.id}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300 hover:shadow-sm"
                  >
                    <img
                      src={resolveMediaUrl(w.vehicle.images?.[0]?.url)}
                      alt={w.vehicle.title}
                      className="h-16 w-24 rounded-xl object-cover"
                    />
                    <div>
                      <p className="line-clamp-1 text-sm font-semibold text-slate-900">
                        <TranslatedText text={w.vehicle.title} />
                      </p>
                      <p className="text-sm font-bold text-blue-600">
                        {formatPrice(w.vehicle.price)}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}

          {/* Enquiries Tab */}
          {tab === "enquiries" && (
            <div className="space-y-4">
              {enquiries.length === 0 ? (
                <p className="text-sm text-slate-500">{t.dashboard.noEnquiries}</p>
              ) : (
                enquiries.map((e) => (
                  <div
                    key={e.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        <TranslatedText text={e.subject} />
                      </h3>
                      <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {getEnquiryStatusLabel(e.status, t)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      <TranslatedText text={e.message} />
                    </p>
                    {e.adminReply && (
                      <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
                        <strong>{t.dashboard.showroomReply}:</strong>{" "}
                        <TranslatedText text={e.adminReply} />
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Notifications Tab */}
          {tab === "notifications" && (
            <div className="space-y-3">
              {notifications.length > 0 && (
                <div className="flex justify-end">
                  <button
                    onClick={handleMarkAllRead}
                    className="text-sm font-semibold text-blue-600 hover:underline"
                  >
                    {t.dashboard.markAllRead}
                  </button>
                </div>
              )}
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-500">{t.dashboard.noNotifications}</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-4 ${
                      n.isRead
                        ? "border-slate-200 bg-white"
                        : "border-blue-200 bg-blue-50/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-slate-900">
                        <TranslatedText text={n.title} />
                      </h4>
                      <span className="text-xs text-slate-500">
                        {new Date(n.createdAt).toLocaleString(t.common.locale)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      <TranslatedText text={n.message} />
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Profile Tab */}
          {tab === "profile" && (
            <form
              onSubmit={handleProfileSave}
              className="max-w-lg space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t.dashboard.fullName}
                </label>
                <input
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t.dashboard.emailReadOnly}
                </label>
                <input
                  disabled
                  value={user.email}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t.dashboard.phone}
                  </label>
                  <input
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t.dashboard.city}
                  </label>
                  <input
                    value={profileCity}
                    onChange={(e) => setProfileCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              {profileMsg && (
                <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                  {profileMsg}
                </p>
              )}
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                {t.dashboard.saveChanges}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
