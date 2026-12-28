const recent = new Map<string, number[]>();

// shortcut: counts per server instance, use a shared store if several instances run at once.
/** Allows 10 requests per visitor per minute, to protect the free AI quota. */
export function tooMany(request: Request) {
  const now = Date.now();
  for (const [ip, times] of recent) if (now - times.at(-1)! > 60_000) recent.delete(ip);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const times = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (times.length >= 10) return true;
  recent.set(ip, [...times, now]);
  return false;
}
