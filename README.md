# Md Monir Hosen — Portfolio

The site is built with Next.js App Router, TypeScript, Tailwind CSS, GSAP/ScrollTrigger, Lenis and Framer Motion.

## Editing map

- `data/site.ts`, `data/navigation.ts`, `data/loader.ts`: identity, menu and intro copy.
- `data/about.ts`: About copy, orbit skills and experience badge.
- `data/sections/*.ts`: each section's independently editable copy, labels and lists.
- `sections/*.tsx`: isolated Hero, About, service, Contact and Footer components.
- `components/services/`: shared service heading and contact action.
- `hooks/useServiceReveal.ts`: shared scroll reveal used by service components.
- `components/sections/PortraitStage.tsx`: layered portrait fallback, tilt, parallax and particle interactions.
- `config/theme.ts`: palette, font tokens and motion timings.
- `components/`: shared loader, navigation, cursor, scroll and reveal behaviors.
- `app/globals.css`: global styling, grain and shared interaction details.

The six service experiences are ordered in `app/page.tsx`: horizontal media gallery, commerce card stack, support accordion, development terminal, writing marquees and a magnetic bento layout. The media gallery uses horizontal swipe on narrow screens. Copy for each experience lives in the matching `data/sections/*.ts` file.

Three.js is not included because the current sections use CSS/GSAP transforms rather than a 3D scene.

## Crypto platform logos

The crypto signature library is editable in `data/crypto.ts`. Add official SVG files to `public/logos/crypto/<slug>.svg`, using the slugs already defined in that file, such as `binance.svg`, `uniswap.svg`, `metamask.svg` or `tradingview.svg`. Missing files automatically render a crisp initials badge. Keep logos as SVG for sharp scaling.

## Contact email delivery

The contact form posts to `/api/contact` and uses Resend.

Set these variables in Vercel or `.env.local`:

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL` — a verified sender/domain in Resend
- `CONTACT_TO_EMAIL` — recipient address; defaults to the email in `data/social.ts`
- `NEXT_PUBLIC_SITE_URL` — the production domain, including `https://`

Enquiries are sent to `CONTACT_TO_EMAIL` when set, otherwise to the address configured in `data/social.ts`.

With no API key, the form clearly reports that delivery is not configured. It does not simulate successful delivery.

## Decap CMS

Open `/admin/` to edit content. `ADMIN_PASSWORD` adds HTTP Basic protection; set it in Vercel.

For production CMS login, connect the repository to Netlify Identity + Git Gateway or configure a GitHub OAuth backend. The included `public/admin/config.yml` uses `git-gateway` and `editorial_workflow`. For local editing:

```bash
npx decap-server
npm run dev
```

Then open `http://localhost:3000/admin/`.

The CMS is organised into:

- Global: SEO, Hero, About, social links
- Services: all six categories
- Crypto: headline, experience and platform library
- Work: projects and testimonials

Media uploads go to `public/uploads`. Crypto logos should remain SVG and use the platform slug in `public/logos/crypto/`.

## Dark and light modes

The navbar and footer retain the same ink/lime/amber visual system in both modes. The toggle stores the preference in `localStorage`.

## SEO

The layout contains Bengali/English metadata, Open Graph/Twitter image fields and Person structured data. `app/sitemap.ts` generates `/sitemap.xml`, and `app/robots.ts` generates `/robots.txt`. Replace the placeholder `/public/og-image.svg` with a 1200×630 PNG or SVG before launch and update the domain in `.env.local`.

## Responsive and performance checks

- Mobile: `360×800`, `390×844`, `430×932`
- Tablet: `768×1024`, `834×1194`
- Desktop: `1440×900`, `1920×1080`

Test nav, menu, horizontal/swipe galleries, pinned sections, project fullscreen transitions and the admin route. Reduced-motion users receive static reveals and disabled ambient animations. Low-end/mobile devices should avoid 3D hover; the components already gate fine pointers and reduced motion.

## Deploy to Vercel

1. Push the repository to GitHub.
2. In Vercel, import the project and select Next.js.
3. Add `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` and `ADMIN_PASSWORD`.
4. Deploy, then add the custom domain `monirhosen.com` in Vercel.
5. Update DNS with Vercel's recommended A/CNAME records.
6. Enable HTTPS; Vercel issues the certificate automatically.
7. Add the CMS authentication provider and Git Gateway/GitHub OAuth before handing the `/admin/` route to an editor.

## Hero portrait

The Hero portrait and optional hand-layer paths are editable in `data/images.ts`. Hero copy, halo labels, responsive label positions and the experience counter are editable in `data/hero.ts`.
