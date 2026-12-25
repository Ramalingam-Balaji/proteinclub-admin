// Demo stand-in for the Community API. Used whenever VITE_COMMUNITY_API_URL is not set,
// so the Leader Requests workflow can be shown without the leader dashboard running.
// Requests live in localStorage: decisions survive a reload; "Reset sample data" in
// Settings → General (or clearing site data) brings the original set back.

const STORAGE_KEY = "pc_admin_leader_requests_v1";
const MIN = 60e3;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

const LEADERS = {
  c1: { id: "u2", name: "Rohit Sharma", community: "Build Muscle Community" },
  c2: { id: "u4", name: "Anjali Rao", community: "Weight Management" },
  c3: { id: "u3", name: "Meera Iyer", community: "Women's Health" },
  c4: { id: "u6", name: "Priya Nair", community: "Family Nutrition" },
};

function seed() {
  const now = Date.now();
  const at = (ms) => new Date(now - ms).toISOString();
  const req = ({ id, c, type, action, summary, note, payload, before = null, status = "pending", sentAgo, history = [], adminNote = "", reviewedAgo = null }) => {
    const leader = LEADERS[c];
    const created = at(sentAgo);
    const fullHistory = [{ status: "pending", by: leader.name, at: created, note: "" }, ...history.map((h) => ({ ...h, at: at(h.ago), ago: undefined }))];
    return {
      id, type, action, status, summary, note, payload, before, adminNote,
      communityId: c, communityName: leader.community,
      leader: { id: leader.id, name: leader.name },
      createdAt: created,
      updatedAt: fullHistory[fullHistory.length - 1].at,
      reviewedAt: reviewedAgo != null ? at(reviewedAgo) : null,
      history: fullHistory,
    };
  };

  return [
    // Waiting for review
    req({
      id: "lr1", c: "c1", type: "challenge", action: "create", sentAgo: 3 * DAY + 2 * HOUR,
      summary: "New challenge: 14-Day Squat & Protein Streak",
      note: "New Year kick-off for the community.",
      payload: { title: "14-Day Squat & Protein Streak", subtitle: "50 bodyweight squats and 1.6 g/kg protein every day for 14 days.", durationDays: 14, startDate: "2027-01-05", goal: "Build Muscle", rewardCoins: 150, dailyTasks: ["50 squats (any sets)", "Log protein in the app", "Post one meal photo"] },
    }),
    req({
      id: "lr2", c: "c2", type: "profile", action: "update", sentAgo: 26 * HOUR,
      summary: "Update community description and welcome message",
      note: "Members kept asking whether this group is only for weight loss.",
      before: { description: "Lose fat, stay fit and keep a healthy weight.", welcomeMessage: "Welcome! Share your goal in the comments." },
      payload: { description: "Lose fat, gain strength or maintain: protein-first habits for a healthy weight.", welcomeMessage: "Welcome! Tell us your goal (lose, gain or maintain) and your daily protein target." },
    }),
    req({
      id: "lr3", c: "c3", type: "event", action: "create", sentAgo: 9 * HOUR,
      summary: "New webinar: Protein during pregnancy, Q&A",
      note: "Dr. Meera Rao has agreed to host.",
      payload: { title: "Protein during pregnancy: live Q&A", type: "Webinar", mode: "Online", date: "2027-01-10", startTime: "18:30", endTime: "19:30", hostName: "Dr. Meera Rao", capacity: 300, link: "https://meet.eatprotein.in/pregnancy-qa" },
    }),
    req({
      id: "lr4", c: "c1", type: "rules", action: "update", sentAgo: 5 * HOUR,
      summary: "Add a rule about supplement promotions",
      note: "We had three spam posts selling fat burners this week.",
      before: { rules: ["Be kind and respectful", "No medical claims", "Share your sources"] },
      payload: { rules: ["Be kind and respectful", "No medical claims", "Share your sources", "No selling or promoting supplements"] },
    }),
    req({
      id: "lr5", c: "c4", type: "member", action: "remove", sentAgo: 2 * HOUR,
      summary: "Remove member: Fake Promo Account",
      note: "Keeps posting WhatsApp sales links even after a warning.",
      payload: { memberName: "Fake Promo Account", reason: "Repeated spam and sales links after one warning." },
    }),
    req({
      id: "lr6", c: "c3", type: "post", action: "create", sentAgo: 40 * MIN,
      summary: "Pinned post: Iron + protein meal ideas",
      note: "",
      payload: { text: "Five easy iron-and-protein meals for this week: palak paneer, rajma rice, egg bhurji with methi, sprouts chaat and ragi dosa with peanut chutney.", tags: ["iron", "recipes"], isPinned: true },
    }),
    // Sent back to the leader
    req({
      id: "lr7", c: "c2", type: "challenge", action: "update", sentAgo: 4 * DAY, status: "changes_requested",
      summary: "Edit challenge: 30-Day Fat Loss Sprint",
      note: "Make it shorter so more people finish.",
      adminNote: "Please keep the daily calorie target out of the tasks; we can't give calorie advice without a dietitian.",
      before: { durationDays: 30, dailyTasks: ["Walk 8,000 steps", "Log every meal"] },
      payload: { durationDays: 21, dailyTasks: ["Walk 8,000 steps", "Log every meal", "Stay under 1,400 kcal"] },
      history: [{ status: "changes_requested", by: "Manoj Kumar", ago: 3 * DAY, note: "Please keep the daily calorie target out of the tasks; we can't give calorie advice without a dietitian." }],
    }),
    // Approved
    req({
      id: "lr8", c: "c4", type: "event", action: "create", sentAgo: 6 * DAY, status: "approved", reviewedAgo: 5 * DAY,
      summary: "New event: Kids' lunchbox cook-along",
      note: "",
      payload: { title: "Kids' lunchbox cook-along", type: "Workshop", mode: "Online", date: "2027-01-03", startTime: "11:00", hostName: "Priya Nair", capacity: 120 },
      history: [{ status: "approved", by: "Manoj Kumar", ago: 5 * DAY, note: "" }],
    }),
    req({
      id: "lr9", c: "c1", type: "profile", action: "update", sentAgo: 12 * DAY, status: "approved", reviewedAgo: 11 * DAY,
      summary: "Update short name",
      note: "",
      before: { shortTitle: "Muscle" },
      payload: { shortTitle: "Build Muscle" },
      history: [{ status: "approved", by: "Manoj Kumar", ago: 11 * DAY, note: "" }],
    }),
    // Rejected
    req({
      id: "lr10", c: "c2", type: "post", action: "create", sentAgo: 8 * DAY, status: "rejected", reviewedAgo: 7 * DAY,
      summary: "Post: Keto shake discount code",
      note: "A member shared this deal.",
      adminNote: "Discount codes from other brands aren't allowed in the club.",
      payload: { text: "Use code KETO20 for 20% off keto shakes this week!", tags: ["deals"] },
      history: [{ status: "rejected", by: "Manoj Kumar", ago: 7 * DAY, note: "Discount codes from other brands aren't allowed in the club." }],
    }),
    // Withdrawn by the leader
    req({
      id: "lr11", c: "c3", type: "challenge", action: "delete", sentAgo: 9 * DAY, status: "withdrawn",
      summary: "Remove challenge: Postpartum Protein Week",
      note: "",
      before: { title: "Postpartum Protein Week" },
      payload: {},
      history: [{ status: "withdrawn", by: "Meera Iyer", ago: 8 * DAY, note: "We'll run it again in February instead." }],
    }),
  ];
}

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through to a fresh copy */
  }
  const fresh = seed();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
};
const save = (list) => localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
const delay = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 250));

export function resetMockRequests() {
  localStorage.removeItem(STORAGE_KEY);
}

export const mockCommunityApi = {
  listRequests: (query = {}) => delay(load().filter((r) => !query.status || r.status === query.status)),

  review: (id, { decision, note = "", reviewer = "Admin" }) => {
    const list = load();
    const r = list.find((x) => x.id === id);
    if (!r) return Promise.reject(new Error("Request not found."));
    if (r.status !== "pending") return Promise.reject(new Error("This request was already reviewed."));
    const status = { approve: "approved", changes: "changes_requested", reject: "rejected" }[decision];
    if (!status) return Promise.reject(new Error("Unknown decision."));
    const now = new Date().toISOString();
    Object.assign(r, { status, adminNote: note, updatedAt: now, reviewedAt: now });
    r.history.push({ status, by: reviewer, at: now, note });
    save(list);
    return delay(r);
  },

  published: () => delay(load().filter((r) => r.status === "approved")),
};
