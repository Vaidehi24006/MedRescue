"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { currentUser, logout } from "../lib/api";
import { useRouter } from "next/navigation";
import LanguageSwitcher from "./LanguageSwitcher";
import MobileMenu from "./MobileMenu";
import { useLanguage } from "../lib/LanguageContext";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    setUser(currentUser());
  }, []);

  function handleLogout() {
    logout();
    router.push("/");
  }

  return (
    <header style={{ borderBottom: "1px solid var(--line)", background: "var(--paper-raised)" }}>
      <div
        className="container"
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 68 }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            aria-hidden
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: "var(--brand)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            +
          </span>
          <span className="display" style={{ fontSize: 20, fontWeight: 600 }}>
            MedRescue
          </span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <LanguageSwitcher />
          <button
            className="mobile-hamburger"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            style={{ display: "none" }}
          >
            ☰
          </button>
          {user ? (
            <>
              <Link
                href={user.role === "donor" ? "/donor" : "/recipient"}
                style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-soft)" }}
              >
                {user.role === "donor" ? t("navDonorDashboard") : t("navRecipientDashboard")}
              </Link>
              <span className="badge badge-neutral">{user.name}</span>
              <button className="btn btn-outline" onClick={handleLogout} style={{ padding: "8px 16px" }}>
                {t("navLogout")}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" style={{ fontSize: 14, fontWeight: 600 }}>
                {t("navLogin")}
              </Link>
              <Link href="/register" className="btn btn-primary" style={{ padding: "9px 18px" }}>
                {t("navGetStarted")}
              </Link>
            </>
          )}
        </div>
      </div>
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
