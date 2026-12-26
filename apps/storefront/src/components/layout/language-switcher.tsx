"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

const languages = [
  { value: "en", label: "English" },
  { value: "ar", label: "العربية" },
  { value: "fr", label: "Français" },
] as const;

export function LanguageSwitcher({ locale }: { locale: "en" | "ar" | "fr" }) {
  const t = useTranslations("nav");
  const router = useRouter();
  const changeLocale = (value: "en" | "ar" | "fr") => {
    document.cookie = `locale=${value}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };
  return (
    <select
      aria-label={t("language")}
      value={locale}
      onChange={(event) => changeLocale(event.target.value as "en" | "ar" | "fr")}
      className="h-9 rounded-lg border bg-background px-2 text-sm"
    >
      {languages.map((language) => <option key={language.value} value={language.value}>{language.label}</option>)}
    </select>
  );
}
