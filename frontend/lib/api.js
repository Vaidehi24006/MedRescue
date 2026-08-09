const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || "Something went wrong. Please try again.");
  }
  return data;
}

export const api = {
  register: (payload) =>
    request("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    request("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  createListing: (payload) =>
    request("/api/listings", { method: "POST", body: JSON.stringify(payload) }),
  myListings: (donorId) => request(`/api/listings/mine/${donorId}`),
  feed: (recipientId, neededQty = 1) =>
    request(`/api/listings/feed/${recipientId}?needed_qty=${neededQty}`),
  createClaim: (payload) =>
    request("/api/claims", { method: "POST", body: JSON.stringify(payload) }),
  markPickedUp: (claimId) => request(`/api/claims/${claimId}/pickup`, { method: "POST" }),
  myClaims: (recipientId) => request(`/api/claims/mine/${recipientId}`),
  stats: () => request("/api/stats"),
};

export function currentUser() {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem("medrescue_user");
  return raw ? JSON.parse(raw) : null;
}

export function setCurrentUser(user) {
  window.localStorage.setItem("medrescue_user", JSON.stringify(user));
}

export function logout() {
  window.localStorage.removeItem("medrescue_user");
}
