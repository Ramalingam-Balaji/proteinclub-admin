import { useState } from "react";
import { Coins, RotateCcw, Save, Shield, Trash2, UserPlus, Wrench } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Button, Card, ConfirmDialog, Field, PageHeader, Select, Tabs } from "../components/ui";
import { useTab } from "../utils/hooks";
import { newId } from "../store/AdminStore";

const COIN_FIELDS = [
  ["challengeDay", "Default coins per challenge day", "Each challenge can override this"],
  ["family3", "Family game: 3-day streak"],
  ["family7", "Family game: 7-day streak"],
  ["family14", "Family game: 14-day streak"],
  ["family21", "Family game: day 21 Family Champion"],
  ["dailyTarget", "Meet the daily protein target", "Proposed"],
  ["firstPost", "First post in a community", "Proposed"],
  ["eventAttend", "Attend an event", "Proposed"],
];

function CoinRules() {
  const { data, setSettings, toast } = useAdmin();
  const [rules, setRules] = useState(data.settings.coinRules);
  return (
    <Card className="p-5">
      <h3 className="flex items-center gap-2 text-lg font-extrabold"><Coins size={20} className="text-theme-accent-gold" />Coin rules</h3>
      <p className="mt-1 text-sm text-theme-ink-muted">How many coins the server awards for each event. Changes apply to new awards only.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {COIN_FIELDS.map(([k, l, hint]) => (
          <Field key={k} label={l} hint={hint}><input type="number" min="0" className="input" value={rules[k]} onChange={(e) => setRules((r) => ({ ...r, [k]: Number(e.target.value) }))} /></Field>
        ))}
      </div>
      <Button className="mt-5" icon={Save} onClick={() => { setSettings("coinRules", rules); toast("Coin rules saved"); }}>Save coin rules</Button>
    </Card>
  );
}

function Moderation() {
  const { data, setSettings, toast } = useAdmin();
  const [mod, setMod] = useState(data.settings.moderation);
  return (
    <Card className="p-5">
      <h3 className="flex items-center gap-2 text-lg font-extrabold"><Shield size={20} className="text-theme-primary" />Moderation</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Hide a post automatically after this many reports"><input type="number" min="1" className="input" value={mod.autoHideReports} onChange={(e) => setMod((m) => ({ ...m, autoHideReports: Number(e.target.value) }))} /></Field>
        <Field label="Posts that need approval"><Select value={mod.postsNeedApproval} onChange={(v) => setMod((m) => ({ ...m, postsNeedApproval: v }))} options={[["none", "None"], ["new-members", "From members in their first 7 days"], ["all", "All posts"]]} /></Field>
        <Field label="Blocked words (comma separated)" className="sm:col-span-2" hint="Posts with these words go to the approval queue."><textarea className="input min-h-[70px]" value={mod.bannedWords} onChange={(e) => setMod((m) => ({ ...m, bannedWords: e.target.value }))} /></Field>
      </div>
      <Button className="mt-5" icon={Save} onClick={() => { setSettings("moderation", mod); toast("Moderation settings saved"); }}>Save</Button>
    </Card>
  );
}

function General() {
  const { data, setSettings, toast, resetData } = useAdmin();
  const [g, setG] = useState(data.settings.general);
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="space-y-5">
      <Card className="p-5">
        <h3 className="flex items-center gap-2 text-lg font-extrabold"><Wrench size={20} className="text-theme-primary" />General</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="Module name"><input className="input" value={g.clubName} onChange={(e) => setG((x) => ({ ...x, clubName: e.target.value }))} /></Field>
          <Field label="Support phone"><input className="input" value={g.supportPhone} onChange={(e) => setG((x) => ({ ...x, supportPhone: e.target.value }))} /></Field>
          <Field label="Default time zone" hint="Challenge days roll over at each member's own midnight."><Select value={g.timezone} onChange={(v) => setG((x) => ({ ...x, timezone: v }))} options={["Asia/Kolkata", "Asia/Dubai", "Asia/Singapore", "Europe/London", "America/New_York"]} /></Field>
        </div>
        <Button className="mt-5" icon={Save} onClick={() => { setSettings("general", g); toast("Saved"); }}>Save</Button>
      </Card>
      <Card className="border-red-200 p-5">
        <h3 className="text-lg font-extrabold text-red-600">Sample data</h3>
        <p className="mt-1 text-sm text-theme-ink-muted">The panel keeps your changes in this browser until the backend APIs are connected. Reset brings back the original sample data.</p>
        <Button className="mt-4" tone="danger-outline" icon={RotateCcw} onClick={() => setConfirm(true)}>Reset sample data</Button>
      </Card>
      <ConfirmDialog open={confirm} title="Reset all data?" message="Every change made in this browser is lost." confirmLabel="Reset" onClose={() => setConfirm(false)} onConfirm={() => { resetData(); setConfirm(false); toast("Sample data restored", "info"); }} />
    </div>
  );
}

function Admins() {
  const { data, setSettings, toast } = useAdmin();
  const [form, setForm] = useState({ name: "", email: "", role: "Moderator" });
  const admins = data.settings.admins;
  const add = () => {
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) return toast("Enter a name and a valid email", "error");
    setSettings("admins", [...admins, { id: newId("ad"), ...form }]);
    setForm({ name: "", email: "", role: "Moderator" });
    toast("Admin invited");
  };
  return (
    <Card className="p-5">
      <h3 className="flex items-center gap-2 text-lg font-extrabold"><UserPlus size={20} className="text-theme-primary" />Admin team</h3>
      <p className="mt-1 text-sm text-theme-ink-muted">Super Admin: everything. Moderator: posts, reports, members, submissions. Content: challenges, events, resources, announcements.</p>
      <div className="mt-4 divide-y divide-theme-border rounded-xl border border-theme-border">
        {admins.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="min-w-[180px] flex-1"><b className="block">{a.name}</b><span className="break-all text-sm text-theme-ink-muted">{a.email}</span></div>
            <Select value={a.role} className="w-full sm:w-40" onChange={(v) => { setSettings("admins", admins.map((x) => (x.id === a.id ? { ...x, role: v } : x))); toast("Role updated"); }} options={["Super Admin", "Moderator", "Content"]} />
            <Button tone="danger-outline" size="sm" icon={Trash2} disabled={a.role === "Super Admin" && admins.filter((x) => x.role === "Super Admin").length === 1} onClick={() => { setSettings("admins", admins.filter((x) => x.id !== a.id)); toast("Admin removed", "info"); }}>Remove</Button>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_160px_auto]">
        <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        <input className="input" placeholder="Email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
        <Select value={form.role} onChange={(v) => setForm((f) => ({ ...f, role: v }))} options={["Super Admin", "Moderator", "Content"]} />
        <Button icon={UserPlus} onClick={add}>Invite</Button>
      </div>
    </Card>
  );
}

export default function Settings() {
  const [tab, setTab] = useTab("coins");
  return (
    <>
      <PageHeader title="Settings" sub="Coin rules, moderation, admin team and general options. Kit price lives under Family Game → Kit offer." />
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["coins", "Coin rules"], ["moderation", "Moderation"], ["admins", "Admin team"], ["general", "General"]]} />
      {tab === "coins" && <CoinRules />}
      {tab === "moderation" && <Moderation />}
      {tab === "admins" && <Admins />}
      {tab === "general" && <General />}
    </>
  );
}
