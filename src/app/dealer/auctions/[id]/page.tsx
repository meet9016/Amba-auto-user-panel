"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { io, Socket } from "socket.io-client";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileCheck2,
  Gavel,
  History,
  Radio,
  Trophy,
  Users,
} from "lucide-react";
import { Input } from "@/components/ui";
import { TranslatedText } from "@/components/TranslatedText";
import { useDealerAuth } from "@/context/DealerAuthContext";
import { useLanguage, useTranslatedText } from "@/context/LanguageContext";
import { dealerFetch, getDealerToken } from "@/lib/api";
import { getBackendUrl } from "@/lib/config";
import {
  formatKm,
  formatPrice,
  getAuctionStatusLabel,
  getFuelLabel,
  getTransmissionLabel,
  resolveMediaUrl,
} from "@/lib/format";
import { Auction, Bid } from "@/types";

export default function DealerLiveAuctionRoomPage() {
  const { id } = useParams<{ id: string }>();
  const { dealer, loading: authLoading } = useDealerAuth();
  const { t } = useLanguage();

  const [auction, setAuction] = useState<Auction | null>(null);
  const [roundsHistory, setRoundsHistory] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bidError, setBidError] = useState<string | null>(null);
  const [bidFieldError, setBidFieldError] = useState<string | undefined>(undefined);
  const [bidSuccess, setBidSuccess] = useState<string | null>(null);
  const [bidAmount, setBidAmount] = useState<string>("");
  const [placingBid, setPlacingBid] = useState(false);

  const [socketConnected, setSocketConnected] = useState(false);
  const [activeDealers, setActiveDealers] = useState(0);
  const [countdown, setCountdown] = useState("");
  const socketRef = useRef<Socket | null>(null);

  const loadAuction = useCallback(async () => {
    if (!id || !dealer) return;
    try {
      const res = await dealerFetch<{ auction: Auction; roundsHistory: Auction[] }>(
        `/dealer/auctions/${id}`
      );
      setAuction(res.auction);
      setRoundsHistory(res.roundsHistory);

      const minNext =
        res.auction.currentHighestBid !== null &&
        res.auction.currentHighestBid !== undefined
          ? res.auction.currentHighestBid + res.auction.bidIncrement
          : res.auction.startingPrice;
      setBidAmount((prev) => {
        const num = Number(prev);
        return !prev || Number.isNaN(num) || num < minNext ? String(minNext) : prev;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load auction");
    } finally {
      setLoading(false);
    }
  }, [id, dealer]);

  useEffect(() => {
    if (!authLoading && dealer) {
      loadAuction();
    } else if (!authLoading && !dealer) {
      setLoading(false);
    }
  }, [authLoading, dealer, loadAuction]);

  // Countdown timer
  useEffect(() => {
    if (!auction) return;
    const tick = () => {
      const target =
        auction.status === "SCHEDULED"
          ? new Date(auction.startsAt).getTime()
          : new Date(auction.endsAt).getTime();
      const diff = target - Date.now();
      if (diff <= 0) {
        setCountdown(
          auction.status === "LIVE" ? t.auctionRoom.ending : t.auctionRoom.ended
        );
        return;
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(
        h > 0
          ? `${h}${t.common.hoursShort} ${m}${t.common.minsShort} ${s}${t.common.secsShort}`
          : `${m}${t.common.minsShort} ${s}${t.common.secsShort}`
      );
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [
    auction,
    t.auctionRoom.ending,
    t.auctionRoom.ended,
    t.common.hoursShort,
    t.common.minsShort,
    t.common.secsShort,
  ]);

  // Socket.IO live bidding room
  useEffect(() => {
    if (!id || !dealer) return;
    const token = getDealerToken();
    const backendUrl = getBackendUrl();
    if (!token || !backendUrl) return;

    const socket = io(backendUrl, {
      auth: { token },
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setSocketConnected(true);
      socket.emit("join_auction", id);
    });

    socket.on("disconnect", () => {
      setSocketConnected(false);
    });

    socket.on(
      "auction:viewer_count",
      (data: { auctionId: string; activeDealers: number }) => {
        if (data.auctionId === id) {
          setActiveDealers(data.activeDealers);
        }
      }
    );

    socket.on(
      "auction:bid_placed",
      (data: {
        auctionId: string;
        bid: Bid;
        currentHighestBid: number;
        highestBidder: Auction["highestBidder"];
      }) => {
        if (data.auctionId !== id) return;
        setAuction((prev) => {
          if (!prev) return prev;
          const existingBids = prev.bids || [];
          const nextMin = data.currentHighestBid + prev.bidIncrement;
          setBidAmount((cur) =>
            Number(cur) < nextMin ? String(nextMin) : cur
          );
          if (existingBids.some((b) => b.id === data.bid.id)) return prev;
          return {
            ...prev,
            currentHighestBid: data.currentHighestBid,
            highestBidderId: data.highestBidder?.id ?? data.bid.dealerId,
            highestBidder: data.highestBidder,
            bids: [data.bid, ...existingBids],
          };
        });
      }
    );

    socket.on("auction:status_changed", () => loadAuction());
    socket.on("auction:ended", () => loadAuction());
    socket.on("auction:approved", () => loadAuction());
    socket.on("auction:rejected", () => loadAuction());

    return () => {
      socket.emit("leave_auction", id);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [id, dealer, loadAuction]);

  const validateBidAmount = (raw: string): string | undefined => {
    const trimmed = raw.trim();
    if (!trimmed) {
      return t.auctionRoom.bidRequired;
    }
    const amount = Number(trimmed);
    if (!Number.isFinite(amount) || amount <= 0) {
      return t.auctionRoom.bidInvalid;
    }
    if (auction) {
      const minBid =
        auction.currentHighestBid !== null &&
        auction.currentHighestBid !== undefined
          ? auction.currentHighestBid + auction.bidIncrement
          : auction.startingPrice;
      if (amount < minBid) {
        return t.auctionRoom.bidMinError(formatPrice(minBid));
      }
    }
    return undefined;
  };

  const placeDealerBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auction || !id) return;

    const fieldErr = validateBidAmount(bidAmount);
    setBidFieldError(fieldErr);
    if (fieldErr) {
      setBidError(null);
      return;
    }

    const amount = Number(bidAmount.trim());
    setBidError(null);
    setBidSuccess(null);
    setPlacingBid(true);

    try {
      const socket = socketRef.current;
      if (socket && socket.connected) {
        const ack = await new Promise<{ ok: boolean; message?: string }>((resolve) => {
          socket.emit("place_bid", { auctionId: id, amount }, resolve);
        });
        if (!ack.ok) {
          throw new Error(ack.message || t.auctionRoom.bidFailed);
        }
      } else {
        await dealerFetch(`/dealer/auctions/${id}/bids`, {
          method: "POST",
          body: JSON.stringify({ amount }),
        });
        await loadAuction();
      }
      setBidSuccess(t.auctionRoom.bidPlacedSuccess(formatPrice(amount)));
    } catch (err) {
      setBidError(err instanceof Error ? err.message : t.auctionRoom.bidFailed);
    } finally {
      setPlacingBid(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (!dealer) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Gavel className="mx-auto h-12 w-12 text-blue-600" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          {t.auctionRoom.signInRequired}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {t.auctionRoom.signInRequiredSub}
        </p>
        <Link
          href="/dealer"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {t.auctionRoom.goToSignIn}
        </Link>
      </div>
    );
  }

  if (error || !auction) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-sm text-rose-600">{error || t.auctionRoom.notFound}</p>
        <Link
          href="/dealer"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.auctionRoom.backToPortal}
        </Link>
      </div>
    );
  }

  const minRequired =
    auction.currentHighestBid !== null && auction.currentHighestBid !== undefined
      ? auction.currentHighestBid + auction.bidIncrement
      : auction.startingPrice;
  const isHighestBidder = auction.highestBidderId === dealer.id;
  const primaryImage = resolveMediaUrl(auction.vehicle?.images?.[0]?.url);

  const translatedLeadingName = useTranslatedText(
    auction.highestBidder
      ? auction.highestBidder.dealerProfile?.dealershipName ||
          auction.highestBidder.name
      : ""
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dealer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.auctionRoom.backToAuctions}
        </Link>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
              socketConnected
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                socketConnected ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {socketConnected ? t.auctionRoom.liveConnected : t.auctionRoom.reconnecting}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-slate-700">
            <Users className="h-3.5 w-3.5" />
            {t.auctionRoom.dealersWatching(activeDealers)}
          </span>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left column: Vehicle + Bid History */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="relative h-72 bg-slate-100 sm:h-80">
              <img
                src={primaryImage}
                alt={auction.vehicle?.title || "Vehicle"}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-4 top-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-900/90 px-3 py-1 text-xs font-semibold text-white">
                  {auction.status === "LIVE" && (
                    <Radio className="h-3.5 w-3.5 animate-pulse text-rose-400" />
                  )}
                  {getAuctionStatusLabel(auction.status, t)}
                </span>
                <span className="rounded-md bg-white/95 px-3 py-1 text-xs font-bold text-slate-900">
                  {t.common.round} {auction.roundNumber}
                </span>
              </div>
            </div>

            <div className="p-6">
              <p className="text-xs font-semibold tracking-wide text-blue-600">
                {auction.auctionCode} • {auction.vehicle?.code}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-slate-900">
                <TranslatedText text={auction.vehicle?.title} />
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                <TranslatedText text={auction.vehicle?.description} />
              </p>

              {auction.vehicle && (
                <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-4">
                  <div>
                    <span className="text-slate-500">{t.auctionRoom.year}</span>
                    <p className="mt-0.5 font-bold text-slate-900">
                      {auction.vehicle.year}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">{t.auctionRoom.driven}</span>
                    <p className="mt-0.5 font-bold text-slate-900">
                      {formatKm(auction.vehicle.mileageKm, t.common.km)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">{t.auctionRoom.fuelGear}</span>
                    <p className="mt-0.5 font-bold text-slate-900">
                      {getFuelLabel(auction.vehicle.fuelType, t)} •{" "}
                      {getTransmissionLabel(auction.vehicle.transmission, t)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">{t.auctionRoom.regCity}</span>
                    <p className="mt-0.5 font-bold text-slate-900">
                      <TranslatedText text={auction.vehicle.registrationCity} />
                    </p>
                  </div>
                </div>
              )}

              {auction.vehicle?.documents && auction.vehicle.documents.length > 0 && (
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold text-slate-500">
                    {t.auctionRoom.vehicleDocs}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {auction.vehicle.documents.map((doc) => (
                      <span
                        key={doc.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                      >
                        <FileCheck2
                          className={`h-3.5 w-3.5 ${
                            doc.isVerified ? "text-emerald-600" : "text-slate-400"
                          }`}
                        />
                        <TranslatedText text={doc.title} />
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Live Bid Feed */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Gavel className="h-4 w-4 text-blue-600" />
              {t.auctionRoom.liveBidsHeading(auction.roundNumber, auction.bids?.length ?? 0)}
            </h2>
            {!auction.bids || auction.bids.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                {t.auctionRoom.noBidsYet}
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {auction.bids.map((b, idx) => {
                  const mine = b.dealerId === dealer.id;
                  return (
                    <div
                      key={b.id}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                        idx === 0
                          ? "border-emerald-200 bg-emerald-50/70"
                          : "border-slate-100 bg-slate-50/60"
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          <TranslatedText
                            text={
                              b.dealer?.dealerProfile?.dealershipName ||
                              b.dealer?.name ||
                              t.common.dealerFallback
                            }
                          />
                          {mine && (
                            <span className="ml-2 rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                              {t.auctionRoom.youBadge}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(b.createdAt).toLocaleTimeString(t.common.locale)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-900">
                          {formatPrice(b.amount)}
                        </p>
                        {idx === 0 && (
                          <span className="text-xs font-semibold text-emerald-700">
                            {t.auctionRoom.highestBidLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Multi-round history */}
          {roundsHistory.length > 1 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <History className="h-4 w-4 text-slate-600" />
                {t.auctionRoom.previousRounds}
              </h2>
              <div className="mt-4 space-y-3">
                {roundsHistory.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {t.common.round} {r.roundNumber} • {getAuctionStatusLabel(r.status, t)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {r.bids?.length ?? 0} {t.common.bidsCount} • {formatPrice(r.startingPrice)}
                      </p>
                    </div>
                    <p className="font-bold text-slate-900">
                      {r.currentHighestBid
                        ? formatPrice(r.currentHighestBid)
                        : t.common.noBids}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column: Bidding Console */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wide text-slate-500">
                {auction.status === "SCHEDULED"
                  ? t.auctionRoom.startsIn
                  : t.auctionRoom.timeRemaining}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                <Clock className="h-3.5 w-3.5" />
                {countdown}
              </span>
            </div>

            <div className="mt-5 rounded-xl bg-slate-900 p-5 text-white">
              <p className="text-xs font-medium tracking-wide text-slate-300">
                {auction.currentHighestBid
                  ? t.auctionRoom.currentHighestBid
                  : t.auctionRoom.startingBid}
              </p>
              <p className="mt-1 text-3xl font-bold">
                {formatPrice(auction.currentHighestBid ?? auction.startingPrice)}
              </p>
              <p className="mt-2 text-sm text-slate-300">
                {auction.highestBidder
                  ? t.auctionRoom.leading(translatedLeadingName)
                  : t.auctionRoom.noBidsPlacedYet}
              </p>
            </div>

            {isHighestBidder && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                <Trophy className="h-4 w-4 shrink-0" />
                {t.auctionRoom.currentlyHighestBanner}
              </div>
            )}

            {auction.status === "LIVE" ? (
              <form noValidate onSubmit={placeDealerBid} className="mt-5 space-y-4">
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>{t.auctionRoom.minNextBid}: {formatPrice(minRequired)}</span>
                  <span>{t.auctionRoom.step}: +{formatPrice(auction.bidIncrement)}</span>
                </div>

                {/* Quick increments */}
                <div className="grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((mult) => {
                    const preset = minRequired + mult * auction.bidIncrement;
                    return (
                      <button
                        key={mult}
                        type="button"
                        onClick={() => {
                          setBidAmount(String(preset));
                          setBidFieldError(undefined);
                          setBidError(null);
                        }}
                        className="rounded-lg border border-slate-200 bg-slate-50 py-2 text-sm font-semibold text-slate-800 hover:border-blue-400 hover:bg-blue-50"
                      >
                        {formatPrice(preset)}
                      </button>
                    );
                  })}
                </div>

                <Input
                  label={t.auctionRoom.yourBidAmount}
                  type="number"
                  required
                  value={bidAmount}
                  error={bidFieldError}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setBidAmount(nextVal);
                    if (bidFieldError) {
                      setBidFieldError(validateBidAmount(nextVal));
                    }
                  }}
                  onBlur={(e) => {
                    setBidFieldError(validateBidAmount(e.target.value));
                  }}
                  className="py-3 text-base font-bold text-slate-900"
                />

                {bidError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                    {bidError}
                  </div>
                )}
                {bidSuccess && (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    {bidSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={placingBid || isHighestBidder}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Gavel className="h-4 w-4" />
                  {placingBid
                    ? t.auctionRoom.placingBid
                    : isHighestBidder
                    ? t.auctionRoom.youLeadAuction
                    : t.auctionRoom.placeLiveBid}
                </button>
              </form>
            ) : (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-600">
                {auction.status === "SCHEDULED"
                  ? t.auctionRoom.biddingOpensAt(
                      new Date(auction.startsAt).toLocaleString(t.common.locale)
                    )
                  : auction.status === "APPROVED"
                  ? t.auctionRoom.roundApproved
                  : t.auctionRoom.biddingClosed(getAuctionStatusLabel(auction.status, t))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
