"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import BlisterCard from "../../components/BlisterCard";
import { api, currentUser } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";

const emptyForm = {
  medicine_name: "",
  quantity: "",
  unit: "strips",
  expiry_date: "",
  condition_notes: "",
  pickup_address: "",
};

export default function DonorDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [listings, setListings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [posting, setPosting] = useState(false);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    const u = currentUser();
    if (!u || u.role !== "donor") {
      router.push("/login");
      return;
    }
    setUser(u);
    loadListings(u.id);
  }, []);

  function loadListings(donorId) {
    setLoading(true);
    api
      .myListings(donorId)
      .then(setListings)
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setPosting(true);
    try {
      await api.createListing({
        donor_id: user.id,
        medicine_name: form.medicine_name,
        quantity: Number(form.quantity),
        unit: form.unit,
        expiry_date: form.expiry_date,
        condition_notes: form.condition_notes || null,
        pickup_address: form.pickup_address,
        latitude: user.latitude,
        longitude: user.longitude,
      });
      setForm(emptyForm);
      loadListings(user.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setPosting(false);
    }
  }

  if (!user) return null;

  const available = listings.filter((l) => l.status === "available");
  const claimed = listings.filter((l) => l.status !== "available");

  return (
    <>
      <Navbar />
      <div className="container" style={{ padding: "40px 24px 72px" }}>
        <h1 className="display" style={{ fontSize: 28, marginBottom: 4 }}>
          {user.organization}
        </h1>
        <p style={{ color: "var(--ink-soft)", fontSize: 14.5, marginBottom: 36 }}>
          {t("donorSub")}
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 32 }}>
          <form onSubmit={handleSubmit} className="card" style={{ padding: 22, height: "fit-content" }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>{t("postMedicine")}</h2>

            <div className="field">
              <label>{t("medicineName")}</label>
              <input
                required
                placeholder={t("medicineNamePh")}
                value={form.medicine_name}
                onChange={(e) => update("medicine_name", e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <div className="field" style={{ flex: 1 }}>
                <label>{t("quantity")}</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(e) => update("quantity", e.target.value)}
                />
              </div>
              <div className="field" style={{ flex: 1 }}>
                <label>{t("unit")}</label>
                <select value={form.unit} onChange={(e) => update("unit", e.target.value)}>
                  <option value="strips">{t("unitStrips")}</option>
                  <option value="bottles">{t("unitBottles")}</option>
                  <option value="boxes">{t("unitBoxes")}</option>
                  <option value="vials">{t("unitVials")}</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label>{t("expiryDate")}</label>
              <input
                required
                type="date"
                value={form.expiry_date}
                onChange={(e) => update("expiry_date", e.target.value)}
              />
            </div>

            <div className="field">
              <label>{t("pickupAddress")}</label>
              <input
                required
                placeholder={t("pickupAddressPh")}
                value={form.pickup_address}
                onChange={(e) => update("pickup_address", e.target.value)}
              />
            </div>

            <div className="field">
              <label>{t("conditionNotes")}</label>
              <textarea
                rows={2}
                placeholder={t("conditionNotesPh")}
                value={form.condition_notes}
                onChange={(e) => update("condition_notes", e.target.value)}
              />
            </div>

            {error && <p style={{ color: "var(--danger)", fontSize: 13.5, marginBottom: 12 }}>{error}</p>}

            <button className="btn btn-primary btn-block" disabled={posting}>
              {posting ? t("posting") : t("postListing")}
            </button>
          </form>

          <div>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>
              {t("available")} ({available.length})
            </h2>
            {loading ? (
              <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>{t("loading")}</p>
            ) : available.length === 0 ? (
              <EmptyState text={t("emptyDonor")} />
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 18 }}>
                {available.map((l) => (
                  <BlisterCard key={l.id} listing={l} />
                ))}
              </div>
            )}

            {claimed.length > 0 && (
              <>
                <h2 style={{ fontSize: 16, fontWeight: 600, margin: "32px 0 14px" }}>
                  {t("claimedPickedUp")} ({claimed.length})
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 18 }}>
                  {claimed.map((l) => (
                    <BlisterCard key={l.id} listing={l} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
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
