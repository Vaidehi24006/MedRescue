"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import { api, setCurrentUser } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { t } = useLanguage();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await api.login({ email, password });
      setCurrentUser(user);
      router.push(user.role === "donor" ? "/donor" : "/recipient");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <div className="container auth-container">
        <h1 className="display auth-title">{t("loginTitle")}</h1>
        <p className="auth-sub">{t("loginSub")}</p>

        <form onSubmit={handleSubmit} className="card auth-card">
          <div className="field">
            <label>{t("email")}</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label>{t("password")}</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p style={{ color: "var(--danger)", fontSize: 13.5, marginBottom: 14 }}>{error}</p>
          )}

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? t("loggingIn") : t("loginBtn")}
          </button>
        </form>

        <p style={{ fontSize: 13.5, color: "var(--ink-soft)", marginTop: 18 }}>
          {t("newHere")}{" "}
          <Link href="/register" style={{ color: "var(--brand)", fontWeight: 600 }}>
            {t("createOne")}
          </Link>
        </p>
      </div>
    </>
  );
}
