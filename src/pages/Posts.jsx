import { useMemo, useState } from "react";
import { Ban, BarChart2, Check, Eye, EyeOff, Flag, Heart, Image, MessageCircle, PauseCircle, Trash2, Type } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Badge, Button, Card, ConfirmDialog, EmptyState, PageHeader, SearchInput, Select, StatusBadge, Tabs, UserCell } from "../components/ui";
import { timeAgo } from "../utils/format";
import { useTab } from "../utils/hooks";

const typeIcon = { text: Type, photo: Image, poll: BarChart2 };

function PostCard({ post, onDelete }) {
  const { lookups, update, toast } = useAdmin();
  const Icon = typeIcon[post.type] || Type;
  const author = lookups.member[post.authorId];
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <UserCell user={author} sub={`${lookups.community[post.communityId]?.name || "Deleted community"} · ${timeAgo(post.createdAt)}`} />
        <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-2"><Badge tone="gray"><Icon size={12} />{post.type}</Badge><StatusBadge status={post.status} /></div>
      </div>
      <p className="mt-3 break-words text-[15px] text-theme-ink">{post.text}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-4 text-sm text-theme-ink-muted">
          <span className="flex items-center gap-1"><Heart size={14} />{post.likes}</span>
          <span className="flex items-center gap-1"><MessageCircle size={14} />{post.comments}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {post.status === "pending" && <Button size="sm" icon={Check} onClick={() => { update("posts", post.id, { status: "published" }); toast("Post approved and published"); }}>Approve</Button>}
          {post.status === "published" && <Button size="sm" tone="outline" icon={EyeOff} onClick={() => { update("posts", post.id, { status: "hidden" }); toast("Post hidden", "info"); }}>Hide</Button>}
          {post.status === "hidden" && <Button size="sm" tone="outline" icon={Eye} onClick={() => { update("posts", post.id, { status: "published" }); toast("Post restored"); }}>Restore</Button>}
          <Button size="sm" tone="danger-outline" icon={Trash2} onClick={() => onDelete(post)}>Delete</Button>
        </div>
      </div>
    </Card>
  );
}

function ReportCard({ report }) {
  const { data, lookups, update, toast } = useAdmin();
  const post = data.posts.find((p) => p.id === report.targetId);
  const author = post ? lookups.member[post.authorId] : null;
  const close = (status, msg) => { update("reports", report.id, { status }); toast(msg, "info"); };
  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600"><Flag size={17} /></span>
          <div><div className="font-extrabold">{report.reason}</div><div className="text-xs text-theme-ink-muted">{report.count} report{report.count > 1 ? "s" : ""} on a {report.targetType} · first by {lookups.member[report.reporterId]?.name} · {timeAgo(report.createdAt)}</div></div>
        </div>
        <StatusBadge status={report.status} />
      </div>
      <blockquote className="mt-3 rounded-xl border-l-4 border-theme-accent bg-theme-accent-soft/50 px-3 py-2 text-sm">“{report.excerpt}”</blockquote>
      {author && <div className="mt-2 text-xs text-theme-ink-muted">Author: <b className="text-theme-ink">{author.name}</b> ({author.status}) · {lookups.community[post.communityId]?.name}</div>}
      {report.status === "open" && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" tone="outline" icon={Check} onClick={() => close("kept", "Report dismissed, content kept")}>Keep content</Button>
          <Button size="sm" tone="danger-outline" icon={EyeOff} onClick={() => { if (post) update("posts", post.id, { status: "hidden" }); close("removed", "Content removed"); }}>Remove content</Button>
          {author && author.status === "active" && <Button size="sm" tone="outline" icon={PauseCircle} onClick={() => { if (post) update("posts", post.id, { status: "hidden" }); update("members", author.id, { status: "suspended" }); close("removed", `Removed and ${author.name} suspended`); }}>Remove & suspend</Button>}
          {author && author.status !== "blocked" && <Button size="sm" tone="danger" icon={Ban} onClick={() => { if (post) update("posts", post.id, { status: "hidden" }); update("members", author.id, { status: "blocked" }); close("removed", `Removed and ${author.name} blocked`); }}>Remove & block</Button>}
        </div>
      )}
    </Card>
  );
}

export default function Posts() {
  const { data, remove, toast } = useAdmin();
  const [tab, setTab] = useTab("all");
  const [q, setQ] = useState("");
  const [community, setCommunity] = useState("all");
  const [deleting, setDeleting] = useState(null);

  const openReports = data.reports.filter((r) => r.status === "open");
  const posts = useMemo(() => {
    const filter = { all: () => true, pending: (p) => p.status === "pending", hidden: (p) => p.status === "hidden" }[tab] || (() => true);
    return data.posts
      .filter((p) => filter(p) && (community === "all" || p.communityId === community) && p.text.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.posts, tab, community, q]);

  return (
    <>
      <PageHeader title="Posts & Discussions" sub="Approve posts from new members, handle reports and keep communities safe." />
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["all", "All posts", data.posts.length], ["pending", "Awaiting approval", data.posts.filter((p) => p.status === "pending").length], ["reports", "Reported", openReports.length], ["hidden", "Hidden"]]} />
      {tab === "reports" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.reports.length ? [...data.reports].sort((a, b) => (a.status === "open" ? -1 : 1) - (b.status === "open" ? -1 : 1)).map((r) => <ReportCard key={r.id} report={r} />) : <EmptyState text="No reports." />}
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-3">
            <SearchInput value={q} onChange={setQ} placeholder="Search post text" className="w-full sm:w-auto sm:min-w-[220px] sm:flex-1" />
            <Select value={community} onChange={setCommunity} options={[["all", "All communities"], ...data.communities.map((c) => [c.id, c.name])]} className="w-full sm:w-60" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {posts.map((p) => <PostCard key={p.id} post={p} onDelete={setDeleting} />)}
          </div>
          {!posts.length && <Card><EmptyState text="No posts here." /></Card>}
        </>
      )}
      <ConfirmDialog open={Boolean(deleting)} title="Delete post?" message="The post and its comments are removed for everyone. This cannot be undone." confirmLabel="Delete" onClose={() => setDeleting(null)} onConfirm={() => { remove("posts", deleting.id); toast("Post deleted", "info"); setDeleting(null); }} />
    </>
  );
}
