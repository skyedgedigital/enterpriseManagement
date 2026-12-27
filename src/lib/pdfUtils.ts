import { pdf } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import { toast } from "sonner";
import { MONTHS } from "./constants";
import { formatMoney2 } from "./moneyRounding";
import type { AttendanceStatus } from "@/types";

/** Type that @react-pdf/renderer pdf() expects (Document element). */
type PDFDocumentElement = Parameters<typeof pdf>[0];

/** Message shown in the new tab while the PDF is being built. */
function showPreparingMessage(tab: Window): void {
  tab.document.write(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Preparing PDF…</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-content: center;
        padding: 24px;
        box-sizing: border-box;
        text-align: center;
        font: 16px/1.5 system-ui, sans-serif;
        background: oklch(0.985 0.002 260);
        color: oklch(0.21 0.01 260);
      }
      p { margin: 0; }
      p + p { margin-top: 4px; font-size: 14px; color: oklch(0.45 0.01 260); }
    </style>
  </head>
  <body>
    <div role="status">
      <p>Preparing your PDF…</p>
      <p>Large lists can take a few seconds. Keep this tab open.</p>
    </div>
  </body>
</html>`);
  tab.document.close();
}

/**
 * Render any @react-pdf/renderer <Document> to a blob and open it
 * in a new browser tab. The browser's built-in PDF viewer provides
 * print and download controls.
 *
 * The tab is opened before rendering starts: browsers only allow new tabs for
 * a few seconds after a click, and a large report can take longer than that.
 * If the tab is still blocked, a toast offers the finished PDF instead.
 */
export async function openPDFInNewTab(document: ReactElement): Promise<void> {
  const tab = window.open("", "_blank");
  if (tab) {
    showPreparingMessage(tab);
    // Rendering blocks the page, so let the message appear first.
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  let url: string;
  try {
    const blob = await pdf(document as PDFDocumentElement).toBlob();
    url = URL.createObjectURL(blob);
  } catch (error) {
    tab?.close();
    throw error;
  }

  if (tab && !tab.closed) {
    tab.location.replace(url);
    return;
  }

  // Wait for the caller's own success toast, which would otherwise cover this one.
  setTimeout(() => {
    toast.warning("Your PDF is ready, but its tab didn't open.", {
      description: "Allow pop-ups for this site to open PDFs automatically.",
      duration: Infinity,
      action: { label: "Open PDF", onClick: () => window.open(url, "_blank") },
    });
  }, 0);
}

/** Format a number to 2 decimal places (e.g. 1866.97). Uses shared half-up rounding. */
export function formatINR(amount: number | undefined | null): string {
  return formatMoney2(Number(amount ?? 0));
}

/** Returns "FEBRUARY  2025" style string. */
export function formatMonthYear(month: number, year: number): string {
  const m = MONTHS.find((entry) => entry.value === month);
  return `${(m?.label ?? "").toUpperCase()}  ${year}`;
}

const STATUS_CODE_MAP: Record<AttendanceStatus, string> = {
  Present: "P",
  Absent: "A",
  "Half Day": "HD",
  NH: "NH",
  "Not Paid": "O",
  "Earned Leave": "EL",
  "Casual Leave": "CL",
  "Festival Leave": "FL",
};

/** Map a full AttendanceStatus to its short PDF code (P, A, HD, O, NH, EL, CL, FL). */
export function attendanceStatusToCode(status: AttendanceStatus): string {
  return STATUS_CODE_MAP[status] ?? "";
}

const REMARK_KEYS = ["P", "A", "O", "EL", "CL", "FL", "HD", "NH"] as const;

/** Build a summary string like "P: 8, A: 16, O: 4, EL: 0, CL: 0, FL: 0, HD: 0, NH: 0". */
export function buildAttendanceRemarks(dayCodes: string[]): string {
  const counts: Record<string, number> = {};
  for (const k of REMARK_KEYS) counts[k] = 0;
  for (const code of dayCodes) {
    if (code && code in counts) counts[code]++;
  }
  return REMARK_KEYS.map((k) => `${k}: ${counts[k]}`).join(", ");
}

/** Number of calendar days in a given month (1-indexed month). */
export function daysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}
