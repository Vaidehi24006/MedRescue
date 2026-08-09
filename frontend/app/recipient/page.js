"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import BlisterCard from "../../components/BlisterCard";
import { api, currentUser } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";

export default function RecipientDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [feed, setFeed] = useState([]);
  const [claims, setClaims] = useState([]);
  const [neededQty, setNeededQty] = useState(5);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState(null);
  const [tab, setTab] = useState("feed");
  const { t } = useLanguage();

  useEffect(() => {
    const u = currentUser();
    if (!u || u.role !== "recipient") {
      router.push("/login");
      return;
    }
    setUser(u);
    load(u.id, neededQty);
  }, []);

  function load(recipientId, qty) {
    setLoading(true);
    Promise.all([api.feed(recipientId, qty), api.myClaims(recipientId)])
      .then(([f, c]) => {
        setFeed(f);
        setClaims(c);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  async function handleClaim(listing) {
    setClaimingId(listing.id);
    try {
      await api.createClaim({
        listing_id: listing.id,
        recipient_id: user.id,
        quantity_needed: Number(neededQty) || 1,
      });
      load(user.id, neededQty);
      setTab("claims");
    } catch (err) {
      alert(err.message);
    } finally {
      setClaimingId(null);
    }
  }

  async function handlePickup(claimId) {
    try {
      await api.markPickedUp(claimId);
      load(user.id, neededQty);
    } catch (err) {
      alert(err.message);
    }
  }

  if (!user) return null;

  return (
    <>
      <Navbar />
      <div className="container" style={{ padding: "40px 24px 72px" }}>
        <h1 className="display" style={{ fontSize: 28, marginBottom: 4 }}>
          {user.organization}
        </h1>
        <p style={{ color: "var(--ink-soft)", fontSize: 14.5, marginBottom: 8 }}>
          {t("priorityTierLabel")}: <span className="mono">{user.priority_tier}</span> — {t("feedExplain")}
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: 14, margin: "24px 0 28px" }}>
          <div style={{ display: "flex", gap: 8 }}>
            <TabButton active={tab === "feed"} onClick={() => setTab("feed")}>
              {t("rankedFeed")} ({feed.length})
            </TabButton>
            <TabButton active={tab === "claims"} onClick={() => setTab("claims")}>
              {t("myClaims")} ({claims.length})
            </TabButton>
          </div>

          {tab === "feed" && (
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
              <label style={{ fontSize: 13, color: "var(--ink-soft)" }}>{t("unitsNeeded")}</label>
              <input
                type="number"
                min="1"
                value={neededQty}
                onChange={(e) => setNeededQty(e.target.value)}
                onBlur={() => load(user.id, neededQty)}
                style={{
                  width: 70,
                  padding: "7px 10px",
                  borderRadius: 8,
                  border: "1.5px solid var(--line)",
                  fontFamily: "var(--font-mono)",
                }}
              />
            </div>
          )}
        </div>

        {loading ? (
          <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>{t("loading")}</p>
        ) : tab === "feed" ? (
          feed.length === 0 ? (
            <EmptyState text={t("emptyFeed")} />
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 18 }}>
              {feed.map((l) => (
                <BlisterCard
                  key={l.id}
                  listing={l}
                  onClaim={handleClaim}
                  claiming={claimingId === l.id}
                  actionLabel={t("claim")}
                />
              ))}
            </div>
          )
        ) : claims.length === 0 ? (
          <EmptyState text={t("emptyClaims")} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {claims.map((c) => (
              <div
                key={c.id}
                className="card"
                style={{
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{c.medicine_name}</div>
                  <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>{c.pickup_address}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    className={`badge ${c.status === "picked_up" ? "badge-safe" : "badge-amber"}`}
                  >
                    {c.status === "picked_up" ? t("pickedUp") : t("awaitingPickup")}
                  </span>
                  {c.status !== "picked_up" && (
                    <button className="btn btn-primary" style={{ padding: "8px 16px" }} onClick={() => handlePickup(c.id)}>
                      {t("markPickedUp")}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function TabButton({ active, children, onClick }) {
  return (
    <button
      onClick={onClick}
      className={active ? "btn btn-primary" : "btn btn-outline"}
      style={{ padding: "9px 16px", fontSize: 13.5 }}
    >
      {children}
    </button>
  );
}

function EmptyState({ text }) {
  return (
    <div
      className="card"
      style={{
        padding: 32,
        textAlign: "center",
        color: "var(--ink-soft)",
        fontSize: 14,
        borderStyle: "dashed",
      }}
    >
      {text}
    </div>
  );
}
