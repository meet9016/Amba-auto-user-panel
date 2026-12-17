"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { dealerFetch, getDealerToken, setDealerToken } from "@/lib/api";
import { User } from "@/types";

interface DealerRegisterPayload {
  name: string;
  email: string;
  phone: string;
  city: string;
  password: string;
  dealershipName: string;
  licenseNumber: string;
  address: string;
}

interface DealerAuthContextValue {
  dealer: User | null;
  loading: boolean;
  loginDealer: (email: string, password: string) => Promise<User>;
  registerDealer: (payload: DealerRegisterPayload) => Promise<User>;
  logoutDealer: () => void;
  refreshDealer: () => Promise<void>;
}

const DealerAuthContext = createContext<DealerAuthContextValue | undefined>(undefined);

export function DealerAuthProvider({ children }: { children: React.ReactNode }) {
  const [dealer, setDealer] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshDealer = useCallback(async () => {
    const token = getDealerToken();
    if (!token) {
      setDealer(null);
      setLoading(false);
      return;
    }
    try {
      const me = await dealerFetch<User>("/auth/me");
      if (me.role !== "DEALER") {
        setDealerToken(null);
        setDealer(null);
      } else {
        setDealer(me);
      }
    } catch {
      setDealerToken(null);
      setDealer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshDealer();
  }, [refreshDealer]);

  const loginDealer = async (email: string, password: string) => {
    const res = await dealerFetch<{ token: string; user: User }>(
      "/auth/dealer/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );
    setDealerToken(res.token);
    setDealer(res.user);
    return res.user;
  };

  const registerDealer = async (payload: DealerRegisterPayload) => {
    const res = await dealerFetch<{ user: User }>("/auth/dealer/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.user;
  };

  const logoutDealer = () => {
    setDealerToken(null);
    setDealer(null);
  };

  return (
    <DealerAuthContext.Provider
      value={{
        dealer,
        loading,
        loginDealer,
        registerDealer,
        logoutDealer,
        refreshDealer,
      }}
    >
      {children}
    </DealerAuthContext.Provider>
  );
}

export function useDealerAuth() {
  const ctx = useContext(DealerAuthContext);
  if (!ctx) throw new Error("useDealerAuth must be used within DealerAuthProvider");
  return ctx;
}
