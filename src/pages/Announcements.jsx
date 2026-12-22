import { useState } from "react";
import { Bell, Megaphone, Plus, Send, Smartphone, Trash2 } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Badge, Button, Card, ConfirmDialog, EmptyState, Field, Modal, PageHeader, Select, StatusBadge } from "../components/ui";
import { fmtDate, fmtNum, timeAgo, toLocalInput } from "../utils/format";
import { useForm } from "../utils/hooks";

export function useAudiences() {
  const { data } = useAdmin();
  const options = [
    ["all", "All Protein Club members", data.settings.metrics.registeredMembers],
    ...data.communities.map((c) => [`community:${c.id}`, `Community · ${c.name}`, c.members]),
    ...data.challenges.filter((c) => c.status === "live").map((c) => [`challenge:${c.id}`, `Challenge · ${c.title}`, c.participants]),
    ["families", "Family game players", data.families.length],
  ];
  return { options, label: (v) => options.find((o) => o[0] === v)?.[1] || v, reach: (v) => options.find((o) => o[0] === v)?.[2] || 0 };
}

export function AnnouncementForm({ open, onClose }) {
  const { create, log, toast } = useAdmin();
  const aud = useAudiences();
  const [form, set, setForm] = useForm({ title: "", message: "", audience: "all", push: true, inApp: true, when: "now", sendAt: toLocalInput(new Date(Date.now() + 3600e3).toISOString()) });
  const send = () => {
    if (!form.title.trim() || !form.message.trim()) return toast("Add a title and a message", "error");
    if (!form.push && !form.inApp) return toast("Pick at least one channel", "error");
    const now = form.when === "now";
    create("announcements", {
      title: form.title.trim(), message: form.message.trim(), audience: form.audience,
      channels: [form.push && "push", form.inApp && "in-app"].filter(Boolean),
      status: now ? "sent" : "scheduled", sendAt: now ? new Date().toISOString() : new Date(form.sendAt).toISOString(), reach: aud.reach(form.audience),
    }, "an");
    if (now) log("announcement", "Announcement sent", `“${form.title.trim()}” to ${aud.label(form.audience)}`);
    toast(now ? `Sent to ${fmtNum(aud.reach(form.audience))} members` : "Announcement scheduled");
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="Send announcement" sub="Goes out as a push notification and/or a card in the app's notifications." footer={<><Button tone="outline" onClick={onClose}>Cancel</Button><Button icon={Send} onClick={send}>{form.when === "now" ? "Send now" : "Schedule"}</Button></>}>
      <div className="grid gap-4">
        <Field label="Title"><input className="input" value={form.title} onChange={set("title")} maxLength={60} placeholder="e.g. Day 7 is live!" /></Field>
        <Field label="Message" hint={`${form.message.length} / 240`}><textarea className="input min-h-[90px]" value={form.message} onChange={set("message")} maxLength={240} /></Field>
        <Field label="Audience" hint={`About ${fmtNum(aud.reach(form.audience))} people`}><Select value={form.audience} onChange={set("audience")} options={aud.options.map(([v, l]) => [v, l])} /></Field>
        <div className="flex flex-wrap gap-5">
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.push} onChange={set("push")} className="h-4 w-4 accent-[#006B63]" />Push notification</label>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.inApp} onChange={set("inApp")} className="h-4 w-4 accent-[#006B63]" />In-app notification</label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="When"><Select value={form.when} onChange={(v) => setForm((f) => ({ ...f, when: v }))} options={[["now", "Send now"], ["later", "Schedule"]]} /></Field>
          {form.when === "later" && <Field label="Send at"><input type="datetime-local" className="input" value={form.sendAt} onChange={set("sendAt")} /></Field>}
        </div>
        <div className="rounded-2xl bg-theme-ink p-4 text-white">
          <div className="flex items-center gap-2 text-xs text-white/60"><Smartphone size={13} />Preview</div>
          <div className="mt-2 rounded-xl bg-white/10 p-3"><div className="text-sm font-extrabold">{form.title || "Title"}</div><div className="text-xs text-white/80">{form.message || "Your message"}</div></div>
        </div>
      </div>
    </Modal>
  );
}

export default function Announcements() {
  const { data, remove, toast } = useAdmin();
  const aud = useAudiences();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const list = [...data.announcements].sort((a, b) => new Date(b.sendAt) - new Date(a.sendAt));
  return (
    <>
      <PageHeader title="Announcements" sub="Push and in-app messages to all members, a community, a challenge or family players." actions={<Button icon={Megaphone} onClick={() => setOpen(true)}>Send Announcement</Button>} />
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((a) => (
          <Card key={a.id} className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-theme-accent-soft text-theme-accent"><Bell size={18} /></span><div><div className="font-extrabold">{a.title}</div><div className="text-xs text-theme-ink-muted">{a.status === "sent" ? `Sent ${timeAgo(a.sendAt)}` : `Scheduled for ${fmtDate(a.sendAt, true)}`}</div></div></div>
              <StatusBadge status={a.status} />
            </div>
            <p className="mt-3 text-sm">{a.message}</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2"><Badge tone="teal">{aud.label(a.audience)}</Badge>{a.channels.map((c) => <Badge key={c} tone="gray">{c}</Badge>)}<Badge tone="blue">{fmtNum(a.reach)} people</Badge></div>
              {a.status === "scheduled" && <Button size="sm" tone="danger-outline" icon={Trash2} onClick={() => setDeleting(a)}>Cancel</Button>}
            </div>
          </Card>
        ))}
      </div>
      {!list.length && <Card><EmptyState text="No announcements yet." icon={Plus} /></Card>}
      {open && <AnnouncementForm open onClose={() => setOpen(false)} />}
      <ConfirmDialog open={Boolean(deleting)} title="Cancel scheduled announcement?" message={`“${deleting?.title}” will not be sent.`} confirmLabel="Cancel it" onClose={() => setDeleting(null)} onConfirm={() => { remove("announcements", deleting.id); toast("Announcement cancelled", "info"); setDeleting(null); }} />
    </>
  );
}
