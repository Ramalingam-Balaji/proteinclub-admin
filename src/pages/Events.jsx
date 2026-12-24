import { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Link2, MapPin, Pencil, Plus, Rocket, Trash2, Users, Video, XCircle } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Badge, Button, Card, ConfirmDialog, Field, Modal, PageHeader, ProgressBar, RowMenu, Select, StatusBadge, Tabs, EmptyState } from "../components/ui";
import { fmtDate, fmtNum, timeAgo, toLocalInput } from "../utils/format";
import { useForm, useTab } from "../utils/hooks";

export function EventForm({ open, onClose, initial }) {
  const { data, create, update, log, toast } = useAdmin();
  const editing = Boolean(initial?.id);
  const [form, set] = useForm({
    title: initial?.title || "",
    kind: initial?.kind || "webinar",
    mode: initial?.mode || "online",
    startsAt: toLocalInput(initial?.startsAt || new Date(Date.now() + 3 * 864e5).toISOString()),
    hostId: initial?.hostId || data.experts[0]?.id || "",
    communityId: initial?.communityId || "",
    capacity: initial?.capacity || 300,
    location: initial?.location || "",
    status: initial?.status || "scheduled",
  });
  const save = () => {
    if (!form.title.trim()) return toast("Enter a title", "error");
    if (!form.location.trim()) return toast(form.mode === "online" ? "Add the meeting link" : "Add the venue", "error");
    const payload = { ...form, title: form.title.trim(), capacity: Number(form.capacity), startsAt: new Date(form.startsAt).toISOString(), communityId: form.communityId || null };
    if (editing) {
      update("events", initial.id, payload);
      toast("Event updated");
    } else {
      create("events", { ...payload, registered: 0 }, "ev");
      if (payload.status === "scheduled") log("event", form.kind === "webinar" ? "Webinar scheduled" : "Event scheduled", `“${payload.title}”`);
      toast(payload.status === "scheduled" ? "Event scheduled and visible in the app" : "Saved as draft");
    }
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={editing ? "Edit event" : "Schedule event / webinar"} footer={<><Button tone="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>{editing ? "Save changes" : "Schedule"}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" className="sm:col-span-2"><input className="input" value={form.title} onChange={set("title")} maxLength={100} /></Field>
        <Field label="Type"><Select value={form.kind} onChange={set("kind")} options={[["webinar", "Webinar"], ["event", "In-person event"]]} /></Field>
        <Field label="Where"><Select value={form.mode} onChange={set("mode")} options={[["online", "Online"], ["venue", "At a venue"]]} /></Field>
        <Field label="Starts"><input type="datetime-local" className="input" value={form.startsAt} onChange={set("startsAt")} /></Field>
        <Field label="Capacity"><input type="number" min="1" className="input" value={form.capacity} onChange={set("capacity")} /></Field>
        <Field label={form.mode === "online" ? "Meeting link" : "Venue address"} className="sm:col-span-2"><input className="input" value={form.location} onChange={set("location")} placeholder={form.mode === "online" ? "https://…" : "RK Beach, Visakhapatnam"} /></Field>
        <Field label="Host (expert or coach)"><Select value={form.hostId} onChange={set("hostId")} options={data.experts.map((e) => [e.id, `${e.name} · ${e.title}`])} /></Field>
        <Field label="Community"><Select value={form.communityId || ""} onChange={set("communityId")} options={[["", "All members"], ...data.communities.map((c) => [c.id, c.name])]} /></Field>
        <Field label="Status" className="sm:col-span-2"><Select value={form.status} onChange={set("status")} options={[["draft", "Draft"], ["scheduled", "Scheduled: members can register"], ["completed", "Completed"], ["cancelled", "Cancelled"]]} /></Field>
      </div>
    </Modal>
  );
}

export default function Events() {
  const { data, lookups, update, remove, toast } = useAdmin();
  const [tab, setTab] = useTab("upcoming");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const now = Date.now();
  const list = useMemo(() => {
    const f = {
      upcoming: (e) => e.status === "scheduled" && new Date(e.startsAt) > now,
      drafts: (e) => e.status === "draft",
      past: (e) => e.status === "completed" || e.status === "cancelled" || (e.status === "scheduled" && new Date(e.startsAt) <= now),
    }[tab];
    return data.events.filter(f).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  }, [data.events, tab, now]);

  return (
    <>
      <PageHeader title="Events & Webinars" sub="Schedule webinars and meet-ups; members register in the app." actions={<Button icon={Plus} onClick={() => setEditing({})}>Schedule Event / Webinar</Button>} />
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["upcoming", "Upcoming"], ["drafts", "Drafts"], ["past", "Past & cancelled"]]} />
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((e) => {
          const d = new Date(e.startsAt);
          const host = lookups.expert[e.hostId];
          return (
            <Card key={e.id} className="flex gap-3 p-4 sm:gap-4 sm:p-5">
              <div className="flex h-14 w-12 shrink-0 sm:h-16 sm:w-14 flex-col items-center justify-center rounded-xl bg-theme-accent-soft text-theme-accent">
                <span className="text-xl font-extrabold leading-none">{d.getDate()}</span>
                <span className="text-[11px] font-bold uppercase">{d.toLocaleString("en-IN", { month: "short" })}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="break-words font-extrabold">{e.title}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-theme-ink-muted">
                      <span className="flex items-center gap-1"><CalendarDays size={12} />{fmtDate(e.startsAt, true)} ({timeAgo(e.startsAt)})</span>
                      <span className="flex items-center gap-1">{e.mode === "online" ? <Video size={12} /> : <MapPin size={12} />}{e.mode === "online" ? "Online" : e.location}</span>
                    </div>
                  </div>
                  <RowMenu items={[
                    { label: "Edit", icon: Pencil, onClick: () => setEditing(e) },
                    e.status === "draft" && { label: "Publish", icon: Rocket, onClick: () => { update("events", e.id, { status: "scheduled" }); toast("Event published"); } },
                    e.status === "scheduled" && { label: "Mark completed", icon: CheckCircle2, onClick: () => { update("events", e.id, { status: "completed" }); toast("Marked completed"); } },
                    e.status === "scheduled" && { label: "Cancel event", icon: XCircle, danger: true, onClick: () => { update("events", e.id, { status: "cancelled" }); toast(`Cancelled; ${e.registered} registrants are notified`, "info"); } },
                    { label: "Delete", icon: Trash2, danger: true, onClick: () => setDeleting(e) },
                  ]} />
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge tone={e.kind === "webinar" ? "blue" : "purple"}>{e.kind}</Badge>
                  <StatusBadge status={e.status} />
                  {e.communityId && <Badge tone="gray">{lookups.community[e.communityId]?.name}</Badge>}
                </div>
                {host && <div className="mt-2 text-sm">Host: <b>{host.name}</b> <span className="text-theme-ink-muted">· {host.title}</span></div>}
                <div className="mt-3 flex items-center gap-3">
                  <Users size={15} className="text-theme-ink-muted" />
                  <ProgressBar value={e.registered} max={e.capacity} className="flex-1" />
                  <span className="whitespace-nowrap text-xs font-bold">{fmtNum(e.registered)} / {fmtNum(e.capacity)}</span>
                </div>
                {e.mode === "online" && <a href={e.location} target="_blank" rel="noreferrer" className="mt-2 inline-flex max-w-full items-center gap-1 text-xs font-bold text-theme-primary hover:underline"><Link2 size={12} className="shrink-0" /><span className="truncate">{e.location}</span></a>}
              </div>
            </Card>
          );
        })}
      </div>
      {!list.length && <Card><EmptyState text="Nothing here." /></Card>}
      {editing && <EventForm open onClose={() => setEditing(null)} initial={editing} />}
      <ConfirmDialog open={Boolean(deleting)} title="Delete event?" message={`“${deleting?.title}” will be removed from the app.`} confirmLabel="Delete" onClose={() => setDeleting(null)} onConfirm={() => { remove("events", deleting.id); toast("Event deleted", "info"); setDeleting(null); }} />
    </>
  );
}
