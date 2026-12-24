import { useState } from "react";
import { Check, Pencil, Plus, Star, Trash2, UserCheck, UserX, X } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Avatar, Button, Card, ConfirmDialog, DataTable, Field, Modal, PageHeader, RowMenu, Select, StatusBadge, Tabs, UserCell, EmptyState } from "../components/ui";
import { timeAgo } from "../utils/format";
import { useForm, useTab } from "../utils/hooks";

export function ExpertForm({ open, onClose, initial }) {
  const { data, create, update, log, toast } = useAdmin();
  const editing = Boolean(initial?.id);
  const [form, set, setForm] = useForm({
    name: initial?.name || "",
    title: initial?.title || "Dietitian",
    specialty: initial?.specialty || "",
    phone: initial?.phone || "",
    communityIds: initial?.communityIds || [],
    status: initial?.status || "invited",
  });
  const toggleCommunity = (id) => setForm((f) => ({ ...f, communityIds: f.communityIds.includes(id) ? f.communityIds.filter((x) => x !== id) : [...f.communityIds, id] }));
  const save = () => {
    if (!form.name.trim()) return toast("Enter a name", "error");
    if (editing) {
      update("experts", initial.id, form);
      toast("Expert updated");
    } else {
      create("experts", { ...form, sessions: 0, rating: 0 }, "e");
      log("members", "Expert added", `${form.name} · ${form.title}`);
      toast(form.status === "invited" ? "Invite sent" : "Expert added");
    }
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={editing ? "Edit expert / coach" : "Add expert / coach"} footer={<><Button tone="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>{editing ? "Save changes" : "Add expert"}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name"><input className="input" value={form.name} onChange={set("name")} maxLength={80} /></Field>
        <Field label="Role"><Select value={form.title} onChange={set("title")} options={["Dietitian", "Clinical Dietitian", "Sports Nutritionist", "Strength Coach", "Yoga Coach", "Physician", "Geriatric Physician", "Vegetarian Chef"]} /></Field>
        <Field label="Specialty" className="sm:col-span-2"><input className="input" value={form.specialty} onChange={set("specialty")} placeholder="e.g. Pregnancy & women's nutrition" /></Field>
        <Field label="Phone"><input className="input" value={form.phone} onChange={set("phone")} placeholder="+91 …" /></Field>
        <Field label="Status"><Select value={form.status} onChange={set("status")} options={[["invited", "Invited"], ["active", "Active"], ["inactive", "Inactive"]]} /></Field>
        <Field label="Communities they support" className="sm:col-span-2">
          <div className="flex flex-wrap gap-2">
            {data.communities.map((c) => {
              const on = form.communityIds.includes(c.id);
              return <button key={c.id} type="button" onClick={() => toggleCommunity(c.id)} className={`rounded-full border px-3 py-1 text-sm font-bold ${on ? "border-theme-primary bg-theme-primary text-white" : "border-theme-border text-theme-ink-muted"}`}>{c.name}</button>;
            })}
          </div>
        </Field>
      </div>
    </Modal>
  );
}

function Applications() {
  const { data, lookups, update, toast } = useAdmin();
  const decide = (a, approve) => {
    update("leaderApplications", a.id, { status: approve ? "approved" : "rejected" });
    if (approve) {
      update("members", a.userId, { role: "leader" });
      update("communities", a.communityId, (c) => (c.leaderId ? {} : { leaderId: a.userId }));
    }
    toast(approve ? `${lookups.member[a.userId]?.name} is now a leader` : "Application rejected", approve ? "success" : "info");
  };
  if (!data.leaderApplications.length) return <Card><EmptyState text="No applications." /></Card>;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {data.leaderApplications.map((a) => (
        <Card key={a.id} className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2"><UserCell user={lookups.member[a.userId]} sub={`${lookups.member[a.userId]?.city} · applied ${timeAgo(a.createdAt)}`} /><StatusBadge status={a.status} /></div>
          <div className="mt-3 grid gap-2 text-sm">
            <div><span className="text-theme-ink-muted">Community: </span><b>{lookups.community[a.communityId]?.name}</b></div>
            <div><span className="text-theme-ink-muted">Experience: </span>{a.experience}</div>
            <div><span className="text-theme-ink-muted">Hours a week: </span>{a.hours}</div>
            <p className="rounded-xl bg-theme-surface-alt p-3">{a.why}</p>
          </div>
          {a.status === "pending" && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" icon={Check} onClick={() => decide(a, true)}>Approve as leader</Button>
              <Button size="sm" tone="danger-outline" icon={X} onClick={() => decide(a, false)}>Reject</Button>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

export default function Experts() {
  const { data, lookups, update, remove, toast } = useAdmin();
  const [tab, setTab] = useTab("experts");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const leaders = data.members.filter((m) => m.role === "leader");

  const columns = [
    { key: "name", label: "Expert / coach", sortable: true, render: (e) => <span className="flex items-center gap-3"><Avatar name={e.name} size={34} /><span><b className="block">{e.name}</b><span className="text-xs text-theme-ink-muted">{e.title}</span></span></span> },
    { key: "specialty", label: "Specialty" },
    { key: "communityIds", label: "Communities", render: (e) => <span className="text-sm">{e.communityIds.map((id) => lookups.community[id]?.name).filter(Boolean).join(", ") || "—"}</span> },
    { key: "sessions", label: "Sessions", sortable: true },
    { key: "rating", label: "Rating", sortable: true, render: (e) => (e.rating ? <span className="flex items-center gap-1 font-bold"><Star size={14} className="text-theme-accent-gold" fill="currentColor" />{e.rating}</span> : "—") },
    { key: "status", label: "Status", render: (e) => <StatusBadge status={e.status} /> },
    { key: "a", label: "", className: "text-right", render: (e) => (
      <RowMenu items={[
        { label: "Edit", icon: Pencil, onClick: () => setEditing(e) },
        e.status !== "active" && { label: "Activate", icon: UserCheck, onClick: () => { update("experts", e.id, { status: "active" }); toast("Expert activated"); } },
        e.status === "active" && { label: "Deactivate", icon: UserX, onClick: () => { update("experts", e.id, { status: "inactive" }); toast("Expert deactivated", "info"); } },
        { label: "Remove", icon: Trash2, danger: true, onClick: () => setDeleting(e) },
      ]} />
    ) },
  ];

  const leaderCols = [
    { key: "name", label: "Leader", render: (m) => <UserCell user={m} /> },
    { key: "communityIds", label: "Leads", render: (m) => data.communities.filter((c) => c.leaderId === m.id).map((c) => c.name).join(", ") || <span className="text-theme-ink-muted">No community assigned</span> },
    { key: "streak", label: "Streak", render: (m) => `${m.streak} days` },
    { key: "status", label: "Status", render: (m) => <StatusBadge status={m.status} /> },
    { key: "a", label: "", className: "text-right", render: (m) => <Button size="sm" tone="danger-outline" onClick={() => { update("members", m.id, { role: "member" }); data.communities.filter((c) => c.leaderId === m.id).forEach((c) => update("communities", c.id, { leaderId: null })); toast("Leader role removed", "info"); }}>Remove role</Button> },
  ];

  return (
    <>
      <PageHeader title="Experts & Coaches" sub="Dietitians and coaches who host sessions, plus member community leaders." actions={<Button icon={Plus} onClick={() => setEditing({})}>Add Expert / Coach</Button>} />
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["experts", "Experts & coaches", data.experts.length], ["leaders", "Community leaders", leaders.length], ["applications", "Leader applications", data.leaderApplications.filter((a) => a.status === "pending").length]]} />
      {tab === "experts" && <Card><DataTable columns={columns} rows={data.experts} empty="No experts yet." /></Card>}
      {tab === "leaders" && <Card><DataTable columns={leaderCols} rows={leaders} empty="No leaders yet." /></Card>}
      {tab === "applications" && <Applications />}
      {editing && <ExpertForm open onClose={() => setEditing(null)} initial={editing} />}
      <ConfirmDialog open={Boolean(deleting)} title="Remove expert?" message={`${deleting?.name} will no longer be listed or able to host events.`} confirmLabel="Remove" onClose={() => setDeleting(null)} onConfirm={() => { remove("experts", deleting.id); toast("Expert removed", "info"); setDeleting(null); }} />
    </>
  );
}
