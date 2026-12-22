import { useState } from "react";
import { Ban, Check, Coins, Gift, Pause, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Button, Card, ConfirmDialog, DataTable, Field, Modal, PageHeader, RowMenu, Select, StatCard, StatusBadge, Tabs, UserCell } from "../components/ui";
import { fmtNum, randomCode, timeAgo } from "../utils/format";
import { useForm, useTab } from "../utils/hooks";
import { CoinAdjustModal } from "./Members";

function RewardForm({ initial, onClose }) {
  const { create, update, toast } = useAdmin();
  const editing = Boolean(initial?.id);
  const [form, set] = useForm({ title: initial?.title || "", costCoins: initial?.costCoins ?? 500, stock: initial?.stock ?? 100, status: initial?.status || "active" });
  const save = () => {
    if (!form.title.trim()) return toast("Enter a reward name", "error");
    if (Number(form.costCoins) <= 0) return toast("Cost must be above 0", "error");
    const payload = { ...form, title: form.title.trim(), costCoins: Number(form.costCoins), stock: Number(form.stock) };
    if (editing) update("rewards", initial.id, payload);
    else create("rewards", { ...payload, redeemed: 0 }, "rw");
    toast(editing ? "Reward updated" : "Reward added to the catalogue");
    onClose();
  };
  return (
    <Modal open onClose={onClose} size="sm" title={editing ? "Edit reward" : "Add reward"} footer={<><Button tone="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></>}>
      <div className="space-y-4">
        <Field label="Reward"><input className="input" value={form.title} onChange={set("title")} maxLength={80} placeholder="e.g. ₹100 off protein packs" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Cost (coins)"><input type="number" className="input" value={form.costCoins} onChange={set("costCoins")} /></Field>
          <Field label="Stock"><input type="number" className="input" value={form.stock} onChange={set("stock")} /></Field>
        </div>
        <Field label="Status"><Select value={form.status} onChange={set("status")} options={[["active", "Active"], ["paused", "Paused"]]} /></Field>
      </div>
    </Modal>
  );
}

export default function Rewards() {
  const { data, lookups, update, remove, toast } = useAdmin();
  const [tab, setTab] = useTab("catalogue");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [adjustFor, setAdjustFor] = useState("");
  const [adjusting, setAdjusting] = useState(null);
  const coinsInWallets = data.members.reduce((s, m) => s + m.coins, 0);
  const redeemedTotal = data.rewards.reduce((s, r) => s + r.redeemed * r.costCoins, 0);

  const catalogue = [
    { key: "title", label: "Reward", sortable: true, render: (r) => <span className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-theme-accent-soft text-theme-accent"><Gift size={17} /></span><b>{r.title}</b></span> },
    { key: "costCoins", label: "Cost", sortable: true, render: (r) => <span className="flex items-center gap-1 font-bold"><Coins size={14} className="text-theme-accent-gold" />{fmtNum(r.costCoins)}</span> },
    { key: "stock", label: "Stock", sortable: true, render: (r) => (r.stock === 0 ? <span className="font-bold text-red-600">Out of stock</span> : fmtNum(r.stock)) },
    { key: "redeemed", label: "Redeemed", sortable: true, render: (r) => fmtNum(r.redeemed) },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "a", label: "", className: "text-right", render: (r) => (
      <RowMenu items={[
        { label: "Edit", icon: Pencil, onClick: () => setEditing(r) },
        r.status === "active" ? { label: "Pause", icon: Pause, onClick: () => { update("rewards", r.id, { status: "paused" }); toast("Reward paused", "info"); } } : { label: "Activate", icon: Play, onClick: () => { update("rewards", r.id, { status: "active" }); toast("Reward active"); } },
        { label: "Delete", icon: Trash2, danger: true, onClick: () => setDeleting(r) },
      ]} />
    ) },
  ];

  const redemptionCols = [
    { key: "userId", label: "Member", render: (r) => <UserCell user={lookups.member[r.userId]} /> },
    { key: "rewardId", label: "Reward", render: (r) => <b>{lookups.reward[r.rewardId]?.title}</b> },
    { key: "coupon", label: "Coupon / code", render: (r) => (r.coupon ? <span className="font-mono font-bold">{r.coupon}</span> : <span className="text-theme-ink-muted">Not issued</span>) },
    { key: "createdAt", label: "Requested", render: (r) => timeAgo(r.createdAt) },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "a", label: "", className: "text-right", render: (r) => r.status === "pending" && (
      <span className="inline-flex gap-1.5">
        <Button size="sm" icon={Check} onClick={() => { update("redemptions", r.id, { status: "issued", issuedAt: new Date().toISOString(), coupon: `EPC-${randomCode(4)}-${randomCode(4)}` }); toast("Code issued; the member is notified"); }}>Issue code</Button>
        <Button size="sm" tone="danger-outline" icon={Ban} onClick={() => { update("redemptions", r.id, { status: "cancelled", cancelledAt: new Date().toISOString() }); const reward = lookups.reward[r.rewardId]; if (reward) update("members", r.userId, (m) => ({ coins: m.coins + reward.costCoins })); toast("Cancelled; coins returned", "info"); }}>Cancel</Button>
      </span>
    ) },
  ];

  const ledgerCols = [
    { key: "userId", label: "Member", render: (c) => <UserCell user={lookups.member[c.userId]} /> },
    { key: "amount", label: "Coins", sortable: true, render: (c) => <b className={c.amount > 0 ? "text-[#3f9a17]" : "text-red-600"}>{c.amount > 0 ? "+" : ""}{fmtNum(c.amount)}</b> },
    { key: "reason", label: "Reason" },
    { key: "by", label: "By" },
    { key: "createdAt", label: "When", render: (c) => timeAgo(c.createdAt) },
  ];

  return (
    <>
      <PageHeader title="Rewards" highlight="& Coins" sub="The reward catalogue, redemption requests and manual coin adjustments." actions={tab === "catalogue" && <Button icon={Plus} onClick={() => setEditing({})}>Add Reward</Button>} />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Coins} value={fmtNum(coinsInWallets)} label="Coins in member wallets (sample)" tone="orange" />
        <StatCard icon={Gift} value={fmtNum(data.rewards.reduce((s, r) => s + r.redeemed, 0))} label="Rewards redeemed" tone="green" />
        <StatCard icon={Coins} value={fmtNum(redeemedTotal)} label="Coins spent on rewards" tone="purple" />
      </div>
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["catalogue", "Catalogue", data.rewards.length], ["redemptions", "Redemptions", data.redemptions.filter((r) => r.status === "pending").length], ["ledger", "Coin adjustments"]]} />
      {tab === "catalogue" && <Card><DataTable columns={catalogue} rows={data.rewards} /></Card>}
      {tab === "redemptions" && <Card><DataTable columns={redemptionCols} rows={[...data.redemptions].sort((a, b) => (a.status === "pending" ? -1 : 1) - (b.status === "pending" ? -1 : 1))} empty="No redemptions yet." /></Card>}
      {tab === "ledger" && (
        <Card>
          <div className="flex flex-wrap items-end gap-3 p-4">
            <Field label="Adjust a member's coins" className="min-w-[260px] flex-1"><Select value={adjustFor} onChange={setAdjustFor} options={[["", "Choose a member…"], ...data.members.map((m) => [m.id, `${m.name} · ${fmtNum(m.coins)} coins`])]} /></Field>
            <Button icon={Coins} disabled={!adjustFor} onClick={() => setAdjusting(adjustFor)}>Adjust coins</Button>
          </div>
          <DataTable columns={ledgerCols} rows={data.coinAdjustments} empty="No manual adjustments." />
        </Card>
      )}
      {editing && <RewardForm initial={editing} onClose={() => setEditing(null)} />}
      {adjusting && <CoinAdjustModal member={data.members.find((m) => m.id === adjusting)} onClose={() => setAdjusting(null)} />}
      <ConfirmDialog open={Boolean(deleting)} title="Delete reward?" message={`“${deleting?.title}” will be removed from the catalogue. Codes already issued still work.`} confirmLabel="Delete" onClose={() => setDeleting(null)} onConfirm={() => { remove("rewards", deleting.id); toast("Reward deleted", "info"); setDeleting(null); }} />
    </>
  );
}
