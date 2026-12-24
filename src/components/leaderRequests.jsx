import { useEffect, useState } from "react";
import { communityApi } from "../api/communityApi";
import { Badge, cx } from "./ui";
import { fmtDate } from "../utils/format";

// Shared bits for leader change requests (see pages/LeaderRequests.jsx).

export const TYPE_LABEL = { profile: "Community details", rules: "Rules", post: "Post", challenge: "Challenge", event: "Event", member: "Member" };
export const ACTION_LABEL = { create: "New", update: "Edit", delete: "Remove", remove: "Remove member", role: "Change role" };

export const REQUEST_STATUS = {
  pending: { label: "Waiting for review", tone: "orange" },
  changes_requested: { label: "Changes asked", tone: "purple" },
  approved: { label: "Approved · live", tone: "green" },
  rejected: { label: "Rejected", tone: "red" },
  withdrawn: { label: "Withdrawn", tone: "gray" },
};

export const RequestStatusBadge = ({ status }) => {
  const meta = REQUEST_STATUS[status] || REQUEST_STATUS.pending;
  return <Badge tone={meta.tone} dot>{meta.label}</Badge>;
};

export const CHANGED_EVENT = "leader-requests-changed";

/** Number of leader requests waiting for review; refreshes every 30 s. */
export function usePendingLeaderRequests() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () =>
      communityApi
        .listRequests({ status: "pending" })
        .then((list) => alive && setCount(list.length))
        .catch(() => alive && setCount(0));
    load();
    const t = setInterval(load, 30000);
    window.addEventListener(CHANGED_EVENT, load);
    return () => {
      alive = false;
      clearInterval(t);
      window.removeEventListener(CHANGED_EVENT, load);
    };
  }, []);
  return count;
}

const FIELD_LABEL = {
  title: "Title", shortTitle: "Short name", category: "Category", goal: "Goal", description: "Short description", about: "About",
  benefits: "What members get", welcomeMessage: "Welcome message", rules: "Rules", text: "Post text", tags: "Tags", imageUrl: "Image link",
  isPinned: "Pinned", subtitle: "Summary", durationDays: "Days", startDate: "Start date", rewardCoins: "Coins on completion",
  rewardPoints: "Points", dailyTasks: "Daily tasks", type: "Type", mode: "Mode", date: "Date", startTime: "Starts", endTime: "Ends",
  location: "Venue", link: "Joining link", hostName: "Host", capacity: "Seats", memberName: "Member", role: "New role", reason: "Reason",
};

const show = (v) => {
  if (v == null || v === "") return <span className="text-theme-ink-muted">—</span>;
  if (Array.isArray(v)) return v.length ? <ul className="list-disc space-y-0.5 pl-4">{v.map((x, i) => <li key={i}>{String(x)}</li>)}</ul> : <span className="text-theme-ink-muted">None</span>;
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "string" && /^https?:\/\//.test(v)) return <a href={v} target="_blank" rel="noreferrer" className="break-all text-theme-primary underline">{v}</a>;
  return String(v);
};

/** Website now vs proposed, field by field. */
export function ChangeDiff({ request }) {
  const after = request.payload || {};
  const before = request.before || {};
  if (request.action === "delete") {
    return <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">Remove “{before.title || request.summary}” from the website.</p>;
  }
  const keys = Object.keys(after);
  return (
    <>
      {/* Phones: one stacked card per field */}
      <div className="divide-y divide-theme-border rounded-xl border border-theme-border sm:hidden">
        {keys.map((k) => {
          const changed = request.before && JSON.stringify(before[k]) !== JSON.stringify(after[k]);
          return (
            <div key={k} className={cx("px-3 py-2.5 text-sm", changed && "bg-theme-sparkle-soft/50")}>
              <div className="text-[11px] font-bold uppercase tracking-wide text-theme-ink-muted">{FIELD_LABEL[k] || k}</div>
              {request.before && changed && <div className="mt-1 break-words text-theme-ink-muted line-through decoration-theme-ink-muted/50">{show(before[k])}</div>}
              <div className={cx("mt-0.5 break-words", changed && "font-semibold")}>{show(after[k])}</div>
            </div>
          );
        })}
      </div>
    <div className="hidden overflow-x-auto rounded-xl border border-theme-border sm:block">
      <table className="w-full text-sm">
        <thead className="bg-theme-surface-alt/60">
          <tr>
            <th className="th w-28 sm:w-36">Field</th>
            {request.before && <th className="th">Now on the website</th>}
            <th className="th">{request.before ? "Proposed" : "Details"}</th>
          </tr>
        </thead>
        <tbody>
          {keys.map((k) => {
            const changed = JSON.stringify(before[k]) !== JSON.stringify(after[k]);
            return (
              <tr key={k} className="border-t border-theme-border align-top">
                <td className="td font-semibold text-theme-ink-muted">{FIELD_LABEL[k] || k}</td>
                {request.before && <td className="td">{show(before[k])}</td>}
                <td className={cx("td", request.before && changed && "bg-theme-sparkle-soft/60 font-semibold")}>{show(after[k])}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    </>
  );
}

export function RequestTimeline({ request }) {
  return (
    <ol className="space-y-2 text-sm">
      {request.history.map((h, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-theme-primary" />
          <span>
            <b>{REQUEST_STATUS[h.status]?.label || h.status}</b> · {h.by} · <span className="text-theme-ink-muted">{fmtDate(h.at, true)}</span>
            {h.note && <span className="block text-theme-ink-muted">“{h.note}”</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
