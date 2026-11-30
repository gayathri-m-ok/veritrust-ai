// Sends session JSON to an optional Google Apps Script endpoint. Always safe to call.
export async function sendSession(session: unknown): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SHEET_URL;
  if (!url) return false;
  try {
    await fetch(url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(session) });
    return true;
  } catch {
    return false;
  }
}
