import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ClipboardCheck, Clock, MessageSquareWarning, RefreshCw, UsersRound, WifiOff, X } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { communityApi, COMMUNITY_API_URL } from "../api/communityApi";
import { Button, Card, DataTable, Field, Modal, PageHeader, SearchInput, Select, StatCard, Tabs } from "../components/ui";
import { ACTION_LABEL, CHANGED_EVENT, ChangeDiff, REQUEST_STATUS, RequestStatusBadge, RequestTimeline, TYPE_LABEL } from "../components/leaderRequests";
import { useTab } from "../utils/hooks";
import { fmtDate, timeAgo } from "../utils/format";

// Link to the community on the public website; hidden when no website URL is configured.
const WEBSITE_URL = (import.meta.env.VITE_WEBSITE_URL || "").replace(/\/$/, "");

function ReviewModal({ request, onClose, onDone }) {
  const { session, toast, log } = useAdmin();
  const [mode, setMode] = useState(null); // "changes" | "reject"
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const waiting = request.status === "pending";

  const decide = async (decision) => {
    if (decision !== "approve" && note.trim().length < 5) return toast("Write a short note for the leader.", "error");
    setBusy(true);
    try {
      await communityApi.review(request.id, { decision, note: note.trim(), reviewer: session?.name });
      const msg = { approve: "Approved. It's now live on the website.", changes: "Sent back to the leader with your note.", reject: "Request rejected." }[decision];
      toast(msg, decision === "approve" ? "success" : "info");
      log("community", `Leader request ${decision === "approve" ? "approved" : decision === "reject" ? "rejected" : "sent back"}`, `${request.communityName} · ${request.summary}`);
      window.dispatchEvent(new Event(CHANGED_EVENT));
      onDone();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} size="lg" title={request.summary} sub={`${request.communityName} · ${TYPE_LABEL[request.type]} · ${ACTION_LABEL[request.action]}`}
      footer={waiting ? (
        mode ? (
          <>
            <Button tone="outline" onClick={() => { setMode(null); setNote(""); }}>Back</Button>
            {mode === "changes"
              ? <Button icon={MessageSquareWarning} onClick={() => decide("changes")} disabled={busy}>Send back to leader</Button>
              : <Button tone="danger" icon={X} onClick={() => decide("reject")} disabled={busy}>Reject request</Button>}
          </>
        ) : (
          <>
            <Button tone="danger-outline" icon={X} onClick={() => setMode("reject")}>Reject</Button>
            <Button tone="outline" icon={MessageSquareWarning} onClick={() => setMode("changes")}>Ask for changes</Button>
            <Button tone="success" icon={Check} onClick={() => decide("approve")} disabled={busy}>Approve &amp; publish</Button>
          </>
        )
      ) : <Button tone="outline" onClick={onClose}>Close</Button>}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <RequestStatusBadge status={request.status} />
          <span className="text-theme-ink-muted">From <b className="text-theme-ink">{request.leader.name}</b> · sent {fmtDate(request.createdAt, true)}</span>
          {WEBSITE_URL && <a href={`${WEBSITE_URL}/protein-club/community/${request.communityId}`} target="_blank" rel="noreferrer" className="ml-auto text-sm font-bold text-theme-primary">Open community page ↗</a>}
        </div>
        {request.note && <p className="rounded-xl bg-theme-surface px-3 py-2 text-sm"><b>Leader's note:</b> {request.note}</p>}
        {request.adminNote && <p className="rounded-xl bg-violet-50 px-3 py-2 text-sm text-violet-900"><b>Note to leader:</b> “{request.adminNote}”</p>}
        <ChangeDiff request={request} />
        {mode && (
          <Field label={mode === "changes" ? "What should the leader change?" : "Why is this rejected?"} hint="The leader sees this note.">
            <textarea rows={3} className="input" autoFocus maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        )}
        {waiting && !mode && <p className="text-xs text-theme-ink-muted">Approving publishes this change to the website straight away.</p>}
        <div>
          <h4 className="mb-2 text-sm font-extrabold">History</h4>
          <RequestTimeline request={request} />
        </div>
      </div>
    </Modal>
  );
}

export default function LeaderRequests() {
  const [tab, setTab] = useTab("pending");
  const [requests, setRequests] = useState([]);
  const [state, setState] = useState({ loading: true, error: "" });
  const [community, setCommunity] = useState("all");
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      setRequests(await communityApi.listRequests());
      setState({ loading: false, error: "" });
    } catch (e) {
      setState({ loading: false, error: e.message });
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [load]);

  const communities = useMemo(() => [...new Map(requests.map((r) => [r.communityId, r.communityName])).entries()], [requests]);
  const count = (s) => requests.filter((r) => r.status === s).length;
  const weekAgo = Date.now() - 7 * 864e5;
  const rows = useMemo(
    () =>
      requests
        .filter((r) => (tab === "all" || r.status === tab) && (community === "all" || r.communityId === community) && (type === "all" || r.type === type))
        .filter((r) => `${r.summary} ${r.leader.name} ${r.communityName}`.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => (tab === "pending" ? a.createdAt.localeCompare(b.createdAt) : b.updatedAt.localeCompare(a.updatedAt))),
    [requests, tab, community, type, q]
  );
  const opened = requests.find((r) => r.id === openId);

  const columns = [
    { key: "summary", label: "Change", render: (r) => <span><b className="block">{r.summary}</b><span className="text-xs text-theme-ink-muted">{TYPE_LABEL[r.type]} · {ACTION_LABEL[r.action]}</span></span> },
    { key: "communityName", label: "Community", sortable: true, render: (r) => <span className="text-sm">{r.communityName}</span> },
    { key: "leader", label: "Leader", render: (r) => r.leader.name },
    { key: "createdAt", label: "Sent", sortable: true, render: (r) => <span title={fmtDate(r.createdAt, true)}>{timeAgo(r.createdAt)}</span> },
    { key: "status", label: "Status", render: (r) => <RequestStatusBadge status={r.status} /> },
    { key: "a", label: "", className: "text-right", render: (r) => <Button size="sm" tone={r.status === "pending" ? "primary" : "outline"} onClick={(e) => { e.stopPropagation(); setOpenId(r.id); }}>{r.status === "pending" ? "Review" : "View"}</Button> },
  ];

  return (
    <>
      <PageHeader
        title="Leader"
        highlight="Requests"
        sub="Community leaders' changes to details, rules, posts, challenges, events and members. Nothing goes live until you approve it."
        actions={<Button tone="outline" icon={RefreshCw} onClick={load} disabled={state.loading}>Refresh</Button>}
      />
      {state.error && (
        <Card className="mb-4 flex flex-wrap items-start gap-3 border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <WifiOff size={20} className="mt-0.5" />
          <span className="flex-1">
            <b>{state.error}</b> It's expected at <code className="rounded bg-white px-1">{COMMUNITY_API_URL}</code>. In the demo, start the leader dashboard
            (<code className="rounded bg-white px-1">npm run dev</code> in <b>proteinclub-leader</b>); it serves this API.
          </span>
        </Card>
      )}
      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard icon={Clock} value={count("pending")} label="Waiting for review" tone="orange" onClick={() => setTab("pending")} />
        <StatCard icon={MessageSquareWarning} value={count("changes_requested")} label="Sent back to leaders" tone="purple" onClick={() => setTab("changes_requested")} />
        <StatCard icon={Check} value={requests.filter((r) => r.status === "approved" && new Date(r.reviewedAt).getTime() > weekAgo).length} label="Approved this week" tone="green" />
        <StatCard icon={UsersRound} value={new Set(requests.filter((r) => r.status === "pending").map((r) => r.communityId)).size} label="Communities waiting" tone="blue" />
      </div>
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[...Object.keys(REQUEST_STATUS).map((s) => [s, REQUEST_STATUS[s].label, count(s)]), ["all", "All", requests.length]]} />
      <Card>
        <div className="flex flex-wrap gap-3 p-4">
          <SearchInput value={q} onChange={setQ} placeholder="Search change, leader or community" className="w-full sm:w-auto sm:min-w-[240px] sm:flex-1" />
          <Select value={community} onChange={setCommunity} options={[["all", "All communities"], ...communities]} className="w-full sm:w-60" />
          <Select value={type} onChange={setType} options={[["all", "All kinds"], ...Object.entries(TYPE_LABEL)]} className="w-full sm:w-48" />
        </div>
        <DataTable columns={columns} rows={rows} empty={state.loading ? "Loading…" : "No requests here."} onRowClick={(r) => setOpenId(r.id)} />
      </Card>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-theme-ink-muted"><ClipboardCheck size={14} /> Oldest first in “Waiting for review”, so nothing waits too long.</p>
      {opened && <ReviewModal request={opened} onClose={() => setOpenId(null)} onDone={async () => { await load(); }} />}
    </>
  );
}
