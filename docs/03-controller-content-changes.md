# Controller content changes

## Shared types

```ts
export type Locale = "en" | "ar" | "fr";
export type LocalizedText = Record<Locale, string>;

announcementBar?: { text: LocalizedText; href?: string; isActive: boolean };
trustBadgesEnabled: boolean;
trustBadges: { id: string; icon: string; title: LocalizedText; text: LocalizedText; isActive: boolean }[];
footer: { about?: LocalizedText; columns: { title: LocalizedText; links: { label: LocalizedText; href: string }[] }[] };
```

## Controller screens

- Announcement bar: on/off, link, and text in English, Arabic and French.
- Trust badge row: on/off.
- Per badge: on/off, icon, title and text in English, Arabic and French; support add, remove and reorder.
- Footer: localized footer text in English, Arabic and French.

Supported badge icon names are the names used by `components/home/icons.tsx`: `truck`, `credit-card`, `headphones`, `rotate-ccw`, `shield-check`, `gift`, `clock`, `star`, `package`, `heart`. Unknown names fall back to the generic badge icon in the storefront.

## Validation

Active announcement bars and active trust badges require non-empty text in all 3 languages. Footer and inactive content should also be validated according to the controller's save policy.

Existing database values that are plain strings must be migrated to `{ en, ar, fr }`. Preserve the existing text as `en` and provide Arabic and French translations before enabling the affected content.

After saving, the API must call storefront `POST /api/revalidate` with header `x-revalidate-secret` and body `{"tags":["site"]}`, otherwise storefront changes can take up to 5 minutes to appear.
