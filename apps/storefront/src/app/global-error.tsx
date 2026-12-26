"use client";
import { useEffect, useState } from "react";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import ar from "../../messages/ar.json";

const messages = { en, fr, ar };
type Locale = keyof typeof messages;

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  const [locale, setLocale] = useState<Locale>("en");
  useEffect(() => {
    const value = document.cookie.split("; ").find((cookie) => cookie.startsWith("locale="))?.split("=")[1];
    if (value === "ar" || value === "fr") setLocale(value);
  }, []);
  const t = messages[locale].pages;
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}><body style={{ fontFamily: "system-ui", display: "grid", placeItems: "center", minHeight: "100dvh", textAlign: "center" }}>
      <div><h1>{t.storeUnavailable}</h1><p>{t.tryAgainMoment}</p><button onClick={reset} style={{ padding: "10px 20px", borderRadius: 999 }}>{t.tryAgain}</button></div>
    </body></html>
  );
}
