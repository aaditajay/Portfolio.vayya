# Aadit Ajay — Portfolio

Next.js 16 (App Router), hand-written CSS, no UI kit. Deploys to Vercel as-is.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Where things live

| What | File |
| --- | --- |
| Name, email, socials, resume link | `content/site.ts` |
| Experience Dossier (organisations + roles) | `content/experience.ts` |
| Projects | `content/projects.ts` |
| Events & initiatives | `content/events.ts` |
| Testimonials | `content/testimonials.ts` |
| All styling / design tokens | `styles/globals.css` |
| Images | `public/images/`, `public/icons/` |

## Placeholders

Unknown facts are `null` in the content files and render as a dashed red
**TO CONFIRM** tag. Missing photos/screenshots render as a labelled
"Photograph to come" panel. Nothing is invented — fill the value and the tag
disappears.

- **Resume:** drop `resume.pdf` in `public/` and set `resumeUrl: "/resume.pdf"`.
  The hero button switches from "Dossier↓" to "Resume↓" automatically.
- **Project screenshots / event photos:** every image is **16:9** (e.g. 1600×900).
  Until real ones exist, everything uses `public/images/placeholder.jpg` (the
  `PLACEHOLDER` constant in `content/site.ts`). Add a real file under
  `public/images/` and point that item's `image` at it.
- **Links:** set `github` / `live` on a project; empty links are hidden.
- **Testimonials:** add real entries to `testimonials`; the placeholder slots disappear.

## Figma

`figma-export/` holds every page (desktop 1440px + mobile 390px) as one
self-contained HTML file — fonts and images inlined — for importing into Figma
with the html.to.design plugin. Regenerate after content changes.
