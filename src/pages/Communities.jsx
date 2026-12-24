import { useMemo, useState } from "react";
import { Check, Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { CATEGORIES } from "../data/seed";
import { Badge, Button, Card, ConfirmDialog, DataTable, Field, Modal, PageHeader, ProgressBar, RowMenu, SearchInput, Select, StatusBadge, Tabs, UserCell } from "../components/ui";
import CommunityIcon from "../components/CommunityIcon";
import { fmtNum, slugify, timeAgo } from "../utils/format";
import { useForm, useTab } from "../utils/hooks";

export function CommunityForm({ open, onClose, initial }) {
  const { data, create, update, log, toast } = useAdmin();
  const editing = Boolean(initial?.id);
  const [form, set] = useForm({
    name: initial?.name || "",
    category: initial?.category || "Fitness",
    description: initial?.description || "",
    leaderId: initial?.leaderId || "",
    status: initial?.status || "active",
  });
  const leaders = data.members.filter((m) => m.status === "active");

  const save = () => {
    if (!form.name.trim()) return toast("Enter a community name", "error");
    const payload = { ...form, name: form.name.trim(), slug: slugify(form.name), leaderId: form.leaderId || null };
    if (editing) {
      update("communities", initial.id, payload);
      toast("Community updated");
    } else {
      create("communities", { ...payload, members: 0, posts: 0, comments: 0, activeMembers: 0, engagement: 0 }, "c");
      log("community", "New community created", `“${payload.name}”`);
      toast("Community created");
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? "Edit community" : "Create community"} footer={<><Button tone="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>{editing ? "Save changes" : "Create community"}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Community name" className="sm:col-span-2"><input className="input" value={form.name} onChange={set("name")} maxLength={80} placeholder="e.g. Men's Fitness" /></Field>
        <Field label="Category"><Select value={form.category} onChange={set("category")} options={CATEGORIES} /></Field>
        <Field label="Status"><Select value={form.status} onChange={set("status")} options={[["active", "Active"], ["hidden", "Hidden"]]} /></Field>
        <Field label="Description" className="sm:col-span-2"><textarea className="input min-h-[90px]" value={form.description} onChange={set("description")} maxLength={300} /></Field>
        <Field label="Community leader" className="sm:col-span-2" hint="Leaders moderate posts and host events in their community.">
          <Select value={form.leaderId || ""} onChange={set("leaderId")} options={[["", "No leader yet"], ...leaders.map((m) => [m.id, `${m.name} · ${m.city}`])]} />
        </Field>
      </div>
    </Modal>
  );
}

export default function Communities() {
  const { data, lookups, update, remove, create, log, toast } = useAdmin();
  const [tab, setTab] = useTab("all");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const pendingSuggestions = data.suggestions.filter((s) => s.status === "pending");
  const rows = useMemo(
    () =>
      data.communities.filter(
        (c) => (cat === "All" || c.category === cat) && (tab === "all" || c.status === tab) && c.name.toLowerCase().includes(q.toLowerCase())
      ),
    [data.communities, cat, q, tab]
  );

  const approveSuggestion = (s) => {
    update("suggestions", s.id, { status: "approved" });
    create("communities", { name: s.name, slug: slugify(s.name), category: s.category, description: s.reason, leaderId: s.wantsToLead ? s.byId : null, status: "active", members: 1, posts: 0, comments: 0, activeMembers: 1, engagement: 0 }, "c");
    if (s.wantsToLead) update("members", s.byId, { role: "leader" });
    log("community", "New community created", `“${s.name}”`);
    toast(`“${s.name}” is now live`);
  };

  const columns = [
    { key: "name", label: "Community", sortable: true, render: (c) => (
      <span className="flex items-center gap-3"><CommunityIcon category={c.category} /><span><span className="block font-bold">{c.name}</span><span className="text-xs text-theme-ink-muted">{c.category} · /{c.slug}</span></span></span>
    ) },
    { key: "leaderId", label: "Leader", render: (c) => (c.leaderId ? <UserCell user={lookups.member[c.leaderId]} sub={false} /> : <span className="text-theme-ink-muted">None</span>) },
    { key: "members", label: "Members", sortable: true, render: (c) => <b>{fmtNum(c.members)}</b> },
    { key: "posts", label: "Posts", sortable: true, render: (c) => fmtNum(c.posts) },
    { key: "engagement", label: "Engagement (30d)", sortable: true, render: (c) => (
      <div className="w-32"><div className="text-xs font-bold">{c.engagement}%</div><ProgressBar value={c.engagement} max={12} /></div>
    ) },
    { key: "status", label: "Status", render: (c) => <StatusBadge status={c.status} /> },
    { key: "actions", label: "", className: "text-right", render: (c) => (
      <RowMenu items={[
        { label: "Edit", icon: Pencil, onClick: () => setEditing(c) },
        c.status === "active"
          ? { label: "Hide from app", icon: EyeOff, onClick: () => { update("communities", c.id, { status: "hidden" }); toast("Community hidden"); } }
          : { label: "Make active", icon: Eye, onClick: () => { update("communities", c.id, { status: "active" }); toast("Community is live"); } },
        { label: "Delete", icon: Trash2, danger: true, onClick: () => setDeleting(c) },
      ]} />
    ) },
  ];

  return (
    <>
      <PageHeader title="Communities" sub="Create communities, assign leaders and review member suggestions." actions={<Button icon={Plus} onClick={() => setEditing({})}>Create Community</Button>} />
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["all", "All", data.communities.length], ["active", "Active"], ["hidden", "Hidden"], ["suggestions", "Suggestions", pendingSuggestions.length]]} />

      {tab === "suggestions" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.suggestions.map((s) => (
            <Card key={s.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3"><CommunityIcon category={s.category} /><div><div className="font-extrabold">{s.name}</div><div className="text-xs text-theme-ink-muted">{s.category} · {timeAgo(s.createdAt)}</div></div></div>
                <StatusBadge status={s.status} />
              </div>
              <p className="mt-3 text-sm text-theme-ink">{s.reason}</p>
              <div className="mt-3 flex items-center justify-between text-xs text-theme-ink-muted">
                <span>Suggested by <b className="text-theme-ink">{lookups.member[s.byId]?.name}</b></span>
                {s.wantsToLead && <Badge tone="orange">Wants to lead</Badge>}
              </div>
              {s.status === "pending" && (
                <div className="mt-4 flex gap-2">
                  <Button size="sm" icon={Check} onClick={() => approveSuggestion(s)}>Approve & create</Button>
                  <Button size="sm" tone="danger-outline" icon={X} onClick={() => { update("suggestions", s.id, { status: "rejected" }); toast("Suggestion rejected", "info"); }}>Reject</Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <div className="flex flex-wrap gap-3 p-4">
            <SearchInput value={q} onChange={setQ} placeholder="Search communities" className="w-full sm:w-auto sm:min-w-[220px] sm:flex-1" />
            <Select value={cat} onChange={setCat} options={["All", ...CATEGORIES]} className="w-full sm:w-44" />
          </div>
          <DataTable columns={columns} rows={rows} empty="No communities match." />
        </Card>
      )}

      {editing && <CommunityForm open onClose={() => setEditing(null)} initial={editing} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete community?"
        message={<>“{deleting?.name}” and its {fmtNum(deleting?.posts)} posts will be removed for {fmtNum(deleting?.members)} members. This cannot be undone.</>}
        confirmLabel="Delete"
        onClose={() => setDeleting(null)}
        onConfirm={() => { remove("communities", deleting.id); toast("Community deleted", "info"); setDeleting(null); }}
      />
    </>
  );
}

