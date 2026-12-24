# Card studio handoff

Reviewed Git revision `165d6346d3cfe75c752691eee579abfbb36552e6`. Production status requires separate verification.

New cards use the unlimited free tier with three fixed covers and no plan-count or signature-count limit. Apply anti-spam request limits separately. Existing cards retain their legacy settings and cover IDs. Use only Riviera, Meadow and Orbit for new online cards. Keep the twelve-design gallery on the homepage, with the shared online and book editor. Serve /keepsake/ as /#book, keep /keepsake/private/ isolated. Use preview.mjs on the original preview. Verify qa-home15.cjs too. Published messages load locally through Manage. Keep sign-in and checkout on hold. Downloads are free during testing. $1.99 is an optional survey price. Use NEXT_PUBLIC_BUILD_ENV=production and NEXT_PUBLIC_SITE_URL=https://groupcardmaker.online for production builds. Index only home and pricing. Rebuild studio13/build.py and verify qa-layout14.cjs, qa-flow14.mjs and qa-new-free.mjs before release.

## Files changed since the pilot began

- `app/[...path]/page.tsx`
- `backend/accounts.mjs`
- `backend/cards.mjs`
- `components/PageRenderer.tsx`
- `components/custom-design/Album.tsx`
- `components/custom-design/Cover13.tsx`
- `components/custom-design/cover13.css`
- `components/custom-design/paper.css`
- `components/custom-design/resume.css`
- `components/custom-design/studio.css`
- `components/native/CreateCardTool.tsx`
- `components/native/Farewell.tsx`
- `components/native/ManageCardTool.tsx`
- `components/native/PricingPage.tsx`
- `components/native/PrivateLink.tsx`
- `components/native/ReadCardTool.tsx`
- `components/native/farewell.css`
- `components/native/homeStudio.css`
- `components/native/plans13.css`
- `content/home.json`
- `content/pricing.json`
- `content/privacy.json`
- `content/refunds.json`
- `content/terms.json`
- `front.mjs`
- `front.toml`
- `lib/site-config.json`
- `lib/ui-strings.ts`
- `preview.mjs`
- `public/ac/book-pdf.js`
- `public/ac/look-0.webp`
- `public/ac/look-1.webp`
- `public/ac/look-10.webp`
- `public/ac/look-11.webp`
- `public/ac/look-2.webp`
- `public/ac/look-3.webp`
- `public/ac/look-4.webp`
- `public/ac/look-5.webp`
- `public/ac/look-6.webp`
- `public/ac/look-7.webp`
- `public/ac/look-8.webp`
- `public/ac/look-9.webp`
- `public/ac/studio-0.webp`
- `public/ac/studio-1.webp`
- `public/ac/studio-10.webp`
- `public/ac/studio-11.webp`
- `public/ac/studio-2.webp`
- `public/ac/studio-3.webp`
- `public/ac/studio-4.webp`
- `public/ac/studio-5.webp`
- `public/ac/studio-6.webp`
- `public/ac/studio-7.webp`
- `public/ac/studio-8.webp`
- `public/ac/studio-9.webp`
- `qa-flow14.mjs`
- `qa-home15.cjs`
- `qa-layout14.cjs`
- `qa-new-free.mjs`
- `studio13/build.py`
- `studio13/demo.mjs`
- `studio13/home.css`
- `studio13/home.js`
- `studio13/jackets.js`
- `studio13/site/index.html`
- `studio13/site/jspdf-license.txt`
- `studio13/site/pdf.js`
- `studio13/site/studio.css`
- `studio13/site/studio.js`
- `studio13/workspace.css`
- `worker.mjs`
