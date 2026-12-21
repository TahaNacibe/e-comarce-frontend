import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";

export default getRequestConfig(async () => {
  const localeCookie = (await cookies()).get("locale")?.value;
  const locale = localeCookie === "ar" || localeCookie === "fr" ? localeCookie : "en";
  return { locale, messages: (await import(`../../messages/${locale}.json`)).default };
});
