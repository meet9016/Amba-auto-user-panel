"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
  Gavel,
  LogOut,
  Radio,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { useDealerAuth } from "@/context/DealerAuthContext";
import { dealerFetch } from "@/lib/api";
import { formatKm, formatPrice, resolveMediaUrl } from "@/lib/format";
import { Auction, Bid, NotificationItem } from "@/types";

function formatCountdown(endsAt: string, nowMs: number) {
  const diff = new Date(endsAt).getTime() - nowMs;
  if (diff <= 0) return "Ended";
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return hrs > 0 ? `${hrs}h ${mins}m ${secs}s` : `${mins}m ${secs}s`;
}

function auctionBadge(status: string) {
  switch (status) {
    case "LIVE":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "SCHEDULED":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "ENDED_PENDING_APPROVAL":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export default function DealerPortalPage() {
  const { dealer, loading, loginDealer, registerDealer, logoutDealer } =
    useDealerAuth();

  // Auth form state
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    dealershipName: "",
    licenseNumber: "",
    address: "",
  });
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<"auctions" | "bids" | "notifications">(
    "auctions"
  );
  const [statusFilter, setStatusFilter] = useState("");
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [bids, setBids] = useState<Bid[]>([]);
  const [wonAuctions, setWonAuctions] = useState<Auction[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const loadDealerData = useCallback(async () => {
    if (!dealer) return;
    setDataLoading(true);
    try {
      const [aucs, bidRes, notifs] = await Promise.all([
        dealerFetch<Auction[]>(
          statusFilter ? `/dealer/auctions?status=${statusFilter}` : "/dealer/auctions"
        ),
        dealerFetch<{ bids: Bid[]; wonAuctions: Auction[] }>("/dealer/bids"),
        dealerFetch<NotificationItem[]>("/dealer/notifications"),
      ]);
      setAuctions(aucs);
      setBids(bidRes.bids);
      setWonAuctions(bidRes.wonAuctions);
      setNotifications(notifs);
    } finally {
      setDataLoading(false);
    }
  }, [dealer, statusFilter]);

  useEffect(() => {
    loadDealerData();
  }, [loadDealerData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setSubmitting(true);
    try {
      await loginDealer(email, password);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Dealer login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setSubmitting(true);
    try {
      await registerDealer(regForm);
      setAuthSuccess(
        "Dealer application submitted! Once an admin approves your dealership, you can sign in and participate in live auctions."
      );
      setAuthTab("login");
      setEmail(regForm.email);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  const markAllRead = async () => {
    await dealerFetch("/dealer/notifications/read-all", { method: "PATCH" });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  // Unauthenticated Dealer Login / Register Gate
  if (!dealer) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left info */}
          <div className="rounded-3xl bg-slate-900 p-8 text-white lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-300">
              <Gavel className="h-3.5 w-3.5" />
              AutoVault Dealer Auction Desk
            </div>
            <h1 className="mt-4 text-2xl font-bold leading-snug">
              Bid in Live Verified Car &amp; Bike Auctions
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Approved dealerships get real-time Socket.IO bidding access, full vehicle inspection reports, and transparent multi-round auction history.
            </p>

            <div className="mt-6 space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Real-time live bidding rooms with instant outbid alerts</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Verified RC, insurance &amp; 140-point inspection docs</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Track won auctions and vehicle handover status</span>
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-800/70 p-4 text-xs">
              <p className="font-semibold text-slate-200">Demo Approved Dealers:</p>
              <p className="mt-1.5 text-slate-300">
                1. <span className="font-mono">dealer1@autovault.com</span> /{" "}
                <span className="font-mono">Dealer@123</span>
              </p>
              <p className="mt-1 text-slate-300">
                2. <span className="font-mono">dealer2@autovault.com</span> /{" "}
                <span className="font-mono">Dealer@123</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setAuthTab("login");
                  setEmail("dealer1@autovault.com");
                  setPassword("Dealer@123");
                }}
                className="mt-3 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Fill Dealer 1 Credentials
              </button>
            </div>
          </div>

          {/* Right auth card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-7">
            <div className="flex gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthTab("login");
                  setAuthError(null);
                }}
                className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                  authTab === "login"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Dealer Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab("register");
                  setAuthError(null);
                }}
                className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                  authTab === "register"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Apply as Dealer
              </button>
            </div>

            {authError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {authError}
              </div>
            )}
            {authSuccess && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {authSuccess}
              </div>
            )}

            {authTab === "login" ? (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Dealer Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dealer1@autovault.com"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting ? "Signing in..." : "Enter Dealer Auction Portal"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Full Name
                  </label>
                  <input
                    required
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Phone
                  </label>
                  <input
                    required
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    City
                  </label>
                  <input
                    required
                    value={regForm.city}
                    onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Dealership Name
                  </label>
                  <input
                    required
                    value={regForm.dealershipName}
                    onChange={(e) =>
                      setRegForm({ ...regForm, dealershipName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    License Number
                  </label>
                  <input
                    required
                    value={regForm.licenseNumber}
                    onChange={(e) =>
                      setRegForm({ ...regForm, licenseNumber: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Dealership Address
                  </label>
                  <input
                    required
                    value={regForm.address}
                    onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Password (min 6 chars)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    {submitting ? "Submitting Application..." : "Submit Dealer Application"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Dealer Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-slate-900 p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold">
                {dealer.dealerProfile?.dealershipName || dealer.name}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Approved Dealer
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-300">
              {dealer.name} • {dealer.email} • {dealer.dealerProfile?.city || dealer.city}
            </p>
          </div>
        </div>
        <button
          onClick={logoutDealer}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700"
        >
          <LogOut className="h-4 w-4" />
          Dealer Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab("auctions")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "auctions"
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Gavel className="h-4 w-4" />
            Auctions ({auctions.length})
          </button>
          <button
            onClick={() => setActiveTab("bids")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "bids"
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Trophy className="h-4 w-4" />
            My Bids &amp; Wins ({bids.length})
          </button>
          <button
            onClick={() => setActiveTab("notifications")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "notifications"
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Bell className="h-4 w-4" />
            Notifications
            {unreadCount > 0 && (
              <span className="rounded-full bg-rose-500 px-2 py-0.5 text-xs text-white">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {activeTab === "auctions" && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
          >
            <option value="">Active &amp; Upcoming</option>
            <option value="LIVE">Live Now</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="ENDED_PENDING_APPROVAL">Ended (Pending Approval)</option>
          </select>
        )}
      </div>

      {/* Content */}
      <div className="mt-6">
        {dataLoading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : activeTab === "auctions" ? (
          auctions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              No auctions match the selected filter right now.
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {auctions.map((a) => {
                const img = resolveMediaUrl(a.vehicle?.images?.[0]?.url);
                const isHighest = a.highestBidderId === dealer.id;
                const currentPrice = a.currentHighestBid ?? a.startingPrice;
                return (
                  <div
                    key={a.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                  >
                    <div className="relative h-48 bg-slate-100">
                      <img
                        src={img}
                        alt={a.vehicle?.title || "Auction Vehicle"}
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${auctionBadge(
                          a.status
                        )}`}
                      >
                        {a.status === "LIVE" && (
                          <Radio className="h-3.5 w-3.5 animate-pulse" />
                        )}
                        {a.status.replaceAll("_", " ")}
                      </span>
                      <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-white">
                        Round {a.roundNumber}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-medium text-slate-500">
                        {a.auctionCode} • {a.vehicle?.year} •{" "}
                        {a.vehicle ? formatKm(a.vehicle.mileageKm) : ""}
                      </p>
                      <h3 className="mt-1 line-clamp-1 text-base font-bold text-slate-900">
                        {a.vehicle?.title}
                      </h3>

                      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                        <div>
                          <p className="text-[11px] font-medium uppercase text-slate-500">
                            {a.currentHighestBid ? "Highest Bid" : "Starting Price"}
                          </p>
                          <p className="text-base font-bold text-slate-900">
                            {formatPrice(currentPrice)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-medium uppercase text-slate-500">
                            {a.status === "SCHEDULED" ? "Starts At" : "Time Left"}
                          </p>
                          <p className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700">
                            <CalendarClock className="h-3.5 w-3.5" />
                            {a.status === "SCHEDULED"
                              ? new Date(a.startsAt).toLocaleDateString()
                              : formatCountdown(a.endsAt, nowMs)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
                        <span>Increment: {formatPrice(a.bidIncrement)}</span>
                        <span>{a._count?.bids ?? 0} bids</span>
                      </div>

                      {isHighest && (
                        <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                          You currently hold the highest bid!
                        </div>
                      )}

                      <Link
                        href={`/dealer/auctions/${a.id}`}
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600"
                      >
                        <Gavel className="h-4 w-4" />
                        {a.status === "LIVE" ? "Enter Live Bidding Room" : "View Auction"}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : activeTab === "bids" ? (
          <div className="space-y-8">
            {wonAuctions.length > 0 && (
              <div>
                <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-900">
                  <Award className="h-5 w-5 text-emerald-600" />
                  Won Auctions ({wonAuctions.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {wonAuctions.map((w) => (
                    <div
                      key={w.id}
                      className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4"
                    >
                      <img
                        src={resolveMediaUrl(w.vehicle?.images?.[0]?.url)}
                        alt={w.vehicle?.title || "Won Vehicle"}
                        className="h-20 w-28 rounded-xl object-cover"
                      />
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-emerald-700">
                          {w.auctionCode} • APPROVED
                        </p>
                        <h3 className="font-bold text-slate-900">{w.vehicle?.title}</h3>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          Winning Bid: {formatPrice(w.currentHighestBid || 0)}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Handover: {w.vehicle?.handover?.status || "PENDING_HANDOVER"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="font-bold text-slate-900">My Bid History</h2>
              </div>
              {bids.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  You have not placed any bids yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Vehicle</th>
                        <th className="px-5 py-3">Auction</th>
                        <th className="px-5 py-3">Your Bid</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3">Placed At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {bids.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/60">
                          <td className="px-5 py-3 font-medium text-slate-900">
                            {b.vehicle?.title || "Vehicle"}
                          </td>
                          <td className="px-5 py-3">
                            <Link
                              href={`/dealer/auctions/${b.auctionId}`}
                              className="font-semibold text-blue-600 hover:underline"
                            >
                              {b.auction?.auctionCode} (R{b.roundNumber})
                            </Link>
                          </td>
                          <td className="px-5 py-3 font-bold text-slate-900">
                            {formatPrice(b.amount)}
                          </td>
                          <td className="px-5 py-3">
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                              {b.isWinning ? "Winning Bid" : b.auction?.status}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-xs text-slate-500">
                            {new Date(b.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="font-bold text-slate-900">Dealer Notifications</h2>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Mark all as read
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                No notifications yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`px-5 py-4 ${n.isRead ? "bg-white" : "bg-blue-50/40"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                      <span className="text-xs text-slate-400">
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
