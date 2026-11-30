# Notes for coding agents

This portfolio uses a Supabase CMS. Read `docs/cms/03-cms-architecture.md` before changing anything.

- Pages/components get content only from `getSiteContent()` (`lib/cms/get-content.ts`). Never import values from `content/*.ts` outside `lib/cms/files-source.ts`.
- Never add editable text or data directly inside components; extend the CMS (migration + `build_snapshot()` + `SiteContent` type) instead.
- Keep design, layout, animations and interactions unchanged unless asked.
- Never commit `.env.local` or print Supabase keys. The app uses only the publishable key; the secret key and DB URL are for local scripts.
- Before finishing: `npm run build`, then `npm run test:smoke` (and `npm run test:security` if you touched the database).
