---
name: Employee Management System
description: A calm, orderly register for contractor payroll and fleet work.
colors:
  background: "oklch(0.985 0.002 260)"
  foreground: "oklch(0.21 0.01 260)"
  card: "oklch(1 0 0)"
  primary: "oklch(0.52 0.14 252)"
  primary-foreground: "oklch(0.99 0 0)"
  chalan-blue: "#4A90E2"
  excel: "#107C41"
  excel-hover: "#0e6b38"
  destructive: "oklch(0.577 0.245 27.325)"
  secondary: "oklch(0.965 0.003 260)"
  secondary-foreground: "oklch(0.35 0.01 260)"
  muted: "oklch(0.965 0.003 260)"
  muted-foreground: "oklch(0.52 0.01 260)"
  accent: "oklch(0.955 0.004 260)"
  accent-foreground: "oklch(0.28 0.01 260)"
  border: "oklch(0.915 0.004 260)"
  ring: "oklch(0.65 0.01 260)"
  table-head: "oklch(0.975 0.003 260)"
  sidebar: "oklch(0.99 0.001 260)"
  sidebar-foreground: "oklch(0.38 0.01 260)"
  sidebar-active: "oklch(0.945 0.004 260)"
typography:
  headline:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.333
    letterSpacing: "-0.025em"
  title:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.556
  card-title:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1
  body:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.429
  label:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1
  caption:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.333
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "36px"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "36px"
  button-outline-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
  button-ghost-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
  button-destructive:
    backgroundColor: "{colors.destructive}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "36px"
  button-excel:
    backgroundColor: "{colors.excel}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "36px"
  button-excel-hover:
    backgroundColor: "{colors.excel-hover}"
  input:
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "4px 12px"
    height: "36px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "24px"
  badge:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  nav-item-active:
    backgroundColor: "{colors.sidebar-active}"
    rounded: "{rounded.md}"
    height: "32px"
  chalan-header:
    backgroundColor: "{colors.chalan-blue}"
    textColor: "#ffffff"
    padding: "8px"
---

# Design System: Employee Management System

## Overview

**Creative North Star: "The Site Office Register"**

The interface works like a well-kept register in a contractor's site office: calm, plain and orderly. Records come first. Pale, cool-grey surfaces hold white cards and ruled tables, and dark text carries the information. Decoration stays out of the way.

Colour is spent sparingly, so it means something when it appears. Dark blue marks the main action, lighter blue marks chalan work, and green marks Excel export. Everything else stays neutral.

The system is built on shadcn/ui (New York style), Tailwind CSS v4 and Lucide icons. Only the light theme is in use. Dark values exist in `src/index.css`, but nothing in the app turns them on.

**Key Characteristics:**
- White cards and ruled tables on a pale, cool-grey page
- One dark blue for main actions
- Lighter blue reserved for chalan screens
- Compact 14px text and 36px controls
- Thin borders with very soft shadows
- The same page header, table, form and dialog patterns for every role

## Colors

Cool, near-neutral greys with a small number of working colours.

### Primary
- **Ledger Blue** (`primary`, about #1b6ab6): main buttons, links, switched-on controls and default badges. White text on it reads at 5.4:1.

### Secondary
- **Chalan Blue** (`chalan-blue`): the official colour for chalan screens. It is used for the chalan card header, Edit and Save buttons, the edit panel outline and totals. White on it measures 3.29:1, below the 4.5:1 minimum for normal text.

### Tertiary
- **Excel Green** (`excel`): Excel export buttons.
- **Alert Red** (`destructive`): delete actions, overdue badges and form errors.

### Neutral
- **Page Grey** (`background`): the page behind cards.
- **Paper White** (`card`): cards and popovers.
- **Register Ink** (`foreground`): main text.
- **Pencil Grey** (`muted-foreground`): descriptions, placeholders and secondary text. It reads at about 5:1 on page and muted surfaces.
- **Quiet Fill** (`secondary`, `muted`, `accent`): secondary buttons, hover states, tab tracks and empty-state circles.
- **Ruled Line** (`border`): borders, dividers and input outlines.
- **Column Head** (`table-head`): table header rows.

### Status tints
Status badges and messages use a pale fill with darker text from the same Tailwind colour family: green for returned or complete, blue for active, amber for notices. Dashboard icon tiles use the same pairing in blue, green, purple, orange, indigo and teal.

### Open decisions
- **CLM buttons:** the month and wages actions use green (`green-600`), and the Form XVI actions use dark grey (`zinc-700`). Whether these colours carry meaning for staff is undecided. Leave them as they are, and ask before using either colour on a new button.

### Named Rules
**The One Main Action Rule.** Ledger Blue marks the main action. Other actions on the same screen use outline, secondary or ghost buttons.

**The Chalan Blue Rule.** Chalan Blue belongs to chalan work only. It never replaces Ledger Blue elsewhere.

**The Green Means Excel Rule.** The `excel` button is only for Excel export.

## Typography

**Body Font:** the device's own interface font (`ui-sans-serif, system-ui, sans-serif`)

No custom font is loaded. One family does every job; size and weight create the hierarchy.

### Hierarchy
- **Headline** (700, 24px, tight tracking): the page title. One per page.
- **Title** (600, 18px): dialog titles, section headings and empty states.
- **Card title** (600, 16px): card headings.
- **Body** (400, 14px): table cells, descriptions and most text.
- **Label** (500, 14px): form labels and buttons.
- **Caption** (500, 12px): badges and small supporting text. Sidebar group labels are also uppercase with 0.05em tracking.

Inputs use 16px text below 768px and 14px above it. Chalan amounts use aligned figures (`tabular-nums`).

### Named Rules
**The 16px Phone Input Rule.** Text inputs stay at 16px on phones, so iPhones don't zoom in when a field is tapped.

## Layout

- **Frame:** a left sidebar (256px, or 48px when collapsed) beside a 56px header and the page content. Below 768px the sidebar becomes a slide-in panel (288px).
- **Page padding:** 16px on phones, 24px from 768px.
- **Page order:** page header (title, short description, action on the right), then any summary, then the table or form. Search and filters sit on one line directly above the table. The header stacks on phones.
- **Rhythm:** 8px between a label and its field, 16px between related items, 24px between form groups, and 32px between dashboard sections.
- **Grids:** forms commonly use one column on phones and two from 640px. Dashboard tiles start at two columns and become three from 1024px.
- **Tables:** scroll sideways inside their own border on small screens. The Actions column stays fixed on the right.

## Elevation & Depth

Mostly flat. Borders and small changes in grey separate surfaces; shadows only support them.

### Shadow Vocabulary
- **Control** (`0 1px 2px 0 rgb(0 0 0 / 0.05)`): inputs, selects and outline buttons.
- **Card** (`0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`): cards at rest.
- **Raised** (`0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`): menus, chalan cards and clickable dashboard tiles on hover.
- **Dialog** (`0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`): dialogs, over a 50% black backdrop.
- **Header** (`0 1px 2px oklch(0 0 0 / 0.04)`): the top bar.

### Named Rules
**The Border First Rule.** Separate content with a border or a grey fill before adding a shadow.

## Shapes

Corners are gently rounded and grow with the size of the object: 6px for menu items, 8px for buttons, inputs, tables and menus, 10px for dialogs and tab tracks, and 14px for cards. Badges, avatars and the empty-state icon circle are fully round. Borders are 1px in Ruled Line.

## Components

### Buttons
Compact and plain, with the action stated in words.
- **Shape:** gently curved (8px), 36px high. Small is 32px and large is 40px.
- **Primary:** Ledger Blue with near-white text; hover drops to 90% opacity.
- **Outline:** page-colour fill, border and Control shadow; hover uses Quiet Fill. This is the most common variant.
- **Secondary / Ghost:** Quiet Fill, or no fill until hover. Ghost is common for row icons.
- **Destructive:** Alert Red with white text, for confirmed deletes.
- **Excel:** Excel Green with white text.
- **Row icon buttons:** 32px square.
- **States:** a 3px grey focus ring, 50% opacity when disabled, and a spinning loader icon while saving.

### Badges
- **Style:** fully round, 12px medium text, 2px by 8px padding.
- **Variants:** Ledger Blue for a positive or current state (Verified, Paid), Quiet Fill for a neutral state or active filter, outline for a plain label, and Alert Red for overdue.

### Cards
- **Style:** white, 14px corners, 1px border and Card shadow.
- **Padding:** 24px, with 24px between header, content and footer.

### Inputs and forms
- **Style:** 36px high, 8px corners, 1px border and Control shadow. The label sits above the field.
- **Required fields:** an asterisk after the label on the driver chalan form.
- **Focus:** grey border with a 3px grey ring.
- **Error:** red border and ring when marked invalid, with a 14px Alert Red message below the field.

### Navigation
- **Sidebar:** near-white with a right border. Items are 32px high with a 16px icon and 14px text. The active item has a grey fill and semibold dark text, not blue.
- **Groups:** small uppercase labels. Master Data opens and closes.
- **Contents:** each role sees only its own links.

### Data table
The main working component, shared across list pages.
- **Style:** 8px bordered frame, Column Head header row, ruled rows and a light grey hover.
- **Toolbar:** search first (288px), then filters or sorting on the same line, 8px apart, 16px above the table. Each filter carries its own label ("Status: All"); a filter in use has dark medium text. Record counts show in the open list. Filters wrap when space runs out; on phones, search is full width with filters two to a row below it.
- **Behaviour:** ten rows per page by default, and a "Showing 1-10 of 42" count with Previous and Next.
- **No matches:** "No results found." centred in the table.

### Dialogs
- **Style:** 10px corners, 24px padding, at most 512px wide on larger screens. Buttons stack on phones, with the main action first.
- **Delete:** always confirmed, with Cancel and a red Delete button.

### Loading, empty and feedback states
- **Loading:** pulsing grey placeholders shaped like the coming table, cards or form.
- **Empty:** an inbox icon in a grey circle, a title, one sentence and an optional action.
- **Notices:** a pale amber strip with an information icon.
- **Results:** coloured toast messages at the top right, with a close button.

### Chalan card (signature)
- **Header:** a full-width Chalan Blue strip with the chalan number in white.
- **Body:** labelled details with status badges beside them on wide screens, an edit panel that opens in place, a line-item table and the total in Chalan Blue.
- **Formats:** dates as `05 Dec 2026` and amounts in rupees with Indian digit grouping (₹1,25,000).

## Do's and Don'ts

### Do:
- **Do** use the colour tokens in `src/index.css` instead of new hex values.
- **Do** reuse `PageHeader`, `DataTable`, `LoadingState`, `EmptyState` and `DeleteDialog` before building something new.
- **Do** keep one Ledger Blue main action per screen area.
- **Do** put short, plain text beside any status colour.
- **Do** keep text inputs at 16px on phones.
- **Do** let wide tables scroll inside their own frame, with actions fixed on the right.

### Don't:
- **Don't** use Chalan Blue outside chalan work.
- **Don't** use Excel Green for anything except Excel export.
- **Don't** add new uses of the CLM green or dark grey buttons until their meaning is decided.
- **Don't** set small white text on Chalan Blue in new designs; it does not meet 4.5:1 contrast.
- **Don't** design for dark mode as though it were available.
- **Don't** apply these screen styles to printed reports or invoices; those have their own fixed formats.
