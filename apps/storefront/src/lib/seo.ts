import { siteUrl } from "./utils";

/** Safe JSON-LD serialization (prevents </script> breakouts). */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
export const absolute = (path: string) => new URL(path, siteUrl()).toString();
