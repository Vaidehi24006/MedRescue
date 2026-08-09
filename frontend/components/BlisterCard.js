import { useLanguage } from "../lib/LanguageContext";
import styles from "./BlisterCard.module.css";

function urgencyClass(days) {
  if (days <= 5) return styles.foilDanger;
  if (days <= 15) return styles.foilAmber;
  return styles.foilSafe;
}

function urgencyLabel(days, t) {
  if (days <= 5) return t("rescueUrgently");
  if (days <= 15) return t("expiringSoon");
  return t("freshWindow");
}

export default function BlisterCard({ listing, onClaim, claiming, actionLabel = "Claim" }) {
  const { t } = useLanguage();

  return (
    <div className={styles.blister}>
      <div className={`${styles.foil} ${urgencyClass(listing.days_to_expiry)}`}>
        <span className={styles.foilLabel}>{urgencyLabel(listing.days_to_expiry, t)}</span>
        <span className={styles.foilDays}>{t("daysLeft", { count: listing.days_to_expiry })}</span>
      </div>

      <div className={styles.body}>
        <h3 className={`display ${styles.name}`}>{listing.medicine_name}</h3>

        <div className={styles.metaRow}>
          <span>{listing.quantity} {listing.unit}</span>
          <span className={styles.dot} />
          <span>{t("exp")} {listing.expiry_date}</span>
          {listing.donor_name && (
            <>
              <span className={styles.dot} />
              <span>{listing.donor_name}</span>
            </>
          )}
        </div>

        <p className={styles.address}>{listing.pickup_address}</p>

        {listing.condition_notes && (
          <p className={styles.address} style={{ fontStyle: "italic" }}>
            "{listing.condition_notes}"
          </p>
        )}

        <div className={styles.footer}>
          {listing.match_score != null ? (
            <span className={styles.score}>{t("match")} {listing.match_score}</span>
          ) : (
            <span />
          )}
          {onClaim && (
            <button
              className={styles.claimBtn}
              onClick={() => onClaim(listing)}
              disabled={claiming}
            >
              {claiming ? t("claiming") : `${actionLabel} →`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
