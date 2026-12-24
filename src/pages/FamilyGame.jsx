import { useMemo, useState } from "react";
import { Ban, Box, CheckCircle2, Download, Eye, Gamepad2, IndianRupee, Package, QrCode, RotateCcw, Save, Truck, Users } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Badge, Button, Card, CardHeader, ConfirmDialog, DataTable, Field, PageHeader, ProgressBar, RowMenu, SearchInput, Select, StatCard, StatusBadge, Tabs, UserCell } from "../components/ui";
import { OrderDetail, PAY_LABEL, PAYMENT_METHODS, STATUS_LABEL, ShipModal, fullAddress, isToShip, money, revenueOf, useOrderActions } from "../components/orders";
import { downloadCsv, fmtDate, fmtNum, randomCode, timeAgo } from "../utils/format";
import { useTab } from "../utils/hooks";
import { ORDER_STATES } from "../data/seed";

const stage = (day) => (day <= 7 ? "Nutrition" : day <= 14 ? "Fitness & habits" : "Happiness & bonding");

function Families() {
  const { data, lookups } = useAdmin();
  const [q, setQ] = useState("");
  const rows = data.families.filter((f) => f.name.toLowerCase().includes(q.toLowerCase()));
  const columns = [
    { key: "name", label: "Family", sortable: true, render: (f) => <span><b className="block">{f.name}</b><span className="text-xs text-theme-ink-muted">{f.memberCount} members · kit {f.kitCode}</span></span> },
    { key: "ownerId", label: "Owner", render: (f) => <UserCell user={lookups.member[f.ownerId]} /> },
    { key: "currentDay", label: "Progress", sortable: true, render: (f) => <div className="w-40"><div className="flex justify-between text-xs"><b>Day {f.currentDay}/21</b><span className="text-theme-ink-muted">{stage(f.currentDay)}</span></div><ProgressBar value={f.currentDay} max={21} /></div> },
    { key: "streak", label: "Streak", sortable: true, render: (f) => `${f.streak} days` },
    { key: "score", label: "Avg. family score", sortable: true, render: (f) => <b>{f.score}%</b> },
    { key: "startedOn", label: "Started", render: (f) => fmtDate(f.startedOn) },
    { key: "status", label: "Status", render: (f) => <StatusBadge status={f.status} /> },
  ];
  return (
    <Card>
      <div className="p-4"><SearchInput value={q} onChange={setQ} placeholder="Search families" /></div>
      <DataTable columns={columns} rows={rows} empty="No families yet." />
    </Card>
  );
}

function Orders() {
  const { data, lookups } = useAdmin();
  const actions = useOrderActions();
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [shipping, setShipping] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [openId, setOpenId] = useState(null);
  const opened = data.kitOrders.find((o) => o.id === openId);
  const rows = useMemo(() => {
    const term = q.toLowerCase();
    return data.kitOrders
      .filter((o) => status === "all" || (status === "to_ship" ? isToShip(o) : o.status === status))
      .filter((o) => !term || [o.number, o.contact?.name, o.contact?.phone, o.address?.city, o.trackingNo, lookups.member[o.userId]?.name].some((v) => v && String(v).toLowerCase().includes(term)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [data.kitOrders, status, q, lookups]);
  const columns = [
    { key: "number", label: "Order", sortable: true, render: (o) => <span><b className="block">{o.number}</b><span className="text-xs text-theme-ink-muted">{timeAgo(o.createdAt)}</span></span> },
    { key: "userId", label: "Customer", render: (o) => <UserCell user={lookups.member[o.userId] || { name: o.contact.name }} sub={`+91 ${o.contact.phone}`} /> },
    { key: "address", label: "Deliver to", render: (o) => <span className="block max-w-[200px] text-sm">{o.address.city}, {o.address.state}<span className="block text-xs text-theme-ink-muted">PIN {o.address.pincode}</span></span> },
    { key: "qty", label: "Qty", render: (o) => o.pricing.quantity },
    { key: "total", label: "Amount", render: (o) => <span><b>{money(o, o.pricing.total)}</b><span className="block text-xs text-theme-ink-muted">{PAYMENT_METHODS[o.payment.method]} · {PAY_LABEL[o.payment.status]}</span></span> },
    { key: "trackingNo", label: "Tracking", render: (o) => (o.trackingNo ? <span className="text-sm">{o.trackingNo}<span className="block text-xs text-theme-ink-muted">{o.courier}</span></span> : <span className="text-theme-ink-muted">—</span>) },
    { key: "status", label: "Status", render: (o) => <StatusBadge status={o.status} /> },
    { key: "a", label: "", className: "text-right", render: (o) => (
      <RowMenu items={[
        { label: "View details", icon: Eye, onClick: () => setOpenId(o.id) },
        o.status === "payment_pending" && { label: "Confirm payment", icon: CheckCircle2, onClick: () => actions.confirm(o) },
        o.status === "confirmed" && { label: "Mark packed", icon: Box, onClick: () => actions.pack(o) },
        isToShip(o) && { label: "Ship with tracking", icon: Truck, onClick: () => setShipping(o) },
        o.status === "shipped" && { label: "Out for delivery", icon: Truck, onClick: () => actions.outForDelivery(o) },
        o.status === "out_for_delivery" && { label: "Mark delivered", icon: CheckCircle2, onClick: () => actions.deliver(o) },
        ["payment_pending", "confirmed", "packed"].includes(o.status) && { label: "Cancel order", icon: Ban, danger: true, onClick: () => setConfirm({ o, kind: "cancel" }) },
        o.status === "delivered" && o.payment.status === "paid" && { label: "Refund", icon: RotateCcw, danger: true, onClick: () => setConfirm({ o, kind: "refund" }) },
        o.payment.status === "refund_initiated" && { label: "Mark refund complete", icon: RotateCcw, onClick: () => actions.refundDone(o) },
      ]} />
    ) },
  ];
  const exportCsv = () => downloadCsv("kit-orders.csv", rows.map((o) => ({
    order: o.number, placed: fmtDate(o.createdAt, true), status: STATUS_LABEL[o.status], customer: o.contact.name, phone: o.contact.phone, email: o.contact.email,
    receiver: o.address.fullName, receiver_phone: o.address.phone, address: fullAddress(o.address), city: o.address.city, state: o.address.state, pincode: o.address.pincode,
    quantity: o.pricing.quantity, total: o.pricing.total, payment_method: PAYMENT_METHODS[o.payment.method], payment_status: PAY_LABEL[o.payment.status], payment_id: o.payment.reference,
    courier: o.courier, tracking: o.trackingNo, expected_delivery: fmtDate(o.estimatedDelivery),
  })));
  const c = confirm;
  return (
    <Card>
      <div className="flex flex-wrap gap-3 p-4">
        <SearchInput value={q} onChange={setQ} placeholder="Search order, customer, phone, city or tracking" className="w-full sm:w-auto sm:min-w-[240px] sm:flex-1" />
        <Select value={status} onChange={setStatus} options={[["all", "All statuses"], ["to_ship", "To ship (confirmed + packed)"], ...ORDER_STATES.map((s) => [s, STATUS_LABEL[s]])]} className="w-full sm:w-60" />
        <Button tone="outline" icon={Download} onClick={exportCsv}>Export</Button>
      </div>
      <DataTable columns={columns} rows={rows} empty="No orders." onRowClick={(o) => setOpenId(o.id)} />
      {opened && <OrderDetail order={opened} onClose={() => setOpenId(null)} onShip={() => setShipping(opened)} onCancel={() => setConfirm({ o: opened, kind: "cancel" })} />}
      {shipping && <ShipModal order={shipping} onClose={() => setShipping(null)} />}
      <ConfirmDialog open={Boolean(c)} title={c?.kind === "refund" ? `Refund order ${c?.o.number}?` : `Cancel order ${c?.o.number}?`} confirmLabel={c?.kind === "refund" ? "Start refund" : "Cancel order"}
        message={c?.kind === "refund" || c?.o.payment.status === "paid"
          ? <>{c && money(c.o, c.o.pricing.total)} goes back to the member through the payment gateway in 5–7 working days. The kit's QR code stops working.</>
          : "The order is closed. Nothing was paid, so there is nothing to refund."}
        onClose={() => setConfirm(null)} onConfirm={() => { if (c.kind === "refund") actions.refund(c.o); else actions.cancel(c.o); setConfirm(null); }} />
    </Card>
  );
}

function Kits() {
  const { data, lookups, create, toast } = useAdmin();
  const [count, setCount] = useState(50);
  const [batch, setBatch] = useState(`B-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`);
  const [status, setStatus] = useState("all");
  const rows = data.kits.filter((k) => status === "all" || k.status === status);
  const generate = () => {
    const n = Math.min(500, Math.max(1, Number(count)));
    for (let i = 0; i < n; i++) create("kits", { qrCode: `EPK-${randomCode()}`, orderId: null, status: "unused", activatedBy: null, activatedAt: null, batch }, "k");
    toast(`${n} QR codes generated for batch ${batch}`);
  };
  const columns = [
    { key: "qrCode", label: "QR code", sortable: true, render: (k) => <span className="flex items-center gap-2 font-mono font-bold"><QrCode size={16} className="text-theme-primary" />{k.qrCode}</span> },
    { key: "batch", label: "Batch", sortable: true },
    { key: "orderId", label: "Order", render: (k) => k.orderId || "—" },
    { key: "activatedBy", label: "Activated by", render: (k) => (k.activatedBy ? <UserCell user={lookups.member[k.activatedBy]} sub={timeAgo(k.activatedAt)} /> : "—") },
    { key: "status", label: "Status", render: (k) => <StatusBadge status={k.status} /> },
  ];
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <Select value={status} onChange={setStatus} options={[["all", "All codes"], ["unused", "Unused"], ["assigned", "Assigned to an order"], ["activated", "Activated"]]} className="w-full sm:w-56" />
          <Button tone="outline" icon={Download} onClick={() => downloadCsv("kit-qr-codes.csv", rows.map((k) => ({ qr_code: k.qrCode, batch: k.batch, status: k.status })))}>Export for printing</Button>
        </div>
        <DataTable columns={columns} rows={rows} empty="No QR codes." />
      </Card>
      <Card className="h-fit p-5">
        <h3 className="text-lg font-extrabold">Generate QR codes</h3>
        <p className="mt-1 text-sm text-theme-ink-muted">Each kit box carries one code. A code activates one family, once.</p>
        <div className="mt-4 space-y-3">
          <Field label="How many"><input type="number" min="1" max="500" className="input" value={count} onChange={(e) => setCount(e.target.value)} /></Field>
          <Field label="Print batch"><input className="input" value={batch} onChange={(e) => setBatch(e.target.value)} /></Field>
          <Button className="w-full" icon={QrCode} onClick={generate}>Generate codes</Button>
        </div>
      </Card>
    </div>
  );
}

function KitOffer() {
  const { data, setSettings, toast } = useAdmin();
  const [kit, setKit] = useState(data.settings.kit);
  const save = () => {
    if (Number(kit.price) <= 0 || Number(kit.mrp) < Number(kit.price)) return toast("Price must be above 0 and not more than the MRP", "error");
    setSettings("kit", { ...kit, price: Number(kit.price), mrp: Number(kit.mrp), stock: Number(kit.stock), deliveryCharge: Number(kit.deliveryCharge) });
    toast("Kit offer saved; the app and website popup read it from KT1");
  };
  const save_pct = kit.mrp ? Math.round((1 - kit.price / kit.mrp) * 100) : 0;
  const f = (k) => (e) => setKit((x) => ({ ...x, [k]: e.target.value }));
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <Card className="p-5">
        <h3 className="text-lg font-extrabold">Family kit offer</h3>
        <p className="mt-1 text-sm text-theme-ink-muted">Shown in the app's kit screen and the website's “Get Your Family Kit” popup.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Price (₹)"><input type="number" className="input" value={kit.price} onChange={f("price")} /></Field>
          <Field label="MRP (₹)"><input type="number" className="input" value={kit.mrp} onChange={f("mrp")} /></Field>
          <Field label="Delivery charge (₹)"><input type="number" className="input" value={kit.deliveryCharge} onChange={f("deliveryCharge")} /></Field>
          <Field label="Kits in stock"><input type="number" className="input" value={kit.stock} onChange={f("stock")} /></Field>
          <Field label="Note under the price" className="sm:col-span-2"><input className="input" value={kit.note} onChange={f("note")} /></Field>
        </div>
        <Button className="mt-5" icon={Save} onClick={save}>Save offer</Button>
      </Card>
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-br from-theme-primary to-theme-primary-deep p-5 text-white">
          <span className="rounded-full bg-theme-accent px-2 py-0.5 text-[11px] font-extrabold">FAMILY KIT</span>
          <div className="mt-2 text-lg font-extrabold">EatProtein Family Health & Happiness Kit</div>
          <div className="mt-2 flex items-end gap-2"><span className="text-3xl font-extrabold text-theme-accent-gold">₹{fmtNum(Number(kit.price))}</span><span className="pb-1 text-white/60 line-through">₹{fmtNum(Number(kit.mrp))}</span>{save_pct > 0 && <Badge tone="green" className="mb-1.5">Save {save_pct}%</Badge>}</div>
          <div className="text-xs text-white/75">{kit.note}</div>
        </div>
        <div className="p-4 text-sm text-theme-ink-muted">Preview of the popup and app header.</div>
      </Card>
    </div>
  );
}

export default function FamilyGame() {
  const { data } = useAdmin();
  const [tab, setTab] = useTab("families");
  const revenue = data.kitOrders.reduce((s, o) => s + revenueOf(o), 0);
  const toShip = data.kitOrders.filter(isToShip).length;
  return (
    <>
      <PageHeader title="Family Game" highlight="& Kits" sub="Families playing the 21-day game, kit orders, QR codes and the kit offer." />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Users} value={data.families.filter((f) => f.status === "active").length} label="Families playing" tone="green" />
        <StatCard icon={Gamepad2} value={data.families.filter((f) => f.status === "completed").length} label="Family Champions (day 21)" tone="orange" />
        <StatCard icon={Package} value={toShip} label="Orders to ship" tone="blue" onClick={() => setTab("orders")} />
        <StatCard icon={IndianRupee} value={`₹${fmtNum(revenue)}`} label="Kit revenue (paid orders)" tone="purple" />
      </div>
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[["families", "Families", data.families.length], ["orders", "Kit orders", toShip], ["kits", "QR codes", data.kits.filter((k) => k.status === "unused").length], ["offer", "Kit offer & price"]]} />
      {tab === "families" && <Families />}
      {tab === "orders" && <Orders />}
      {tab === "kits" && <Kits />}
      {tab === "offer" && <KitOffer />}
      {tab === "families" && (
        <Card className="mt-4">
          <CardHeader icon={Gamepad2} title="Game content" sub="The 21 daily cards live in the “Family Health & Happiness Game” challenge. Edit them under Challenges → Days." />
        </Card>
      )}
    </>
  );
}
