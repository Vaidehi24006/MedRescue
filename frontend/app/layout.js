import "./globals.css";
import { LanguageProvider } from "../lib/LanguageContext";

export const metadata = {
  title: "MedRescue — Rescue medicine before it expires",
  description:
    "A hyper-local network connecting surplus, soon-to-expire medicine with NGOs and clinics that need it — matched by urgency, distance and priority.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
