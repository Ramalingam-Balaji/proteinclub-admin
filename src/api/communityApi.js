// Client for the Community API: leader change requests and the content the
// website shows. Demo: the leader dashboard (proteinclub-leader, npm run dev)
// serves it at http://localhost:3200/api. Live: set VITE_COMMUNITY_API_URL.
const BASE = (import.meta.env.VITE_COMMUNITY_API_URL || "http://localhost:3200/api").replace(/\/$/, "");

async function call(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    const err = new Error("Can't reach the Community API.");
    err.offline = true;
    throw err;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const COMMUNITY_API_URL = BASE;

export const communityApi = {
  listRequests: (query = {}) => {
    const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v)).toString();
    return call(`/requests${qs ? `?${qs}` : ""}`);
  },
  review: (id, { decision, note, reviewer }) => call(`/requests/${id}/review`, { method: "POST", body: { decision, note, reviewer } }),
  published: () => call("/published"),
};
