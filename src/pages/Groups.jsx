import { useMemo, useState } from "react";
import { Check, Lock, Pencil, Plus, Globe, Trash2 } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Badge, Button, Card, ConfirmDialog, DataTable, Field, Modal, PageHeader, RowMenu, SearchInput, Select, StatusBadge, Tabs, UserCell } from "../components/ui";
import CommunityIcon from "../components/CommunityIcon";
import { fmtNum, timeAgo } from "../utils/format";
import { useForm, useTab } from "../utils/hooks";

export function GroupForm({ open, onClose, initial }) {
  const { data, create, update, log, toast } = useAdmin();
  const editing = Boolean(initial?.id);
  const [form, set] = useForm({
    name: initial?.name || "",
    communityId: initial?.communityId || data.communities[0]?.id || "",
    privacy: initial?.privacy || "public",
    ownerId: initial?.ownerId || "",
    status: initial?.status || "active",
  });
  const save = () => {
    if (!form.name.trim()) return toast("Enter a group name", "error");
    if (editing) {
      update("groups", initial.id, form);
      toast("Group updated");
    } else {
      create("groups", { ...form, members: 0 }, "g");
      log("community", "New group created", `“${form.name}”`);
      toast("Group created");
    }
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={editing ? "Edit group" : "Create group"} sub="Groups are smaller circles inside a community, such as a city or a life stage." footer={<><Button tone="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>{editing ? "Save changes" : "Create group"}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Group name" className="sm:col-span-2"><input className="input" value={form.name} onChange={set("name")} maxLength={80} placeholder="e.g. Morning Walkers Vizag" /></Field>
        <Field label="Community"><Select value={form.communityId} onChange={set("communityId")} options={data.communities.map((c) => [c.id, c.name])} /></Field>
        <Field label="Privacy"><Select value={form.privacy} onChange={set("privacy")} options={[["public", "Public: anyone in the community can join"], ["private", "Private: owner approves members"]]} /></Field>
        <Field label="Group owner"><Select value={form.ownerId} onChange={set("ownerId")} options={[["", "Admin team"], ...data.members.filter((m) => m.status === "active").map((m) => [m.id, m.name])]} /></Field>
        <Field label="Status"><Select value={form.status} onChange={set("status")} options={[["active", "Active"], ["pending", "Pending review"], ["hidden", "Hidden"]]} /></Field>
      </div>
    </Modal>
  );
}

export default function Groups() {
  const { data, lookups, update, remove, toast } = useAdmin();
  const [tab, setTab] = useTab("all");
  const [q, setQ] = useState("");
  const [community, setCommunity] = useState("all");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const rows = useMemo(
    () => data.groups.filter((g) => (tab === "all" || g.status === tab) && (community === "all" || g.communityId === community) && g.name.toLowerCase().includes(q.toLowerCase())),
    [data.groups, tab, community, q]
  );

  const columns = [
    { key: "name", label: "Group", sortable: true, render: (g) => <span><span className="block font-bold">{g.name}</span><span className="text-xs text-theme-ink-muted">Created {timeAgo(g.createdAt)}</span></span> },
    { key: "communityId", label: "Community", render: (g) => { const c = lookups.community[g.communityId]; return c ? <span className="flex items-center gap-2"><CommunityIcon category={c.category} size={26} />{c.name}</span> : "—"; } },
    { key: "privacy", label: "Privacy", render: (g) => <Badge tone={g.privacy === "public" ? "teal" : "purple"}>{g.privacy === "public" ? <Globe size={12} /> : <Lock size={12} />}{g.privacy}</Badge> },
    { key: "members", label: "Members", sortable: true, render: (g) => <b>{fmtNum(g.members)}</b> },
    { key: "ownerId", label: "Owner", render: (g) => (g.ownerId ? <UserCell user={lookups.member[g.ownerId]} sub={false} /> : "Admin team") },
    { key: "status", label: "Status", render: (g) => <StatusBadge status={g.status} /> },
    { key: "a", label: "", className: "text-right", render: (g) => (
      <RowMenu items={[
        g.status === "pending" && { label: "Approve", icon: Check, onClick: () => { update("groups", g.id, { status: "active" }); toast("Group approved"); } },
        { label: "Edit", icon: Pencil, onClick: () => setEditing(g) },
        { label: "Delete", icon: Trash2, danger: true, onClick: () => setDeleting(g) },
      ]} />
    ) },
  ];

  return (
    <>
      <PageHeader title="Groups" sub="Smaller circles inside communities: cities, life stages and interests." actions={<Button icon={Plus} onClick={() => setEditing({})}>Create Group</Button>} />
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["all", "All", data.groups.length], ["active", "Active"], ["pending", "Pending", data.groups.filter((g) => g.status === "pending").length], ["hidden", "Hidden"]]} />
      <Card>
        <div className="flex flex-wrap gap-3 p-4">
          <SearchInput value={q} onChange={setQ} placeholder="Search groups" className="w-full sm:w-auto sm:min-w-[220px] sm:flex-1" />
          <Select value={community} onChange={setCommunity} options={[["all", "All communities"], ...data.communities.map((c) => [c.id, c.name])]} className="w-full sm:w-60" />
        </div>
        <DataTable columns={columns} rows={rows} empty="No groups yet." />
      </Card>
      {editing && <GroupForm open onClose={() => setEditing(null)} initial={editing} />}
      <ConfirmDialog open={Boolean(deleting)} title="Delete group?" message={<>“{deleting?.name}” will be removed. Its members stay in the community.</>} confirmLabel="Delete" onClose={() => setDeleting(null)} onConfirm={() => { remove("groups", deleting.id); toast("Group deleted", "info"); setDeleting(null); }} />
    </>
  );
}
