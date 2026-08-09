"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import { api, setCurrentUser } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";

export default function Register() {
  const router = useRouter();
  const [role, setRole] = useState("donor");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    organization: "",
    priority_tier: "ngo",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { t } = useLanguage();

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role,
        organization: form.organization,
        priority_tier: role === "recipient" ? form.priority_tier : null,
        latitude: 18.5204 + (Math.random() - 0.5) * 0.08,
        longitude: 73.8567 + (Math.random() - 0.5) * 0.08,
      };
      const user = await api.register(payload);
      setCurrentUser(user);
      router.push(role === "donor" ? "/donor" : "/recipient");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <div className="container" style={{ maxWidth: 480, padding: "56px 24px" }}>
        <h1 className="display" style={{ fontSize: 30, marginBottom: 6 }}>
          {t("registerTitle")}
        </h1>
        <p style={{ color: "var(--ink-soft)", marginBottom: 28, fontSize: 14.5 }}>
          {t("registerSub")}
        </p>

        <div style={{ display: "flex", gap: 10, marginBottom: 28 }}>
          <button
            type="button"
            onClick={() => setRole("donor")}
            className={role === "donor" ? "btn btn-primary" : "btn btn-outline"}
            style={{ flex: 1 }}
          >
            {t("imDonor")}
          </button>
          <button
            type="button"
            onClick={() => setRole("recipient")}
            className={role === "recipient" ? "btn btn-primary" : "btn btn-outline"}
            style={{ flex: 1 }}
          >
            {t("imRecipient")}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="card" style={{ padding: 24 }}>
          <div className="field">
            <label>{t("fullName")}</label>
            <input required value={form.name} onChange={(e) => update("name", e.target.value)} />
          </div>
          <div className="field">
            <label>{role === "donor" ? t("pharmacyName") : t("orgName")}</label>
            <input
              required
              value={form.organization}
              onChange={(e) => update("organization", e.target.value)}
            />
          </div>
          {role === "recipient" && (
            <div className="field">
              <label>{t("priorityTier")}</label>
              <select value={form.priority_tier} onChange={(e) => update("priority_tier", e.target.value)}>
                <option value="free_clinic">{t("tierFreeClinic")}</option>
                <option value="old_age_home">{t("tierOldAgeHome")}</option>
                <option value="ngo">{t("tierNgo")}</option>
                <option value="general">{t("tierGeneral")}</option>
              </select>
            </div>
          )}
          <div className="field">
            <label>{t("email")}</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </div>
          <div className="field">
            <label>{t("password")}</label>
            <input
              required
              type="password"
              minLength={4}
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
            />
          </div>

          {error && (
            <p style={{ color: "var(--danger)", fontSize: 13.5, marginBottom: 14 }}>{error}</p>
          )}

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? t("creatingAccount") : t("createAccount")}
          </button>
        </form>

        <p style={{ fontSize: 13.5, color: "var(--ink-soft)", marginTop: 18 }}>
          {t("alreadyHaveAccount")}{" "}
          <Link href="/login" style={{ color: "var(--brand)", fontWeight: 600 }}>
            {t("loginLink")}
          </Link>
        </p>
      </div>
    </>
  );
}
