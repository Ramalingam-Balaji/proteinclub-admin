import { useMemo, useState } from "react";
import { BookOpen, ExternalLink, FileText, Pencil, Plus, Rocket, Trash2, UtensilsCrossed, Video } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Badge, Button, Card, ConfirmDialog, DataTable, Field, Modal, PageHeader, RowMenu, SearchInput, Select, StatusBadge, Tabs } from "../components/ui";
import { fmtNum, timeAgo } from "../utils/format";
import { useForm, useTab } from "../utils/hooks";

const TYPES = [["article", "Article", BookOpen], ["video", "Video", Video], ["recipe", "Recipe", UtensilsCrossed], ["pdf", "PDF", FileText]];
const typeMeta = Object.fromEntries(TYPES.map(([v, l, I]) => [v, { l, I }]));

export function ResourceForm({ open, onClose, initial }) {
  const { data, create, update, toast } = useAdmin();
  const editing = Boolean(initial?.id);
  const [form, set] = useForm({
    title: initial?.title || "",
    type: initial?.type || "article",
    url: initial?.url || "",
    communityId: initial?.communityId || "",
    tags: (initial?.tags || []).join(", "),
    status: initial?.status || "published",
  });
  const [fileName, setFileName] = useState("");
  const save = () => {
    if (!form.title.trim()) return toast("Enter a title", "error");
    if (!form.url.trim() && !fileName) return toast("Add a link or choose a file", "error");
    const payload = { ...form, title: form.title.trim(), url: form.url.trim() || `uploads/${fileName}`, communityId: form.communityId || null, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean) };
    if (editing) update("resources", initial.id, payload);
    else create("resources", { ...payload, views: 0 }, "rs");
    toast(editing ? "Resource updated" : "Resource uploaded");
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={editing ? "Edit resource" : "Upload resource"} footer={<><Button tone="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>{editing ? "Save changes" : "Upload"}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" className="sm:col-span-2"><input className="input" value={form.title} onChange={set("title")} maxLength={120} /></Field>
        <Field label="Type"><Select value={form.type} onChange={set("type")} options={TYPES.map(([v, l]) => [v, l])} /></Field>
        <Field label="Show in"><Select value={form.communityId} onChange={set("communityId")} options={[["", "All of Protein Club"], ...data.communities.map((c) => [c.id, c.name])]} /></Field>
        <Field label="Link" className="sm:col-span-2" hint="Or upload a file below (stored in object storage once the API is connected)."><input className="input" value={form.url} onChange={set("url")} placeholder="https://…" /></Field>
        <Field label="File" className="sm:col-span-2"><input type="file" className="input py-1.5" accept=".pdf,.mp4,.jpg,.png,.webp" onChange={(e) => setFileName(e.target.files?.[0]?.name || "")} /></Field>
        <Field label="Tags (comma separated)"><input className="input" value={form.tags} onChange={set("tags")} placeholder="breakfast, veg" /></Field>
        <Field label="Status"><Select value={form.status} onChange={set("status")} options={[["published", "Published"], ["draft", "Draft"]]} /></Field>
      </div>
    </Modal>
  );
}

export default function Resources() {
  const { data, lookups, update, remove, toast } = useAdmin();
  const [tab, setTab] = useTab("all");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const rows = useMemo(() => data.resources.filter((r) => (tab === "all" || r.type === tab) && (r.title.toLowerCase().includes(q.toLowerCase()) || r.tags.join(" ").includes(q.toLowerCase()))), [data.resources, tab, q]);
  const columns = [
    { key: "title", label: "Resource", sortable: true, render: (r) => { const { I } = typeMeta[r.type]; return <span className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-theme-sparkle-soft text-theme-primary"><I size={17} /></span><span><b className="block">{r.title}</b><span className="text-xs text-theme-ink-muted">{r.tags.map((t) => `#${t}`).join(" ")}</span></span></span>; } },
    { key: "type", label: "Type", render: (r) => <Badge tone="gray">{typeMeta[r.type].l}</Badge> },
    { key: "communityId", label: "Shown in", render: (r) => (r.communityId ? lookups.community[r.communityId]?.name : "All") },
    { key: "views", label: "Views", sortable: true, render: (r) => fmtNum(r.views) },
    { key: "createdAt", label: "Added", render: (r) => timeAgo(r.createdAt) },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "a", label: "", className: "text-right", render: (r) => (
      <RowMenu items={[
        { label: "Open", icon: ExternalLink, onClick: () => window.open(r.url, "_blank", "noopener") },
        { label: "Edit", icon: Pencil, onClick: () => setEditing(r) },
        r.status === "draft" && { label: "Publish", icon: Rocket, onClick: () => { update("resources", r.id, { status: "published" }); toast("Published"); } },
        { label: "Delete", icon: Trash2, danger: true, onClick: () => setDeleting(r) },
      ]} />
    ) },
  ];
  return (
    <>
      <PageHeader title="Resources" sub="Articles, videos, recipes and PDFs shown in the app's resource library." actions={<Button icon={Plus} onClick={() => setEditing({})}>Upload Resource</Button>} />
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["all", "All", data.resources.length], ...TYPES.map(([v, l]) => [v, `${l}s`])]} />
      <Card>
        <div className="p-4"><SearchInput value={q} onChange={setQ} placeholder="Search title or tag" /></div>
        <DataTable columns={columns} rows={rows} empty="No resources." />
      </Card>
      {editing && <ResourceForm open onClose={() => setEditing(null)} initial={editing} />}
      <ConfirmDialog open={Boolean(deleting)} title="Delete resource?" message={`“${deleting?.title}” will be removed from the library.`} confirmLabel="Delete" onClose={() => setDeleting(null)} onConfirm={() => { remove("resources", deleting.id); toast("Resource deleted", "info"); setDeleting(null); }} />
    </>
  );
}
