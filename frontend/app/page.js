"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import styles from "./page.module.css";
import { api } from "../lib/api";
import { useLanguage } from "../lib/LanguageContext";

export default function Home() {
  const [stats, setStats] = useState(null);
  const { t } = useLanguage();

  useEffect(() => {
    api.stats().then(setStats).catch(() => {});
  }, []);

  return (
    <>
      <Navbar />

      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroGrid}>
            <div>
              <span className={styles.eyebrow}>{t("heroEyebrow")}</span>
              <h1 className={`display ${styles.headline}`}>
                {t("heroHeadline1")}
                <em>{t("heroHeadlineEm")}</em>
                {t("heroHeadline2")}
              </h1>
              <p className={styles.sub}>{t("heroSub")}</p>
              <div className={styles.ctaRow}>
                <Link href="/register" className="btn btn-primary">
                  {t("heroCtaDonor")}
                </Link>
                <Link href="/register" className="btn btn-outline">
                  {t("heroCtaRecipient")}
                </Link>
              </div>
            </div>

            <div>
              <div className={styles.strip}>
                <div className={styles.stripRow}>
                  <span className={`${styles.pill} ${styles.pillRescued}`}>✓</span>
                  <span className={`${styles.pill} ${styles.pillRescued}`}>✓</span>
                  <span className={`${styles.pill} ${styles.pillPending}`}>12d</span>
                  <span className={`${styles.pill} ${styles.pillRescued}`}>✓</span>
                </div>
                <div className={styles.stripRow}>
                  <span className={`${styles.pill} ${styles.pillUrgent}`}>3d</span>
                  <span className={`${styles.pill} ${styles.pillRescued}`}>✓</span>
                  <span className={`${styles.pill} ${styles.pillEmpty}`}>—</span>
                  <span className={`${styles.pill} ${styles.pillPending}`}>9d</span>
                </div>
                <div className={styles.stripRow}>
                  <span className={`${styles.pill} ${styles.pillEmpty}`}>—</span>
                  <span className={`${styles.pill} ${styles.pillRescued}`}>✓</span>
                  <span className={`${styles.pill} ${styles.pillRescued}`}>✓</span>
                  <span className={`${styles.pill} ${styles.pillUrgent}`}>2d</span>
                </div>
                <p className={styles.stripCaption}>{t("stripCaption")}</p>
              </div>
            </div>
          </div>

          {stats && (
            <div className={styles.statBar}>
              <div className={styles.statCell}>
                <div className={styles.statNumber}>{stats.total_units_rescued}</div>
                <div className={styles.statLabel}>{t("statUnitsRescued")}</div>
              </div>
              <div className={styles.statCell}>
                <div className={styles.statNumber}>{stats.total_listings}</div>
                <div className={styles.statLabel}>{t("statMedicinesListed")}</div>
              </div>
              <div className={styles.statCell}>
                <div className={styles.statNumber}>{stats.active_donors}</div>
                <div className={styles.statLabel}>{t("statDonorPartners")}</div>
              </div>
              <div className={styles.statCell}>
                <div className={styles.statNumber}>{stats.active_recipients}</div>
                <div className={styles.statLabel}>{t("statNgosClinics")}</div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className={styles.howSection}>
        <div className="container">
          <h2 className={`display ${styles.sectionTitle}`}>{t("howItWorksTitle")}</h2>
          <div className={styles.stepsGrid}>
            <div className={`card ${styles.step}`}>
              <div className={styles.stepEyebrow}>{t("step1Eyebrow")}</div>
              <h3 className={styles.stepTitle}>{t("step1Title")}</h3>
              <p className={styles.stepBody}>{t("step1Body")}</p>
            </div>
            <div className={`card ${styles.step}`}>
              <div className={styles.stepEyebrow}>{t("step2Eyebrow")}</div>
              <h3 className={styles.stepTitle}>{t("step2Title")}</h3>
              <p className={styles.stepBody}>{t("step2Body")}</p>
            </div>
            <div className={`card ${styles.step}`}>
              <div className={styles.stepEyebrow}>{t("step3Eyebrow")}</div>
              <h3 className={styles.stepTitle}>{t("step3Title")}</h3>
              <p className={styles.stepBody}>{t("step3Body")}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
