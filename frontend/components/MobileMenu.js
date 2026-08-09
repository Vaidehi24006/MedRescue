"use client";
import Link from "next/link";
import { useLanguage } from "../lib/LanguageContext";
import { currentUser, logout } from "../lib/api";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function MobileMenu({ open, onClose }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    setUser(currentUser());
  }, []);

  function handleLogout() {
    logout();
    onClose();
    router.push("/");
  }

  if (!open) return null;

  return (
    <div className="mobile-menu" role="dialog" aria-modal="true">
      <div className="mobile-menu-inner card">
        <nav style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Link href="/">{t("navGetStarted")}</Link>
          {user ? (
            <>
              <Link href={user.role === "donor" ? "/donor" : "/recipient"} onClick={onClose}>
                {user.role === "donor" ? t("navDonorDashboard") : t("navRecipientDashboard")}
              </Link>
              <span className="badge badge-neutral">{user.name}</span>
              <button className="btn btn-outline" onClick={handleLogout}>
                {t("navLogout")}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={onClose}>{t("navLogin")}</Link>
              <Link href="/register" onClick={onClose} className="btn btn-primary">
                {t("navGetStarted")}
              </Link>
            </>
          )}
        </nav>
      </div>
      <button className="mobile-menu-backdrop" onClick={onClose} aria-label="Close menu" />
    </div>
  );
}
