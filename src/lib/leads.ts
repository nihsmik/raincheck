/**
 * Lead capture → Google Sheets via Google Apps Script web app.
 * The web app only appends rows (see apps-script/Code.gs), so the URL is safe
 * to ship in the bundle. Set it to '' to run in demo mode (console only).
 */
export const SHEETS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwItnF29STd85_92S0Y9V189bSu_kZKtuHoV0a5ahMA1XUJ8W0HgtbIF11PdwT_xApUsw/exec'

export type Lead = {
  email: string
  source: string // which CTA opened the modal
  path: string
  context?: string // e.g. "New York · 2026-11-14 · $100"
  referrer?: string
  utm?: string
}

const KEY = 'rc_lead'

export function getStoredLead(): { email: string; at: string } | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as { email: string; at: string }) : null
  } catch {
    return null
  }
}

export function storeLead(email: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ email, at: new Date().toISOString() }))
  } catch {
    /* ignore */
  }
}

export async function submitLead(lead: Lead): Promise<void> {
  const payload = {
    ...lead,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    language: navigator.language,
    screen: `${window.screen.width}x${window.screen.height}`,
  }

  if (!SHEETS_ENDPOINT) {
    // Demo mode: no endpoint configured. Simulate network latency.
    await new Promise((r) => setTimeout(r, 700))
    console.info('[raincheck] lead captured (demo mode, not sent):', payload)
    return
  }

  // Apps Script web apps don't return CORS headers → use no-cors with a
  // form-encoded body. The request succeeds opaquely; the sheet gets the row.
  const body = new URLSearchParams()
  Object.entries(payload).forEach(([k, v]) => body.append(k, String(v ?? '')))
  await fetch(SHEETS_ENDPOINT, { method: 'POST', mode: 'no-cors', body })
}
