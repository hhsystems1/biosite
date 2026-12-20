# biosite
minisite for people to put into their bios


One builder for HHS link-in-bio pages. React + Tailwind + motion, prerendered to `site/`.

    npm ci && npm run build

## How it works
- Each customer is one file in `src/people/` (shape in `src/types.ts`). Their page is `/<slug>/` in the look they picked.
- Each look is one file in `src/templates/`. Every template reads the same customer file, so `/<slug>/<look>/` shows the same person in another look.
- The landing page that sells these is `src/landing/Landing.tsx` at `/`. Its sign-up form is a Netlify form named `bio-signup`.
- Lite page: slow connections, data saver, low-memory phones and reduced motion get a still version (script in `index.html`, `useLite()` in `src/shared.tsx`). Add `?lite=1` to any page to see it.

## Add a customer
1. Copy `src/people/shayne.ts`, fill it in from their socials and Drive folder.
2. Add it to `PEOPLE` in `src/App.tsx`.
3. `npm run build`.

## Add a look
1. Add `src/templates/<Name>.tsx` that takes `{ p: BioPage }`.
2. Add it to `TEMPLATES` in `src/App.tsx` and to `LOOKS` in the landing page.
3. A look only goes in when it is a different layout and motion (not a color swap), works on a phone, and has a lite version.

## Looks
- **Orbit** (from Stephen's page): dark sky, the person in the middle, what they do circling them; a line of light down through each thing; one question that points to the right thing; contact card.
- **Guide** (from Shayne's page): under water, light beam and bubbles; the free guide is the first button; the page dives through the guide's chapters with a depth gauge; the products float on a shelf; contact card.
