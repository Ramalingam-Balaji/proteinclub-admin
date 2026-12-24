import { useEffect, useState } from "react";
import { AlertTriangle, Check, ChevronDown, Info, Search, TrendingDown, TrendingUp, X } from "lucide-react";
import { useAdmin } from "../store/AdminStore";

const avatars = import.meta.glob("../assets/avatar-*.webp", { eager: true, import: "default" });
const avatarSrc = (key) => (key ? avatars[`../assets/${key}.webp`] : null);

export const cx = (...c) => c.filter(Boolean).join(" ");

export function Card({ children, className = "", ...rest }) {
  return (
    <div className={cx("min-w-0 rounded-2xl border border-theme-border bg-white shadow-card", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ icon: Icon, title, action, sub, className = "" }) {
  return (
    <div className={cx("flex flex-wrap items-start justify-between gap-3 px-4 pb-3 pt-4 sm:px-5", className)}>
      <div className="flex min-w-0 items-center gap-2.5">
        {Icon && <Icon size={20} className="shrink-0 text-theme-primary" />}
        <div className="min-w-0">
          <h3 className="text-base font-extrabold text-theme-ink sm:whitespace-nowrap sm:text-[17px]">{title}</h3>
          {sub && <p className="text-xs text-theme-ink-muted">{sub}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

const btnTones = {
  primary: "bg-theme-primary text-white hover:bg-theme-primary-hover",
  accent: "bg-theme-accent text-white hover:bg-theme-accent-hover",
  outline: "border border-theme-border bg-white text-theme-ink hover:border-theme-primary hover:text-theme-primary",
  ghost: "text-theme-ink-muted hover:bg-theme-surface-alt hover:text-theme-primary",
  danger: "bg-red-600 text-white hover:bg-red-700",
  "danger-outline": "border border-red-200 bg-white text-red-600 hover:bg-red-50",
  success: "bg-theme-sparkle text-white hover:brightness-95",
};

export function Button({ tone = "primary", size = "md", icon: Icon, children, className = "", ...rest }) {
  const sizes = { sm: "px-2.5 py-1.5 text-xs gap-1 min-h-[32px]", md: "px-3.5 py-2 text-sm gap-1.5 min-h-[40px] sm:min-h-[38px]", lg: "px-5 py-2.5 text-[15px] gap-2" };
  return (
    <button
      type="button"
      className={cx("inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-lg font-bold transition active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/40 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100", sizes[size], btnTones[tone], className)}
      {...rest}
    >
      {Icon && <Icon size={size === "sm" ? 14 : 16} />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, tone = "ghost", className = "", ...rest }) {
  return (
    <button type="button" title={label} aria-label={label} className={cx("inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/40 sm:h-8 sm:w-8", btnTones[tone], className)} {...rest}>
      <Icon size={16} />
    </button>
  );
}

const badgeTones = {
  green: "bg-theme-sparkle-soft text-[#3f7d14] border-theme-sparkle-border",
  teal: "bg-theme-surface-alt text-theme-primary border-theme-border-strong/40",
  orange: "bg-theme-accent-soft text-theme-accent-hover border-theme-accent-border",
  red: "bg-red-50 text-red-600 border-red-200",
  gray: "bg-gray-50 text-gray-600 border-gray-200",
  blue: "bg-sky-50 text-sky-700 border-sky-200",
  purple: "bg-violet-50 text-violet-700 border-violet-200",
};

const statusTone = {
  active: "green", live: "green", published: "green", approved: "green", issued: "green", delivered: "green", activated: "green", sent: "green", completed: "teal", kept: "teal",
  pending: "orange", draft: "gray", scheduled: "blue", paid: "blue", confirmed: "blue", payment_pending: "orange", out_for_delivery: "purple", refund_initiated: "orange", cod: "gray", packed: "blue", shipped: "purple", created: "gray", assigned: "blue", invited: "orange", open: "orange", unused: "gray",
  hidden: "gray", paused: "gray", ended: "gray", suspended: "orange", blocked: "red", rejected: "red", removed: "red", cancelled: "red", refunded: "red", inactive: "gray",
};

export function Badge({ children, tone = "teal", dot = false, className = "" }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize", badgeTones[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export const StatusBadge = ({ status }) => (
  <Badge tone={statusTone[status] || "gray"} dot>
    {String(status).replace(/[-_]/g, " ")}
  </Badge>
);

export function StatCard({ icon: Icon, value, label, delta, tone = "green", onClick }) {
  const tones = {
    green: "bg-theme-sparkle-soft text-theme-primary",
    blue: "bg-sky-50 text-sky-600",
    orange: "bg-theme-accent-soft text-theme-accent",
    purple: "bg-violet-50 text-violet-600",
    teal: "bg-theme-surface-alt text-theme-primary",
    red: "bg-red-50 text-red-600",
  };
  const up = delta == null || delta >= 0;
  return (
    <button type="button" onClick={onClick} className={cx("flex min-w-0 flex-col items-start gap-2.5 rounded-2xl border border-theme-border bg-white p-3.5 text-left shadow-card transition min-[400px]:flex-row min-[400px]:items-center min-[400px]:gap-3 sm:p-4", onClick ? "hover:border-theme-primary/40 hover:shadow-md active:scale-[.99]" : "cursor-default")}>
      <span className={cx("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11", tones[tone])}>
        <Icon size={21} />
      </span>
      <span className="min-w-0 max-w-full">
        <span className="block break-words text-[22px] font-extrabold leading-none text-theme-ink sm:text-[24px]">{value}</span>
        <span className="mt-1 block text-[13px] font-semibold leading-tight text-theme-ink-muted">{label}</span>
        {delta != null && (
          <span className={cx("mt-1 inline-flex items-center gap-1 text-xs font-extrabold", up ? "text-[#3f9a17]" : "text-red-600")}>
            {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {up ? "+" : ""}
            {delta}%
          </span>
        )}
      </span>
    </button>
  );
}

export function PageHeader({ title, highlight, sub, actions }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-5">
      <div className="min-w-0">
        <h1 className="text-[22px] font-extrabold leading-tight text-theme-ink sm:text-[26px] lg:text-[28px]">
          {title} {highlight && <span className="text-theme-primary">{highlight}</span>}
        </h1>
        {sub && <p className="mt-0.5 text-sm text-theme-ink-muted sm:text-[15px]">{sub}</p>}
      </div>
      {actions && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto [&>button]:flex-1 sm:[&>button]:flex-none">{actions}</div>}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search…", className = "" }) {
  return (
    <label className={cx("relative block", className)}>
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-theme-ink-muted" />
      <input type="search" className="input pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      {value && (
        <button type="button" aria-label="Clear search" className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-theme-ink-muted hover:bg-theme-surface-alt hover:text-theme-ink" onClick={() => onChange("")}>
          <X size={15} />
        </button>
      )}
    </label>
  );
}

export function Select({ value, onChange, options, className = "", ...rest }) {
  return (
    <label className={cx("relative block", className)}>
      <select className="input appearance-none pr-8" value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
        {options.map((o) => {
          const [v, l] = Array.isArray(o) ? o : [o, o];
          return (
            <option key={v} value={v}>
              {l}
            </option>
          );
        })}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-theme-ink-muted" />
    </label>
  );
}

export function Field({ label, children, hint, className = "" }) {
  return (
    <div className={className}>
      <span className="label">{label}</span>
      {children}
      {hint && <p className="mt-1 text-xs text-theme-ink-muted">{hint}</p>}
    </div>
  );
}

export function Tabs({ tabs, value, onChange, className = "", size = "md" }) {
  return (
    <div className={cx("flex max-w-full gap-1 overflow-x-auto rounded-xl border border-theme-border bg-white p-1 [scrollbar-width:none] sm:inline-flex sm:flex-wrap [&::-webkit-scrollbar]:hidden", className)} role="tablist">
      {tabs.map((t) => {
        const [v, l, count] = Array.isArray(t) ? t : [t, t];
        const active = v === value;
        return (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(v)}
            className={cx("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/40", size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm", active ? "bg-theme-primary text-white" : "text-theme-ink-muted hover:text-theme-primary")}
          >
            {l}
            {count != null && <span className={cx("rounded-full px-1.5 text-[11px]", active ? "bg-white/20" : "bg-theme-surface-alt")}>{count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Modal({ open, onClose, title, sub, children, footer, size = "md" }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
  if (!open) return null;
  const widths = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl", xl: "max-w-5xl" };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        className={cx("flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl", widths[size])}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : undefined}
      >
        <div className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-gray-200 sm:hidden" />
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-theme-border px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2 className="break-words text-base font-extrabold text-theme-ink sm:text-lg">{title}</h2>
            {sub && <p className="text-sm text-theme-ink-muted">{sub}</p>}
          </div>
          <IconButton icon={X} label="Close" onClick={onClose} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">{children}</div>
        {footer && <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-theme-border px-4 py-3 pb-[max(.75rem,env(safe-area-inset-bottom))] sm:px-6 [&>button]:flex-1 sm:[&>button]:flex-none">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", tone = "danger", onConfirm, onClose, children }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button tone="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button tone={tone} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 shrink-0 text-theme-accent" size={20} />
        <div className="text-sm text-theme-ink">
          {message}
          {children}
        </div>
      </div>
    </Modal>
  );
}

// columns: [{ key, label, render?, className?, sortable?, mobile? }]
// On small screens rows render as stacked cards: the first column is the card title,
// columns without a label (row actions) sit top-right, the rest become label/value pairs.
// Set `mobile: false` on a column to leave it out of the card view.
export function DataTable({ columns, rows, empty = "Nothing here yet.", onRowClick, pageSize = 10 }) {
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState(null);
  useEffect(() => setPage(0), [rows.length]);

  const sorted = sort
    ? [...rows].sort((a, b) => {
        const va = a[sort.key];
        const vb = b[sort.key];
        const r = typeof va === "number" && typeof vb === "number" ? va - vb : String(va ?? "").localeCompare(String(vb ?? ""));
        return sort.dir === "asc" ? r : -r;
      })
    : rows;
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const view = sorted.slice(page * pageSize, page * pageSize + pageSize);
  const cell = (c, r) => (c.render ? c.render(r) : r[c.key]);

  const mobileCols = columns.filter((c) => c.mobile !== false);
  const [titleCol, ...restCols] = mobileCols;
  const actionCols = restCols.filter((c) => !c.label);
  const fieldCols = restCols.filter((c) => c.label);
  const sortable = columns.filter((c) => c.sortable);

  return (
    <div>
      {/* Phones & small tablets: card list */}
      <div className="md:hidden">
        {sortable.length > 0 && rows.length > 1 && (
          <div className="flex items-center justify-end gap-2 border-t border-theme-border px-4 py-2 text-xs text-theme-ink-muted">
            <span>Sort by</span>
            <Select
              className="w-44"
              value={sort ? `${sort.key}:${sort.dir}` : ""}
              onChange={(v) => {
                if (!v) return setSort(null);
                const [key, dir] = v.split(":");
                setSort({ key, dir });
              }}
              options={[["", "Default"], ...sortable.flatMap((c) => [[`${c.key}:desc`, `${c.label} ↓`], [`${c.key}:asc`, `${c.label} ↑`]])]}
            />
          </div>
        )}
        <ul className="divide-y divide-theme-border/70 border-t border-theme-border">
          {view.map((r) => (
            <li
              key={r.id}
              className={cx("px-4 py-3.5", onRowClick && "cursor-pointer transition active:bg-theme-surface-alt/60")}
              onClick={() => onRowClick?.(r)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 font-semibold [&_*]:max-w-full">{titleCol && cell(titleCol, r)}</div>
                {actionCols.length > 0 && (
                  <div className="-mr-1 -mt-1 flex shrink-0 flex-wrap items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                    {actionCols.map((c) => (
                      <span key={c.key}>{cell(c, r)}</span>
                    ))}
                  </div>
                )}
              </div>
              {fieldCols.length > 0 && (
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                  {fieldCols.map((c) => (
                    <div key={c.key} className="min-w-0">
                      <dt className="text-[11px] font-bold uppercase tracking-wide text-theme-ink-muted">{c.label}</dt>
                      <dd className="mt-0.5 min-w-0 break-words text-sm text-theme-ink [&_*]:max-w-full">{cell(c, r)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Tablets & desktop: table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[640px]">
          <thead className="border-y border-theme-border bg-theme-surface-alt/60">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={cx("th", c.sortable && "cursor-pointer select-none hover:text-theme-primary", c.className)}
                  onClick={() => c.sortable && setSort((s) => ({ key: c.key, dir: s?.key === c.key && s.dir === "desc" ? "asc" : "desc" }))}
                  aria-sort={sort?.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                >
                  {c.label}
                  {sort?.key === c.key && (sort.dir === "asc" ? " ↑" : " ↓")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.map((r) => (
              <tr key={r.id} className={cx("border-b border-theme-border/70 last:border-0", onRowClick && "cursor-pointer hover:bg-theme-surface-alt/40")} onClick={() => onRowClick?.(r)}>
                {columns.map((c) => (
                  <td key={c.key} className={cx("td", c.className)}>
                    {cell(c, r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <EmptyState text={empty} />}
      {pages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-theme-border px-4 py-2.5 text-xs text-theme-ink-muted sm:text-sm">
          <span>
            {page * pageSize + 1}–{Math.min(sorted.length, (page + 1) * pageSize)} of {sorted.length}
          </span>
          <div className="flex items-center gap-1">
            <Button tone="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <span className="px-2 font-semibold">
              {page + 1} / {pages}
            </span>
            <Button tone="outline" size="sm" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function EmptyState({ text, icon: Icon = Info }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-sm text-theme-ink-muted">
      <Icon size={26} className="text-theme-border-strong" />
      {text}
    </div>
  );
}

export function Avatar({ name = "?", avatar, size = 32 }) {
  const src = avatarSrc(avatar);
  if (src) return <img src={src} alt="" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const palette = ["bg-theme-sparkle-soft text-theme-primary", "bg-theme-accent-soft text-theme-accent", "bg-sky-50 text-sky-700", "bg-violet-50 text-violet-700"];
  const tone = palette[name.length % palette.length];
  return (
    <span className={cx("flex shrink-0 items-center justify-center rounded-full font-extrabold", tone)} style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials}
    </span>
  );
}

export function UserCell({ user, sub }) {
  if (!user) return <span className="text-theme-ink-muted">Deleted user</span>;
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar name={user.name} avatar={user.avatar} size={30} />
      <span className="min-w-0">
        <span className="block truncate font-bold text-theme-ink">{user.name}</span>
        {sub !== false && <span className="block truncate text-xs text-theme-ink-muted">{sub ?? user.phone}</span>}
      </span>
    </span>
  );
}

export function ProgressBar({ value, max = 100, tone = "bg-theme-sparkle", className = "" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cx("h-2 w-full overflow-hidden rounded-full bg-theme-surface-alt", className)}>
      <div className={cx("h-full rounded-full", tone)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-theme-ink">
      <button type="button" role="switch" aria-checked={checked} className={cx("relative h-5 w-9 shrink-0 rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/40 focus-visible:ring-offset-1", checked ? "bg-theme-primary" : "bg-gray-300")} onClick={() => onChange(!checked)}>
        <span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", checked ? "left-[18px]" : "left-0.5")} />
      </button>
      {label}
    </label>
  );
}

export function Toasts() {
  const { toasts } = useAdmin();
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:items-end">
      {toasts.map((t) => (
        <div key={t.id} role="status" className={cx("pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-xl", t.tone === "error" ? "bg-red-600" : t.tone === "info" ? "bg-theme-ink" : "bg-theme-primary")}>
          {t.tone === "error" ? <AlertTriangle size={16} /> : <Check size={16} />}
          {t.message}
        </div>
      ))}
    </div>
  );
}

export function RowMenu({ items }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const close = () => setOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [open]);
  return (
    <div className="relative inline-block" onClick={(e) => e.stopPropagation()}>
      <button type="button" aria-label="More actions" aria-haspopup="menu" aria-expanded={open} className="flex h-9 w-9 items-center justify-center rounded-lg text-theme-ink-muted hover:bg-theme-surface-alt" onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}>
        <span className="text-lg leading-none">⋮</span>
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1 w-48 overflow-hidden rounded-xl border border-theme-border bg-white py-1 shadow-xl">
          {items.filter(Boolean).map((it) => (
            <button
              key={it.label}
              type="button"
              className={cx("flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-semibold hover:bg-theme-surface-alt", it.danger ? "text-red-600" : "text-theme-ink")}
              onClick={() => { setOpen(false); it.onClick(); }}
            >
              {it.icon && <it.icon size={15} />}
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
