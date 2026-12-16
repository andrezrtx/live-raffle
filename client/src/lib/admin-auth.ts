const KEY = "raffle-admin-password";

export function getAdminPassword(): string {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function setAdminPassword(password: string) {
  try {
    sessionStorage.setItem(KEY, password);
  } catch {}
}

export function clearAdminPassword() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}

export function adminHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return { ...extra, "x-admin-password": getAdminPassword() };
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (res.status === 503) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Servidor sin ADMIN_PASSWORD");
  }
  return res.ok;
}
