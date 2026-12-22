// Shared kit-order pieces used by Family Game → Kit orders and Order History.
import { useState } from "react";
import { Ban, Box, CheckCircle2, RotateCcw, Truck } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Badge, Button, Field, Modal, Select, StatusBadge, UserCell } from "./ui";
import { fmtDate, fmtNum } from "../utils/format";
import { ORDER_STEPS, PAYMENT_METHODS } from "../data/seed";
export { PAYMENT_METHODS };

export const STATUS_LABEL = { payment_pending: "Payment pending", confirmed: "Confirmed", packed: "Packed", shipped: "Shipped", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled", placed: "Order placed" };
export const PAY_LABEL = { paid: "Paid", pending: "Pending", cod: "Cash on delivery", refund_initiated: "Refund started", refunded: "Refunded", failed: "Failed" };
export const payTone = { paid: "green", pending: "orange", cod: "gray", refund_initiated: "orange", refunded: "red", failed: "red" };
export const money = (o, n) => `${o.currency || "₹"}${fmtNum(n)}`;
export const fullAddress = (a) => (a ? [a.line1, a.line2, a.landmark, `${a.city}, ${a.state} ${a.pincode}`].filter(Boolean).join(", ") : "—");
export const revenueOf = (o) => (o.payment?.status === "paid" || (o.payment?.status === "cod" && o.status === "delivered") ? o.pricing?.total || 0 : 0);
export const isToShip = (o) => o.status === "confirmed" || o.status === "packed";

// Moves an order to the next status and appends it to the order's history,
// the same history the member sees on the website's order tracking page.
export function useOrderActions() {
  const { update, log, toast } = useAdmin();
  const push = (o, patch, entry, msg) => {
    update("kitOrders", o.id, { ...patch, history: entry ? [...(o.history || []), { status: entry, at: new Date().toISOString() }] : o.history });
    if (msg) toast(msg);
  };
  return {
    confirm: (o) => push(o, { status: "confirmed", payment: { ...o.payment, status: o.payment.method === "cod" ? "cod" : "paid", reference: o.payment.reference || `pay_manual_${o.number}` } }, "confirmed", "Payment confirmed; the order is ready to pack"),
    pack: (o) => push(o, { status: "packed" }, "packed", "Order packed"),
    ship: (o, courier, trackingNo) => push(o, { status: "shipped", courier, trackingNo }, "shipped", "Order shipped; the member gets a push with the tracking number"),
    outForDelivery: (o) => push(o, { status: "out_for_delivery" }, "out_for_delivery", "Order out for delivery"),
    deliver: (o) => {
      push(o, { status: "delivered", payment: o.payment.method === "cod" ? { ...o.payment, status: "paid", reference: o.payment.reference || `cod_${o.number}` } : o.payment }, "delivered", "Order delivered");
      log("order", "Family kit delivered", o.number);
    },
    cancel: (o) => {
      const refund = o.payment.status === "paid";
      push(o, { status: "cancelled", payment: refund ? { ...o.payment, status: "refund_initiated" } : o.payment }, "cancelled", refund ? "Order cancelled; refund started" : "Order cancelled");
      log("order", "Family kit order cancelled", o.number);
    },
    refund: (o) => push(o, { payment: { ...o.payment, status: "refund_initiated" } }, null, "Refund started through the payment gateway"),
    refundDone: (o) => push(o, { payment: { ...o.payment, status: "refunded" } }, null, "Refund marked complete"),
  };
}

export function ShipModal({ order, onClose }) {
  const { toast } = useAdmin();
  const actions = useOrderActions();
  const [courier, setCourier] = useState(order.courier || "BlueDart");
  const [tracking, setTracking] = useState(order.trackingNo || "");
  const submit = () => {
    if (!tracking.trim()) return toast("Enter the tracking number", "error");
    actions.ship(order, courier.trim(), tracking.trim());
    onClose();
  };
  return (
    <Modal open onClose={onClose} size="sm" title={`Ship order ${order.number}`} sub={`${order.pricing.quantity} × family kit to ${order.address.city}`} footer={<><Button tone="outline" onClick={onClose}>Cancel</Button><Button icon={Truck} onClick={submit}>Mark shipped</Button></>}>
      <div className="space-y-3">
        <Field label="Courier">
          <Select value={courier} onChange={setCourier} options={["BlueDart", "Delhivery", "DTDC", "Ekart", "India Post", "Shiprocket"].map((c) => [c, c])} className="w-full" />
        </Field>
        <Field label="Tracking number"><input className="input" value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="e.g. BD4471290" /></Field>
      </div>
    </Modal>
  );
}

export function OrderTimeline({ order }) {
  const at = Object.fromEntries((order.history || []).map((h) => [h.status, h.at]));
  if (order.status === "cancelled") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        <b>Cancelled</b> {at.cancelled && `on ${fmtDate(at.cancelled, true)}`}
        {order.payment.status === "refund_initiated" && <span className="block">Refund started: it reaches the member in 5–7 working days.</span>}
        {order.payment.status === "refunded" && <span className="block">Refund completed.</span>}
      </div>
    );
  }
  const current = order.status === "payment_pending" ? 0 : ORDER_STEPS.indexOf(order.status);
  return (
    <ol className="relative space-y-3 border-l-2 border-theme-border pl-5">
      {ORDER_STEPS.map((s, i) => {
        const done = i <= current;
        return (
          <li key={s} className="relative">
            <span className={`absolute -left-[27px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 ${done ? "border-theme-primary bg-theme-primary" : "border-theme-border bg-white"}`} />
            <div className={`text-sm font-bold ${done ? "text-theme-ink" : "text-theme-ink-muted"}`}>{STATUS_LABEL[s]}</div>
            <div className="text-xs text-theme-ink-muted">
              {at[s] ? fmtDate(at[s], true) : i === 0 ? fmtDate(order.createdAt, true) : "—"}
              {s === "shipped" && order.trackingNo && done && ` · ${order.courier} ${order.trackingNo}`}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetail({ order, onClose, onShip, onCancel }) {
  const { lookups } = useAdmin();
  const actions = useOrderActions();
  const member = lookups.member[order.userId];
  const p = order.pricing;
  const next = {
    payment_pending: [["Confirm payment", CheckCircle2, () => actions.confirm(order)]],
    confirmed: [["Mark packed", Box, () => actions.pack(order)], ["Ship", Truck, onShip]],
    packed: [["Ship", Truck, onShip]],
    shipped: [["Out for delivery", Truck, () => actions.outForDelivery(order)]],
    out_for_delivery: [["Mark delivered", CheckCircle2, () => actions.deliver(order)]],
  }[order.status] || [];
  return (
    <Modal open onClose={onClose} size="lg" title={`Order ${order.number}`} sub={`Placed ${fmtDate(order.createdAt, true)}`}
      footer={<>
        {["payment_pending", "confirmed", "packed"].includes(order.status) && <Button tone="danger-outline" icon={Ban} onClick={onCancel}>Cancel order</Button>}
        <span className="flex-1" />
        {next.map(([label, Icon, fn]) => <Button key={label} icon={Icon} onClick={fn}>{label}</Button>)}
      </>}>
      <div className="mb-4 flex flex-wrap items-center gap-2"><StatusBadge status={order.status} /><Badge tone={payTone[order.payment.status] || "gray"}>{PAY_LABEL[order.payment.status] || order.payment.status}</Badge></div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-4">
          <section>
            <h4 className="mb-2 text-sm font-extrabold">Item</h4>
            <div className="rounded-xl border border-theme-border p-3 text-sm">
              <div className="flex justify-between gap-2"><b>{order.item.name}</b><span>× {p.quantity}</span></div>
              <div className="mt-2 space-y-1 text-theme-ink-muted">
                <div className="flex justify-between"><span>MRP</span><span className="line-through">{money(order, p.mrpTotal)}</span></div>
                <div className="flex justify-between"><span>Discount</span><span className="text-[#3f9a17]">−{money(order, p.discount)}</span></div>
                <div className="flex justify-between"><span>Delivery</span><span>{p.delivery ? money(order, p.delivery) : "Free"}</span></div>
              </div>
              <div className="mt-2 flex justify-between border-t border-theme-border pt-2 font-extrabold"><span>Total</span><span>{money(order, p.total)}</span></div>
            </div>
          </section>
          <section>
            <h4 className="mb-2 text-sm font-extrabold">Payment</h4>
            <dl className="grid grid-cols-[110px_1fr] gap-y-1 text-sm">
              <dt className="text-theme-ink-muted">Method</dt><dd>{PAYMENT_METHODS[order.payment.method] || order.payment.method}</dd>
              <dt className="text-theme-ink-muted">Status</dt><dd>{PAY_LABEL[order.payment.status] || order.payment.status}</dd>
              <dt className="text-theme-ink-muted">Payment ID</dt><dd className="break-all font-mono text-xs">{order.payment.reference || "—"}</dd>
            </dl>
            {order.payment.status === "refund_initiated" && <Button className="mt-2" size="sm" tone="outline" icon={RotateCcw} onClick={() => actions.refundDone(order)}>Mark refund complete</Button>}
          </section>
          <section>
            <h4 className="mb-2 text-sm font-extrabold">Customer</h4>
            {member && <UserCell user={member} />}
            <div className="mt-2 text-sm">{order.contact.name} · +91 {order.contact.phone}{order.contact.email && <span className="block text-theme-ink-muted">{order.contact.email}</span>}</div>
          </section>
          <section>
            <h4 className="mb-2 text-sm font-extrabold">Deliver to <Badge tone="gray" className="ml-1">{order.address.type}</Badge></h4>
            <p className="text-sm"><b>{order.address.fullName}</b> · +91 {order.address.phone}<span className="block text-theme-ink-muted">{fullAddress(order.address)}</span></p>
          </section>
        </div>
        <section>
          <h4 className="mb-2 text-sm font-extrabold">Tracking</h4>
          {order.status !== "cancelled" && order.status !== "delivered" && <p className="mb-3 text-sm text-theme-ink-muted">Expected by <b className="text-theme-ink">{fmtDate(order.estimatedDelivery)}</b></p>}
          <OrderTimeline order={order} />
        </section>
      </div>
    </Modal>
  );
}

