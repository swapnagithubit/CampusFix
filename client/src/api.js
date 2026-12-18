const BASE = import.meta.env.VITE_API_URL || "/api";
export async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
export const CATEGORIES = ["Classroom", "Electricity", "Water Supply", "Cleanliness", "Wi-Fi", "Other"];
export const STATUSES = ["Pending", "In Progress", "Resolved", "Rejected"];
