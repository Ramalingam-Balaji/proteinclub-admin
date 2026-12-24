import { useMemo, useState } from "react";
import { CalendarDays, Check, Copy, Film, ListChecks, Pencil, Play, Plus, Rocket, Square, Trash2, Trophy, X, Image as ImageIcon, Video } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { makeDays } from "../data/seed";
import { Badge, Button, Card, ConfirmDialog, DataTable, Field, Modal, PageHeader, ProgressBar, RowMenu, Select, StatusBadge, Tabs, UserCell, cx } from "../components/ui";
import { fmtDate, fmtNum, slugify, timeAgo, toLocalInput } from "../utils/format";
import { useForm, useTab } from "../utils/hooks";

export function ChallengeForm({ open, onClose, initial }) {
  const { create, update, log, toast } = useAdmin();
  const editing = Boolean(initial?.id);
  const [form, set] = useForm({
    title: initial?.title || "",
    type: initial?.type || "member",
    length: initial?.days?.length || 21,
    coinsPerDay: initial?.coinsPerDay ?? 100,
    startDate: toLocalInput(initial?.startDate || new Date(Date.now() + 7 * 864e5).toISOString()),
    status: initial?.status || "draft",
  });
  const save = () => {
    if (!form.title.trim()) return toast("Enter a challenge title", "error");
    const length = Number(form.length);
    const days = editing
      ? length <= initial.days.length ? initial.days.slice(0, length) : [...initial.days, ...makeDays().slice(initial.days.length, length)]
      : makeDays().slice(0, length);
    const payload = { title: form.title.trim(), slug: slugify(form.title), type: form.type, coinsPerDay: Number(form.coinsPerDay), startDate: new Date(form.startDate).toISOString(), status: form.status, days };
    if (editing) {
      update("challenges", initial.id, payload);
      toast("Challenge updated");
    } else {
      create("challenges", { ...payload, participants: 0, completed: 0 }, "ch");
      if (form.status === "live") log("challenge", "New challenge launched", `“${payload.title}”`);
      toast(form.status === "live" ? "Challenge launched" : "Challenge saved as draft");
    }
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={editing ? "Edit challenge" : "Launch challenge"} sub="Day content (videos, activities, assignments) is edited after saving." footer={<><Button tone="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>{editing ? "Save changes" : form.status === "live" ? "Launch now" : "Save draft"}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" className="sm:col-span-2"><input className="input" value={form.title} onChange={set("title")} maxLength={80} placeholder="e.g. 21-Day Muscle Build" /></Field>
        <Field label="Who plays"><Select value={form.type} onChange={set("type")} options={[["member", "Members (individual)"], ["family", "Families (needs a kit)"]]} /></Field>
        <Field label="Length"><Select value={String(form.length)} onChange={set("length")} options={[["7", "7 days"], ["14", "14 days"], ["21", "21 days"]]} /></Field>
        <Field label="Coins per completed day" hint="Family games pay by milestone instead (Settings → Coin rules)."><input type="number" min="0" className="input" value={form.coinsPerDay} onChange={set("coinsPerDay")} /></Field>
        <Field label="Start date"><input type="datetime-local" className="input" value={form.startDate} onChange={set("startDate")} /></Field>
        <Field label="Status" className="sm:col-span-2"><Select value={form.status} onChange={set("status")} options={[["draft", "Draft: not visible in the app"], ["live", "Live: members can join"], ["ended", "Ended"]]} /></Field>
      </div>
    </Modal>
  );
}

function DayEditor({ challenge, onClose }) {
  const { update, toast } = useAdmin();
  const [days, setDays] = useState(() => structuredClone(challenge.days));
  const [sel, setSel] = useState(0);
  const day = days[sel];
  const patch = (p) => setDays((ds) => ds.map((d, i) => (i === sel ? { ...d, ...p } : d)));
  const save = () => { update("challenges", challenge.id, { days }); toast("Day content saved"); onClose(); };
  return (
    <Modal open onClose={onClose} size="xl" title={`Day content · ${challenge.title}`} sub="Each day has one video, 2–3 activities and an optional assignment." footer={<><Button tone="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>Save all days</Button></>}>
      <div className="grid gap-4 md:grid-cols-[220px_1fr] md:gap-5">
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] md:mx-0 md:block md:max-h-[56vh] md:space-y-1 md:overflow-y-auto md:px-0 md:pb-0 md:pr-1 [&::-webkit-scrollbar]:hidden">
          {days.map((d, i) => (
            <button key={d.dayNo} type="button" title={d.title} aria-current={i === sel ? "step" : undefined} onClick={(e) => { setSel(i); e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" }); }} className={cx("flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-left text-sm md:w-full md:border-0", i === sel ? "border-theme-primary bg-theme-primary text-white" : "border-theme-border hover:bg-theme-surface-alt")}>
              <span className="shrink-0 font-extrabold md:w-12">Day {d.dayNo}</span>
              <span className="hidden truncate md:inline">{d.title}</span>
            </button>
          ))}
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-2"><Badge tone="orange">Week {day.week}</Badge><span className="text-sm text-theme-ink-muted">Day {day.dayNo} of {days.length}</span></div>
          <Field label="Day title"><input className="input" value={day.title} onChange={(e) => patch({ title: e.target.value })} maxLength={80} /></Field>
          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            <Field label="Video URL"><input className="input" value={day.videoUrl} onChange={(e) => patch({ videoUrl: e.target.value })} /></Field>
            <Field label="Duration"><input className="input" value={day.duration} onChange={(e) => patch({ duration: e.target.value })} placeholder="4:32" /></Field>
          </div>
          <Field label="Activities (one per line, 2–3 recommended)"><textarea className="input min-h-[96px]" value={day.activities.join("\n")} onChange={(e) => patch({ activities: e.target.value.split("\n") })} /></Field>
          <Field label="Assignment prompt (leave empty for no assignment)" hint="Members upload a photo or a video of up to 30 seconds."><textarea className="input min-h-[70px]" value={day.assignment} onChange={(e) => patch({ assignment: e.target.value })} /></Field>
        </div>
      </div>
    </Modal>
  );
}

function ChallengeCard({ c, onEdit, onDays, onDelete }) {
  const { create, update, log, toast } = useAdmin();
  const pct = c.participants ? Math.round((c.completed / c.participants) * 100) : 0;
  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className={cx("flex h-11 w-11 items-center justify-center rounded-xl", c.type === "family" ? "bg-theme-sparkle-soft text-theme-primary" : "bg-theme-accent-soft text-theme-accent")}><Trophy size={22} /></span>
          <div><div className="font-extrabold leading-tight">{c.title}</div><div className="text-xs text-theme-ink-muted">{c.days.length} days · {c.type === "family" ? "Family game" : `${c.coinsPerDay} coins/day`}</div></div>
        </div>
        <RowMenu items={[
          { label: "Edit details", icon: Pencil, onClick: onEdit },
          { label: "Edit day content", icon: Film, onClick: onDays },
          { label: "Duplicate", icon: Copy, onClick: () => { create("challenges", { ...structuredClone(c), id: undefined, title: `${c.title} (copy)`, status: "draft", participants: 0, completed: 0 }, "ch"); toast("Copy saved as draft"); } },
          { label: "Delete", icon: Trash2, danger: true, onClick: onDelete },
        ]} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-theme-surface-alt py-2"><div className="font-extrabold">{fmtNum(c.participants)}</div><div className="text-[11px] text-theme-ink-muted">Joined</div></div>
        <div className="rounded-xl bg-theme-surface-alt py-2"><div className="font-extrabold">{fmtNum(c.completed)}</div><div className="text-[11px] text-theme-ink-muted">Finished</div></div>
        <div className="rounded-xl bg-theme-surface-alt py-2"><div className="font-extrabold">{pct}%</div><div className="text-[11px] text-theme-ink-muted">Completion</div></div>
      </div>
      <ProgressBar className="mt-3" value={pct} />
      <div className="mt-3 flex items-center justify-between text-xs text-theme-ink-muted">
        <span className="flex items-center gap-1"><CalendarDays size={13} />{c.status === "draft" ? "Starts" : "Started"} {fmtDate(c.startDate)}</span>
        <StatusBadge status={c.status} />
      </div>
      <div className="mt-4 flex gap-2">
        <Button size="sm" tone="outline" icon={ListChecks} onClick={onDays}>Days</Button>
        {c.status === "draft" && <Button size="sm" icon={Rocket} onClick={() => { update("challenges", c.id, { status: "live" }); log("challenge", "New challenge launched", `“${c.title}”`); toast("Challenge is live"); }}>Launch</Button>}
        {c.status === "live" && <Button size="sm" tone="outline" icon={Square} onClick={() => { update("challenges", c.id, { status: "ended" }); toast("Challenge ended", "info"); }}>End</Button>}
        {c.status === "ended" && <Button size="sm" tone="outline" icon={Play} onClick={() => { update("challenges", c.id, { status: "live" }); toast("Challenge reopened"); }}>Reopen</Button>}
      </div>
    </Card>
  );
}

function Submissions() {
  const { data, lookups, update, toast } = useAdmin();
  const [status, setStatus] = useState("pending");
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");
  const rows = useMemo(() => data.submissions.filter((s) => status === "all" || s.status === status), [data.submissions, status]);
  const columns = [
    { key: "userId", label: "Member", render: (s) => <UserCell user={lookups.member[s.userId]} /> },
    { key: "challengeId", label: "Challenge · day", render: (s) => <span><b>Day {s.dayNo}</b><span className="block text-xs text-theme-ink-muted">{lookups.challenge[s.challengeId]?.title}</span></span> },
    { key: "fileType", label: "Upload", render: (s) => <Badge tone="gray">{s.fileType === "video" ? <Video size={12} /> : <ImageIcon size={12} />}{s.fileType}</Badge> },
    { key: "note", label: "Note", render: (s) => <span className="line-clamp-2 max-w-xs text-sm">{s.note || <i className="text-theme-ink-muted">No note</i>}{s.reason && <span className="block text-xs text-red-600">Rejected: {s.reason}</span>}</span> },
    { key: "createdAt", label: "Sent", render: (s) => timeAgo(s.createdAt) },
    { key: "status", label: "Status", render: (s) => <StatusBadge status={s.status} /> },
    { key: "a", label: "", className: "text-right", render: (s) => s.status === "pending" && (
      <span className="inline-flex gap-1.5">
        <Button size="sm" icon={Check} onClick={() => { update("submissions", s.id, { status: "approved" }); toast("Submission approved"); }}>Approve</Button>
        <Button size="sm" tone="danger-outline" icon={X} onClick={() => { setRejecting(s); setReason(""); }}>Reject</Button>
      </span>
    ) },
  ];
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-sm text-theme-ink-muted">Assignment photos and videos sent by members. Rejecting reopens that day for the member; coins already paid stay.</p>
        <Select value={status} onChange={setStatus} options={[["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["all", "All"]]} className="w-full sm:w-40" />
      </div>
      <DataTable columns={columns} rows={rows} empty="No submissions to review." />
      <ConfirmDialog open={Boolean(rejecting)} title="Reject submission?" tone="danger" confirmLabel="Reject" message="The member sees this reason and can submit again." onClose={() => setRejecting(null)}
        onConfirm={() => { if (!reason.trim()) return toast("Enter a reason", "error"); update("submissions", rejecting.id, { status: "rejected", reason: reason.trim() }); toast("Submission rejected", "info"); setRejecting(null); }}>
        <input className="input mt-3" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} placeholder="e.g. Photo does not show a meal" />
      </ConfirmDialog>
    </Card>
  );
}

export default function Challenges() {
  const { data, remove, toast } = useAdmin();
  const [tab, setTab] = useTab("challenges");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [daysOf, setDaysOf] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const list = data.challenges.filter((c) => filter === "all" || c.status === filter);
  return (
    <>
      <PageHeader title="Challenges" sub="Run the 21-day challenge and other programs, edit daily content and review assignments." actions={<Button icon={Plus} onClick={() => setEditing({})}>Launch Challenge</Button>} />
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["challenges", "Challenges", data.challenges.length], ["submissions", "Assignment submissions", data.submissions.filter((s) => s.status === "pending").length]]} />
      {tab === "submissions" ? <Submissions /> : (
        <>
          <Tabs className="mb-4" value={filter} onChange={setFilter} tabs={[["all", "All"], ["live", "Live"], ["draft", "Drafts"], ["ended", "Ended"]]} />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {list.map((c) => <ChallengeCard key={c.id} c={c} onEdit={() => setEditing(c)} onDays={() => setDaysOf(c)} onDelete={() => setDeleting(c)} />)}
          </div>
        </>
      )}
      {editing && <ChallengeForm open onClose={() => setEditing(null)} initial={editing} />}
      {daysOf && <DayEditor challenge={data.challenges.find((c) => c.id === daysOf.id)} onClose={() => setDaysOf(null)} />}
      <ConfirmDialog open={Boolean(deleting)} title="Delete challenge?" message={<>“{deleting?.title}” will be removed{deleting?.participants ? ` for ${fmtNum(deleting.participants)} participants` : ""}. Consider ending it instead.</>} confirmLabel="Delete" onClose={() => setDeleting(null)} onConfirm={() => { remove("challenges", deleting.id); toast("Challenge deleted", "info"); setDeleting(null); }} />
    </>
  );
}
