import { useMemo, useState } from "react";
import { Coins, Download, History, IndianRupee, Package, RotateCcw, ShoppingBag, Users } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Badge, Button, Card, ConfirmDialog, DataTable, Field, Modal, PageHeader, SearchInput, Select, StatCard, StatusBadge, Tabs, UserCell } from "../components/ui";
import { OrderDetail, PAY_LABEL, PAYMENT_METHODS, STATUS_LABEL, ShipModal, fullAddress, money, payTone, revenueOf, useOrderActions } from "../components/orders";
import { downloadCsv, fmtDate, fmtNum, timeAgo } from "../utils/format";
import { useTab } from "../utils/hooks";

// One page for every order a member has placed: family kit orders (paid in ₹)
// and reward redemptions (paid in coins), with a log of every status change.

const DAY = 86400000;
const RANGES = [["7", "Last 7 days"], ["30", "Last 30 days"], ["90", "Last 90 days"], ["all", "All time"], ["custom", "Custom range"]];
const REDEMPTION_LABEL = { pending: "Requested", issued: "Code issued", cancelled: "Cancelled" };
const refundedOf = (o) => (["refund_initiated", "refunded"].includes(o.payment?.status) ? o.pricing?.total || 0 : 0);

// Normalises kit orders and redemptions into one row shape.
function useOrderRows() {
  const { data, lookups } = useAdmin();
  return useMemo(() => {
    const kit = data.kitOrders.map((o) => ({
      id: o.id,
      kind: "kit",
      ref: o.number,
      userId: o.userId,
      customer: lookups.member[o.userId]?.name || o.contact?.name || "—",
      avatar: lookups.member[o.userId]?.avatar,
      phone: o.contact?.phone || lookups.member[o.userId]?.phone || "",
      title: `${o.item?.name || "Family kit"} × ${o.pricing?.quantity || 1}`,
      rupees: o.pricing?.total || 0,
      coins: 0,
      revenue: revenueOf(o),
      refunded: refundedOf(o),
      status: o.status,
      payStatus: o.payment?.status,
      at: o.createdAt,
      raw: o,
    }));
    const reward = data.redemptions.map((r) => {
      const rw = lookups.reward[r.rewardId];
      const m = lookups.member[r.userId];
      return {
        id: r.id,
        kind: "reward",
        ref: `RD-${r.id.toUpperCase()}`,
        userId: r.userId,
        customer: m?.name || "Deleted user",
        avatar: m?.avatar,
        phone: m?.phone || "",
        title: rw?.title || "Deleted reward",
        rupees: 0,
        cost: rw?.costCoins || 0,
        coins: r.status === "cancelled" ? 0 : rw?.costCoins || 0,
        revenue: 0,
        refunded: 0,
        status: r.status,
        payStatus: null,
        at: r.createdAt,
        raw: r,
      };
    });
    return [...kit, ...reward].sort((a, b) => String(b.at).localeCompare(String(a.at)));
  }, [data.kitOrders, data.redemptions, lookups]);
}

// Every status change, newest first. Kit orders carry their own history;
// redemptions have a request time and, once handled, an issued/cancelled time.
function eventsOf(rows) {
  const out = [];
  for (const r of rows) {
    if (r.kind === "kit") {
      const h = r.raw.history || [];
      h.forEach((e, i) => out.push({ id: `${r.id}-${i}`, row: r, status: e.status, label: STATUS_LABEL[e.status] || e.status, prev: i ? STATUS_LABEL[h[i - 1].status] || h[i - 1].status : "", at: e.at }));
    } else {
      out.push({ id: `${r.id}-0`, row: r, status: "pending", label: REDEMPTION_LABEL.pending, prev: "", at: r.at });
      const doneAt = r.raw.issuedAt || r.raw.cancelledAt;
      if (r.status !== "pending" && doneAt) out.push({ id: `${r.id}-1`, row: r, status: r.status, label: REDEMPTION_LABEL[r.status] || r.status, prev: REDEMPTION_LABEL.pending, at: doneAt });
    }
  }
  return out.sort((a, b) => String(b.at).localeCompare(String(a.at)));
}

const OrderCell = ({ r }) => (
  <span className="flex items-center gap-2.5">
    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${r.kind === "kit" ? "bg-theme-surface-alt text-theme-primary" : "bg-theme-accent-soft text-theme-accent"}`}>
      {r.kind === "kit" ? <Package size={16} /> : <Coins size={16} />}
    </span>
    <span className="min-w-0">
      <b className="block">{r.ref}</b>
      <span className="block max-w-[220px] truncate text-xs text-theme-ink-muted">{r.title}</span>
    </span>
  </span>
);

const Amount = ({ r }) =>
  r.kind === "kit" ? (
    <span>
      <b>{money(r.raw, r.rupees)}</b>
      <span className="block text-xs text-theme-ink-muted">{PAYMENT_METHODS[r.raw.payment?.method] || "—"} · <span className={payTone[r.payStatus] === "red" ? "text-red-600" : ""}>{PAY_LABEL[r.payStatus] || r.payStatus}</span></span>
    </span>
  ) : (
    <span>
      <b>{fmtNum(r.cost)} coins</b>
      {r.status === "cancelled" && <span className="block text-xs text-theme-ink-muted">Coins returned</span>}
    </span>
  );

function RedemptionDetail({ row, onClose }) {
  const r = row.raw;
  return (
    <Modal open onClose={onClose} size="sm" title={`Redemption ${row.ref}`} sub={`Requested ${fmtDate(r.createdAt, true)}`} footer={<Button tone="outline" onClick={onClose}>Close</Button>}>
      <div className="mb-3"><StatusBadge status={r.status} /></div>
      <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-sm">
        <dt className="text-theme-ink-muted">Member</dt><dd>{row.customer}{row.phone && <span className="block text-xs text-theme-ink-muted">+91 {row.phone}</span>}</dd>
        <dt className="text-theme-ink-muted">Reward</dt><dd>{row.title}</dd>
        <dt className="text-theme-ink-muted">Coins</dt><dd>{fmtNum(row.cost)}{r.status === "cancelled" && " (returned)"}</dd>
        <dt className="text-theme-ink-muted">Code</dt><dd className="font-mono text-xs">{r.coupon || "—"}</dd>
        {r.issuedAt && <><dt className="text-theme-ink-muted">Issued</dt><dd>{fmtDate(r.issuedAt, true)}</dd></>}
        {r.cancelledAt && <><dt className="text-theme-ink-muted">Cancelled</dt><dd>{fmtDate(r.cancelledAt, true)}</dd></>}
      </dl>
      {r.status === "pending" && <p className="mt-4 text-xs text-theme-ink-muted">Issue or cancel it under Rewards & Coins → Redemptions.</p>}
    </Modal>
  );
}

function AllOrders({ rows, onOpen }) {
  const columns = [
    { key: "ref", label: "Order", sortable: true, render: (r) => <OrderCell r={r} /> },
    { key: "customer", label: "Customer", sortable: true, render: (r) => <UserCell user={{ name: r.customer, avatar: r.avatar }} sub={r.phone ? `+91 ${r.phone}` : false} /> },
    { key: "kind", label: "Type", render: (r) => <Badge tone={r.kind === "kit" ? "teal" : "orange"}>{r.kind === "kit" ? "Family kit" : "Reward"}</Badge> },
    { key: "rupees", label: "Amount", sortable: true, render: (r) => <Amount r={r} /> },
    { key: "at", label: "Placed", sortable: true, render: (r) => <span className="text-sm">{fmtDate(r.at, true)}<span className="block text-xs text-theme-ink-muted">{timeAgo(r.at)}</span></span> },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];
  return <DataTable columns={columns} rows={rows} empty="No orders match these filters." onRowClick={onOpen} pageSize={15} />;
}

function StatusLog({ rows, onOpen }) {
  const events = useMemo(() => eventsOf(rows), [rows]);
  const columns = [
    { key: "at", label: "When", render: (e) => <span className="text-sm">{fmtDate(e.at, true)}<span className="block text-xs text-theme-ink-muted">{timeAgo(e.at)}</span></span> },
    { key: "ref", label: "Order", render: (e) => <OrderCell r={e.row} /> },
    { key: "customer", label: "Customer", render: (e) => <span className="font-semibold">{e.row.customer}</span> },
    { key: "change", label: "Change", render: (e) => (
      <span className="flex flex-wrap items-center gap-1.5 text-sm">
        {e.prev && <><span className="text-theme-ink-muted">{e.prev}</span><span className="text-theme-ink-muted">→</span></>}
        <StatusBadge status={e.status === "placed" ? "created" : e.status} />
        {e.status === "placed" && <span className="text-theme-ink-muted">Order placed</span>}
      </span>
    ) },
  ];
  return <DataTable columns={columns} rows={events} empty="No status changes in this period." onRowClick={(e) => onOpen(e.row)} pageSize={20} />;
}

function ByCustomer({ rows, onPick }) {
  const customers = useMemo(() => {
    const map = new Map();
    for (const r of rows) {
      const key = r.userId || r.phone;
      const c = map.get(key) || { id: key, userId: r.userId, customer: r.customer, avatar: r.avatar, phone: r.phone, orders: 0, kits: 0, rewards: 0, spent: 0, refunded: 0, coins: 0, last: r.at };
      c.orders += 1;
      if (r.kind === "kit") c.kits += r.raw.pricing?.quantity || 1;
      else c.rewards += 1;
      c.spent += r.revenue;
      c.refunded += r.refunded;
      c.coins += r.coins;
      if (String(r.at) > String(c.last)) c.last = r.at;
      map.set(key, c);
    }
    return [...map.values()].sort((a, b) => b.spent - a.spent || b.orders - a.orders);
  }, [rows]);
  const columns = [
    { key: "customer", label: "Customer", sortable: true, render: (c) => <UserCell user={{ name: c.customer, avatar: c.avatar }} sub={c.phone ? `+91 ${c.phone}` : false} /> },
    { key: "orders", label: "Orders", sortable: true, render: (c) => <b>{c.orders}</b> },
    { key: "kits", label: "Kits bought", sortable: true },
    { key: "rewards", label: "Rewards redeemed", sortable: true },
    { key: "spent", label: "Spent", sortable: true, render: (c) => <span><b>₹{fmtNum(c.spent)}</b>{c.refunded > 0 && <span className="block text-xs text-red-600">₹{fmtNum(c.refunded)} refunded</span>}</span> },
    { key: "coins", label: "Coins spent", sortable: true, render: (c) => fmtNum(c.coins) },
    { key: "last", label: "Last order", sortable: true, render: (c) => <span className="text-sm">{fmtDate(c.last)}<span className="block text-xs text-theme-ink-muted">{timeAgo(c.last)}</span></span> },
  ];
  return <DataTable columns={columns} rows={customers} empty="No customers in this period." onRowClick={onPick} pageSize={15} />;
}

export default function OrderHistory() {
  const { data } = useAdmin();
  const actions = useOrderActions();
  const [tab, setTab] = useTab("orders");
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [range, setRange] = useState("30");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [open, setOpen] = useState(null); // { kind, id }
  const [shipping, setShipping] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const all = useOrderRows();

  const statusOptions = useMemo(() => {
    const seen = [...new Set(all.filter((r) => kind === "all" || r.kind === kind).map((r) => r.status))];
    return [["all", "All statuses"], ...seen.map((s) => [s, STATUS_LABEL[s] || REDEMPTION_LABEL[s] || s])];
  }, [all, kind]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    let start = -Infinity;
    let end = Infinity;
    if (range === "custom") {
      if (from) start = new Date(`${from}T00:00:00`).getTime();
      if (to) end = new Date(`${to}T23:59:59`).getTime();
    } else if (range !== "all") start = Date.now() - Number(range) * DAY;
    return all.filter((r) => {
      const t = new Date(r.at).getTime();
      if (t < start || t > end) return false;
      if (kind !== "all" && r.kind !== kind) return false;
      if (status !== "all" && r.status !== status) return false;
      if (!term) return true;
      const extra = r.kind === "kit" ? [r.raw.trackingNo, r.raw.address?.city, r.raw.address?.pincode, r.raw.payment?.reference] : [r.raw.coupon];
      return [r.ref, r.customer, r.phone, r.title, ...extra].some((v) => v && String(v).toLowerCase().includes(term));
    });
  }, [all, q, kind, status, range, from, to]);

  const stats = useMemo(() => {
    const revenue = rows.reduce((s, r) => s + r.revenue, 0);
    const paidKits = rows.filter((r) => r.revenue > 0).length;
    return {
      orders: rows.length,
      revenue,
      avg: paidKits ? Math.round(revenue / paidKits) : 0,
      refunded: rows.reduce((s, r) => s + r.refunded, 0),
      coins: rows.reduce((s, r) => s + r.coins, 0),
      customers: new Set(rows.map((r) => r.userId || r.phone)).size,
    };
  }, [rows]);

  const openRow = (r) => setOpen({ kind: r.kind, id: r.id });
  const openedKit = open?.kind === "kit" ? data.kitOrders.find((o) => o.id === open.id) : null;
  const openedReward = open?.kind === "reward" ? all.find((r) => r.kind === "reward" && r.id === open.id) : null;

  const exportCsv = () =>
    downloadCsv(`order-history-${new Date().toISOString().slice(0, 10)}.csv`, rows.map((r) => ({
      order: r.ref,
      type: r.kind === "kit" ? "Family kit" : "Reward",
      placed: fmtDate(r.at, true),
      status: STATUS_LABEL[r.status] || REDEMPTION_LABEL[r.status] || r.status,
      customer: r.customer,
      phone: r.phone,
      item: r.title,
      amount_inr: r.kind === "kit" ? r.rupees : "",
      payment_method: r.kind === "kit" ? PAYMENT_METHODS[r.raw.payment?.method] || "" : "",
      payment_status: r.kind === "kit" ? PAY_LABEL[r.payStatus] || r.payStatus : "",
      refunded_inr: r.refunded || "",
      coins: r.kind === "reward" ? r.coins : "",
      address: r.kind === "kit" ? fullAddress(r.raw.address) : "",
      tracking: r.kind === "kit" ? [r.raw.courier, r.raw.trackingNo].filter(Boolean).join(" ") : "",
      coupon: r.kind === "reward" ? r.raw.coupon : "",
    })));

  return (
    <>
      <PageHeader title="Order" highlight="History" sub="Every family kit order and reward redemption, with each status change." actions={<Button tone="outline" icon={Download} onClick={exportCsv} disabled={!rows.length}>Export CSV</Button>} />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5 [&>*:last-child:nth-child(odd)]:col-span-2 xl:[&>*:last-child:nth-child(odd)]:col-span-1">
        <StatCard icon={ShoppingBag} value={fmtNum(stats.orders)} label="Orders in period" tone="teal" />
        <StatCard icon={IndianRupee} value={`₹${fmtNum(stats.revenue)}`} label={`Kit revenue · avg ₹${fmtNum(stats.avg)}`} tone="green" />
        <StatCard icon={RotateCcw} value={`₹${fmtNum(stats.refunded)}`} label="Refunded" tone="red" />
        <StatCard icon={Coins} value={fmtNum(stats.coins)} label="Coins redeemed" tone="orange" />
        <StatCard icon={Users} value={fmtNum(stats.customers)} label="Customers" tone="blue" onClick={() => setTab("customers")} />
      </div>

      <Card className="mb-4">
        <div className="flex flex-wrap items-end gap-3 p-4">
          <SearchInput value={q} onChange={setQ} placeholder="Search order, customer, phone, city, tracking or code" className="w-full sm:w-auto sm:min-w-[240px] sm:flex-1" />
          <Select value={kind} onChange={(v) => { setKind(v); setStatus("all"); }} options={[["all", "All types"], ["kit", "Family kit orders"], ["reward", "Reward redemptions"]]} className="w-full sm:w-52" />
          <Select value={status} onChange={setStatus} options={statusOptions} className="w-full sm:w-48" />
          <Select value={range} onChange={setRange} options={RANGES} className="w-full sm:w-44" />
          {range === "custom" && (
            <>
              <Field label="From"><input type="date" className="input" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} /></Field>
              <Field label="To"><input type="date" className="input" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} /></Field>
            </>
          )}
          {(q || kind !== "all" || status !== "all" || range !== "30") && (
            <Button tone="ghost" onClick={() => { setQ(""); setKind("all"); setStatus("all"); setRange("30"); setFrom(""); setTo(""); }}>Clear filters</Button>
          )}
        </div>
      </Card>

      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["orders", "All orders", rows.length], ["log", "Status log"], ["customers", "By customer", stats.customers]]} />

      <Card>
        {tab === "orders" && <AllOrders rows={rows} onOpen={openRow} />}
        {tab === "log" && <StatusLog rows={rows} onOpen={openRow} />}
        {tab === "customers" && <ByCustomer rows={rows} onPick={(c) => { setQ(c.phone || c.customer); setTab("orders"); }} />}
      </Card>

      {openedKit && <OrderDetail order={openedKit} onClose={() => setOpen(null)} onShip={() => setShipping(openedKit)} onCancel={() => setCancelling(openedKit)} />}
      {openedReward && <RedemptionDetail row={openedReward} onClose={() => setOpen(null)} />}
      {shipping && <ShipModal order={shipping} onClose={() => setShipping(null)} />}
      <ConfirmDialog
        open={Boolean(cancelling)}
        title={`Cancel order ${cancelling?.number}?`}
        confirmLabel="Cancel order"
        message={cancelling?.payment.status === "paid" ? <>{money(cancelling, cancelling.pricing.total)} goes back to the member through the payment gateway in 5–7 working days.</> : "The order is closed. Nothing was paid, so there is nothing to refund."}
        onClose={() => setCancelling(null)}
        onConfirm={() => { actions.cancel(cancelling); setCancelling(null); }}
      />
      {!all.length && <p className="mt-4 text-center text-sm text-theme-ink-muted"><History size={14} className="mr-1 inline" />No orders have been placed yet.</p>}
    </>
  );
}
