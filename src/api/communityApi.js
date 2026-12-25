// Client for the Community API: leader change requests and the content the
// website shows. Live: set VITE_COMMUNITY_API_URL (e.g. https://api.example.com/api).
// When it is not set the panel runs in demo mode on sample requests kept in this
// browser (see mockCommunityApi.js), so the review workflow works on its own.
import { mockCommunityApi } from "./mockCommunityApi";

const BASE = (import.meta.env.VITE_COMMUNITY_API_URL || "").replace(/\/$/, "");

/** True when no Community API is configured and sample data is used instead. */
export const COMMUNITY_API_DEMO = !BASE;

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

const liveApi = {
  listRequests: (query = {}) => {
    const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v)).toString();
    return call(`/requests${qs ? `?${qs}` : ""}`);
  },
  review: (id, { decision, note, reviewer }) => call(`/requests/${id}/review`, { method: "POST", body: { decision, note, reviewer } }),
  published: () => call("/published"),
};

export const communityApi = COMMUNITY_API_DEMO ? mockCommunityApi : liveApi;
