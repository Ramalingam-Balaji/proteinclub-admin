import { useMemo, useState } from "react";
import { Ban, Check, Coins, Download, Eye, PauseCircle, PlayCircle, ShieldCheck } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Avatar, Badge, Button, Card, DataTable, Field, Modal, PageHeader, RowMenu, SearchInput, Select, StatusBadge, Tabs, UserCell } from "../components/ui";
import { downloadCsv, fmtDate, fmtNum, timeAgo } from "../utils/format";
import { useTab } from "../utils/hooks";

export function CoinAdjustModal({ member, onClose }) {
  const { update, create, toast, session } = useAdmin();
  const [amount, setAmount] = useState(100);
  const [reason, setReason] = useState("");
  if (!member) return null;
  const save = () => {
    const n = Number(amount);
    if (!n) return toast("Enter a non-zero amount", "error");
    if (!reason.trim()) return toast("A reason is required for the coin ledger", "error");
    if (member.coins + n < 0) return toast("Balance cannot go below 0", "error");
    update("members", member.id, (m) => ({ coins: m.coins + n }));
    create("coinAdjustments", { userId: member.id, amount: n, reason: reason.trim(), by: session?.name || "Admin" }, "ca");
    toast(`${n > 0 ? "Added" : "Removed"} ${Math.abs(n)} coins`);
    onClose();
  };
  return (
    <Modal open onClose={onClose} title="Adjust coins" sub={`${member.name} · balance ${fmtNum(member.coins)} coins`} size="sm" footer={<><Button tone="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>Save adjustment</Button></>}>
      <div className="space-y-4">
        <Field label="Amount (use a minus sign to remove coins)"><input type="number" className="input" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
        <Field label="Reason (shown in the member's coin history)"><input className="input" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={120} placeholder="e.g. Event volunteer bonus" /></Field>
      </div>
    </Modal>
  );
}

function MemberDrawer({ member, onClose, onAdjust }) {
  const { data, lookups } = useAdmin();
  if (!member) return null;
  const family = data.families.find((f) => f.ownerId === member.id);
  const orders = data.kitOrders.filter((o) => o.userId === member.id);
  const subs = data.submissions.filter((s) => s.userId === member.id);
  const ledger = data.coinAdjustments.filter((c) => c.userId === member.id);
  const Stat = ({ label, value }) => <div className="rounded-xl bg-theme-surface-alt p-3"><div className="text-lg font-extrabold">{value}</div><div className="text-xs text-theme-ink-muted">{label}</div></div>;
  return (
    <Modal open onClose={onClose} size="lg" title="Member profile" footer={<><Button tone="outline" icon={Coins} onClick={onAdjust}>Adjust coins</Button><Button onClick={onClose}>Done</Button></>}>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={member.name} avatar={member.avatar} size={64} />
        <div className="flex-1">
          <div className="text-xl font-extrabold">{member.name}</div>
          <div className="text-sm text-theme-ink-muted">{member.phone} · {member.city} · joined {fmtDate(member.joinedAt)}</div>
          <div className="mt-1 flex gap-2"><StatusBadge status={member.status} /><Badge tone={member.role === "leader" ? "orange" : "teal"}>{member.role}</Badge></div>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Daily goal" value={`${member.targetG} g`} />
        <Stat label="Goal" value={member.goal} />
        <Stat label="Streak" value={`${member.streak} days`} />
        <Stat label="Coins" value={fmtNum(member.coins)} />
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <h4 className="mb-2 text-sm font-extrabold">Communities</h4>
          {member.communityIds.length ? member.communityIds.map((id) => <div key={id} className="py-1 text-sm">{lookups.community[id]?.name}</div>) : <p className="text-sm text-theme-ink-muted">None</p>}
          <h4 className="mb-2 mt-4 text-sm font-extrabold">Family game</h4>
          {family ? <p className="text-sm">{family.name} · day {family.currentDay} of 21 · score {family.score}%</p> : <p className="text-sm text-theme-ink-muted">Not playing</p>}
        </div>
        <div>
          <h4 className="mb-2 text-sm font-extrabold">Kit orders</h4>
          {orders.length ? orders.map((o) => <div key={o.id} className="flex justify-between py-1 text-sm"><span>{o.number} · {o.currency}{o.pricing?.total}</span><StatusBadge status={o.status} /></div>) : <p className="text-sm text-theme-ink-muted">No orders</p>}
          <h4 className="mb-2 mt-4 text-sm font-extrabold">Recent assignment submissions</h4>
          {subs.length ? subs.map((s) => <div key={s.id} className="flex justify-between py-1 text-sm"><span>Day {s.dayNo} · {lookups.challenge[s.challengeId]?.title}</span><StatusBadge status={s.status} /></div>) : <p className="text-sm text-theme-ink-muted">None</p>}
        </div>
      </div>
      {ledger.length > 0 && (
        <>
          <h4 className="mb-2 mt-5 text-sm font-extrabold">Manual coin adjustments</h4>
          {ledger.map((l) => <div key={l.id} className="flex justify-between border-b border-theme-border py-1.5 text-sm last:border-0"><span>{l.reason} <span className="text-theme-ink-muted">· {l.by} · {timeAgo(l.createdAt)}</span></span><b className={l.amount > 0 ? "text-[#3f9a17]" : "text-red-600"}>{l.amount > 0 ? "+" : ""}{l.amount}</b></div>)}
        </>
      )}
    </Modal>
  );
}

export default function Members() {
  const { data, lookups, update, toast } = useAdmin();
  const [tab, setTab] = useTab("all");
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [community, setCommunity] = useState("all");
  const [viewing, setViewing] = useState(null);
  const [adjusting, setAdjusting] = useState(null);

  const count = (s) => data.members.filter((m) => m.status === s).length;
  const rows = useMemo(() => {
    const s = q.toLowerCase();
    return data.members.filter(
      (m) => (tab === "all" || m.status === tab) && (role === "all" || m.role === role) && (community === "all" || m.communityIds.includes(community)) && (m.name.toLowerCase().includes(s) || m.phone.includes(s) || m.city.toLowerCase().includes(s))
    );
  }, [data.members, tab, role, community, q]);

  const setStatus = (m, status, msg) => { update("members", m.id, { status }); toast(msg, status === "active" ? "success" : "info"); };
  const live = (m) => data.members.find((x) => x.id === m?.id);

  const columns = [
    { key: "name", label: "Member", sortable: true, render: (m) => <UserCell user={m} /> },
    { key: "city", label: "City", sortable: true },
    { key: "goal", label: "Goal", render: (m) => <span>{m.goal}<span className="block text-xs text-theme-ink-muted">{m.targetG} g/day</span></span> },
    { key: "communityIds", label: "Communities", render: (m) => <span className="text-sm">{m.communityIds.map((id) => lookups.community[id]?.name).filter(Boolean).join(", ") || "—"}</span> },
    { key: "coins", label: "Coins", sortable: true, render: (m) => <b>{fmtNum(m.coins)}</b> },
    { key: "streak", label: "Streak", sortable: true, render: (m) => `${m.streak}d` },
    { key: "role", label: "Role", render: (m) => <Badge tone={m.role === "leader" ? "orange" : "teal"}>{m.role}</Badge> },
    { key: "status", label: "Status", render: (m) => <StatusBadge status={m.status} /> },
    { key: "a", label: "", className: "text-right", render: (m) => (
      <RowMenu items={[
        { label: "View profile", icon: Eye, onClick: () => setViewing(m) },
        m.status === "pending" && { label: "Approve", icon: Check, onClick: () => setStatus(m, "active", `${m.name} approved`) },
        { label: "Adjust coins", icon: Coins, onClick: () => setAdjusting(m) },
        { label: m.role === "leader" ? "Remove leader role" : "Make leader", icon: ShieldCheck, onClick: () => { update("members", m.id, { role: m.role === "leader" ? "member" : "leader" }); toast("Role updated"); } },
        m.status === "active" && { label: "Suspend", icon: PauseCircle, onClick: () => setStatus(m, "suspended", `${m.name} suspended`) },
        (m.status === "suspended" || m.status === "blocked") && { label: "Reactivate", icon: PlayCircle, onClick: () => setStatus(m, "active", `${m.name} reactivated`) },
        m.status !== "blocked" && { label: "Block", icon: Ban, danger: true, onClick: () => setStatus(m, "blocked", `${m.name} blocked`) },
      ]} />
    ) },
  ];

  const exportCsv = () =>
    downloadCsv("protein-club-members.csv", rows.map((m) => ({ name: m.name, phone: m.phone, city: m.city, goal: m.goal, target_g: m.targetG, role: m.role, status: m.status, coins: m.coins, streak: m.streak, joined: fmtDate(m.joinedAt) })));

  return (
    <>
      <PageHeader title="Members" sub={`${fmtNum(data.settings.metrics.registeredMembers)} registered members · ${data.members.length} shown in this sample`} actions={<Button tone="outline" icon={Download} onClick={exportCsv}>Export CSV</Button>} />
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["all", "All", data.members.length], ["active", "Active", count("active")], ["pending", "Pending", count("pending")], ["suspended", "Suspended", count("suspended")], ["blocked", "Blocked", count("blocked")]]} />
      <Card>
        <div className="flex flex-wrap gap-3 p-4">
          <SearchInput value={q} onChange={setQ} placeholder="Search name, phone or city" className="w-full sm:w-auto sm:min-w-[220px] sm:flex-1" />
          <Select value={role} onChange={setRole} options={[["all", "All roles"], ["member", "Members"], ["leader", "Leaders"]]} className="w-full sm:w-40" />
          <Select value={community} onChange={setCommunity} options={[["all", "All communities"], ...data.communities.map((c) => [c.id, c.name])]} className="w-full sm:w-60" />
        </div>
        <DataTable columns={columns} rows={rows} onRowClick={setViewing} empty="No members match." />
      </Card>
      {viewing && <MemberDrawer member={live(viewing)} onClose={() => setViewing(null)} onAdjust={() => setAdjusting(live(viewing))} />}
      {adjusting && <CoinAdjustModal member={live(adjusting)} onClose={() => setAdjusting(null)} />}
    </>
  );
}
