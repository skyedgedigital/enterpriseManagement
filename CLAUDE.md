# Project rules

## Scope: UI/UX only

We only make UI/UX changes in this project. Never change anything that connects to the backend, or any shared logic, without the owner's explicit permission.

**Allowed** (when the owner has asked for the change):

- `src/components/` and `src/pages/`: layout, styling, labels, filters, sorting, and loading, empty and error states
- `src/index.css`

**Do not create, edit, move or delete without permission:**

- `src/services/`: Firebase calls and APIs
- `src/lib/`: calculations, validators, search, Excel, PDF and report logic
- `src/hooks/`
- `src/store/`: Redux slices and thunks
- `src/types/`
- `src/config/`
- `firestore.rules`, `storage.rules`, `migrate.js`, `scripts/`
- `.env`, `package.json`, `package-lock.json`, `vite.config.ts`, `vercel.json` and `tsconfig*.json`

Importing and using existing code from these folders is fine. Changing it is not.

**Inside components and pages too:**

- Do not change how data is fetched, saved, validated, calculated or deleted.
- Do not add new Firebase reads or writes, or dispatch thunks a page does not already use.
- Filter and sort only the data the page has already loaded.

If a UI task needs a change outside this scope, stop. Explain what is needed and why, name the files, and wait for permission.

## Plan first, always

Before editing any file:

1. Call `EnterPlanMode`.
2. Tell the owner what will happen: which screens and files change, how each will look afterwards, and what stays the same.
3. Edit only after the owner approves the plan.

This applies to small changes too. If the work needs to go beyond the approved plan, stop and plan again.

## Ask first

- Make only the UI/UX changes the owner asked for. Suggest other improvements; do not apply them.
- Keep existing terms (Chalan, CLM, Arrear, Full & Final) and the order of workflow steps.
- Do not change printed output: `src/components/pdf/` and the invoice layouts in `src/components/fleet-manager/invoices/`.

## Before UI work

- Always use the `/impeccable` skill (or a `design` skill, such as `design:design-critique`) to check UI/UX: once while planning, and again on the rendered result.
- Check the rendered result with Playwright at phone (375px) and computer (1440px) sizes, and look at the screenshots. Use made-up data and never connect the checks to the real Firebase project. Do not install Playwright in this project; use the copy already on the computer.
- Read `PRODUCT.md` (users and constraints) and `DESIGN.md` (colours, type, components).
- Reuse `src/components/ui/` and `src/components/shared/` before building something new.
- Screens must work on both phones and computers. Use short, plain English labels.

## Before finishing

- Run `npx tsc -b` and report any errors.
- Run `git status` and confirm that no file outside the allowed scope changed.
- Commit or push only when the owner asks.
