const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

function getStoredToken(key: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(key);
}

function setStoredToken(key: string, token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(key, token);
  } else {
    localStorage.removeItem(key);
  }
}

export const getCustomerToken = () => getStoredToken("autovault_customer_token");
export const setCustomerToken = (token: string | null) =>
  setStoredToken("autovault_customer_token", token);

export const getDealerToken = () => getStoredToken("autovault_dealer_token");
export const setDealerToken = (token: string | null) =>
  setStoredToken("autovault_dealer_token", token);

async function requestWithToken<T>(
  path: string,
  token: string | null,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || `Request failed (${res.status})`);
  }
  return json.data as T;
}

export function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  return requestWithToken<T>(path, getCustomerToken(), options);
}

export function dealerFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  return requestWithToken<T>(path, getDealerToken(), options);
}
