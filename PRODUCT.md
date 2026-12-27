# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Four roles, all equally important. No role's needs automatically win over another's; when they conflict, ask the product owner.

- **HR:** runs contract-labour payroll and compliance: employee records, attendance, wages, bank payments, PF/ESIC, leave and bonus, arrears, full and final settlement.
- **Fleet Manager:** manages fleet work orders, reviews chalans, turns them into invoices, and tracks vehicles, fuel, consumables, tools and compliance documents.
- **Driver:** creates chalans on their own phone, on site, and takes the chalan photo there.
- **Admin:** manages users, departments, engineers, work orders and invoices.

HR, Fleet Manager and Admin regularly use both computers and phones. Their screens must work fully on both.

## Product Purpose

An internal operations system for contractors who supply labour and vehicles to larger companies. It takes daily records (attendance, chalans) through to the documents the contractor must produce: wage slips, bank statements, statutory registers and invoices.

Success means each role can finish its work correctly, on a computer or a phone, and the documents come out in the format their recipients expect.

## Positioning

One system covers both sides of a contractor's work: labour payroll with Indian statutory reporting, and fleet work from driver chalan to invoice.

## Operating Context

- The app is used by several contractors. The code supplies contractor details (name, address, vendor code, PAN, GSTIN, stamp) through environment settings.
- Each role sees only its own area. An account without a role sees an "Access pending" message.
- Payroll work follows the month: attendance, then wages, then payment and statutory reports.
- Fleet work runs from work order, to driver chalan, to invoice.
- Data also moves through Excel (bulk upload and export), PDF reports and printed invoices.

## Capabilities and Constraints

**Ask before changing anything.** The product owner decides which flow, UI or small UX improvements are made. Propose a change and wait for approval; never apply unrequested ones, even small ones.

Keep unchanged unless the owner explicitly asks:

- **Printed report layouts:** PDF and Excel formats, including Form XVI, Form 17, PF/ESIC reports, wage slips, and bonus and leave registers.
- **Invoice formats:** the generic, PHS and WMD invoices, and the summary sheet.
- **Existing terms:** Chalan, CLM, Arrear, Full & Final, PF ESIC, Work Order, Engineer, and other words staff already use.
- **Current workflow steps:** the order of screens and steps that staff have learned.

Technical facts:

- React, TypeScript, Tailwind CSS and shadcn/ui, with Firebase for sign-in, data and files.
- Role access is defined in `src/lib/rbac.ts` and enforced in `firestore.rules` and `storage.rules`. Keep them in step.
- Chalan photos must be JPG or PNG, up to 10 MB, taken with the camera or chosen from the gallery.
- PF report terms are explained in `src/components/pf-esic/PF_REPORT_TERMINOLOGY.md`.

Open:

- Some client details are written into the code instead of settings, including the leave muster party names in `src/lib/constants.ts` and an address in the PHS invoice. Whether they should vary by contractor is undecided.

## Brand Commitments

- The sidebar shows the contractor's own name. Never assume one fixed company name or brand.
- The browser title is "Employee Management System". No product logo has been established.

## Evidence on Hand

- `db-schema.md` documents the HR data model.
- No testimonials, usage figures or case studies exist in the repository. Do not invent any.
- Real employee and payroll data is sensitive. Use made-up data in mockups and screenshots.

## Product Principles

1. **Ask first.** Suggest improvements; the owner decides.
2. **All four roles matter equally.** Do not improve one role's work at another's expense.
3. **Phone and computer both count.** A task is not finished until it works on both.
4. **Keep what staff have learned.** Existing terms and steps are part of the product.
5. **Documents are fixed outputs.** Interface work must not alter reports or invoices.

## Accessibility & Inclusion

- The interface stays in English. Some users read limited English, so use short, plain labels, help text and error messages.
- Keep existing domain terms even when simplifying the text around them.
- No formal accessibility standard has been set.
