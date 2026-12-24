import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3, Bell, BookOpen, ClipboardCheck, ClipboardList, CalendarDays, ChevronDown, Gamepad2, Gift, Layers, LayoutDashboard, LogOut, Megaphone, Menu,
  MessagesSquare, Settings, Smartphone, Trophy, UserCog, Users, UsersRound, X,
} from "lucide-react";
import logo from "../assets/logo.png";
import { useAdmin } from "../store/AdminStore";
import { Avatar, Toasts, cx } from "./ui";
import { usePendingLeaderRequests } from "./leaderRequests";

export const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/communities", label: "Communities", icon: UsersRound },
  { to: "/leader-requests", label: "Leader Requests", icon: ClipboardCheck },
  { to: "/groups", label: "Groups", icon: Layers },
  { to: "/members", label: "Members", icon: Users },
  { to: "/posts", label: "Posts & Discussions", icon: MessagesSquare },
  { to: "/challenges", label: "Challenges", icon: Trophy },
  { to: "/family-game", label: "Family Game & Kits", icon: Gamepad2 },
  { to: "/events", label: "Events & Webinars", icon: CalendarDays },
  { to: "/experts", label: "Experts & Coaches", icon: UserCog },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/orders", label: "Order History", icon: ClipboardList },
  { to: "/rewards", label: "Rewards & Coins", icon: Gift },
  { to: "/announcements", label: "Announcements", icon: Megaphone },
  { to: "/reports", label: "Reports & Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

const WEBSITE_URL = import.meta.env.VITE_WEBSITE_URL || "http://localhost:3000";

function Sidebar({ open, onClose, badges }) {
  return (
    <>
      <div
        className={cx("fixed inset-0 z-30 bg-black/40 transition-opacity duration-200 lg:hidden", open ? "opacity-100" : "pointer-events-none opacity-0")}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-40 flex w-[min(280px,85vw)] flex-col bg-theme-primary-deep text-white shadow-2xl transition-transform duration-200 ease-out lg:w-[260px] lg:translate-x-0 lg:shadow-none",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between px-5 pb-3 pt-5">
          <div className="rounded-xl bg-white px-3 py-2">
            <img src={logo} alt="EatProtein" className="h-8 w-auto" />
          </div>
          <button type="button" className="-mr-2 flex h-10 w-10 items-center justify-center rounded-lg hover:bg-white/10 lg:hidden" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <div className="px-6 pb-3 pt-2 text-lg font-extrabold lg:text-[20px]">Protein Club</div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto overscroll-contain px-3 pb-4">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                cx(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-bold transition",
                  isActive ? "bg-theme-sparkle text-white shadow" : "text-white/85 hover:bg-white/10 hover:text-white"
                )
              }
            >
              <Icon size={19} className="shrink-0" />
              <span className="min-w-0 flex-1 truncate">{label}</span>
              {badges[to] > 0 && <span className="rounded-full bg-theme-accent px-1.5 text-[11px] font-extrabold">{badges[to]}</span>}
            </NavLink>
          ))}
        </nav>
        <a href={WEBSITE_URL} className="mx-4 mb-[max(1.25rem,env(safe-area-inset-bottom))] flex shrink-0 items-center gap-3 rounded-xl border border-white/25 px-4 py-3 text-sm font-semibold text-white/90 hover:bg-white/10">
          <Smartphone size={26} />
          <span className="leading-snug">
            Back to Admin Home
            <br />
            <span className="text-white/60">(Other Modules)</span>
          </span>
        </a>
      </aside>
    </>
  );
}

function NotificationsMenu({ items }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const total = items.reduce((s, i) => s + i.count, 0);
  return (
    <div className="relative">
      <button type="button" aria-label={`Notifications${total ? ` (${total} pending)` : ""}`} aria-expanded={open} className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-theme-ink hover:bg-theme-surface-alt" onClick={() => setOpen((o) => !o)}>
        <Bell size={21} />
        {total > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-theme-accent ring-2 ring-white" />}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="fixed inset-x-3 top-[64px] z-40 max-h-[calc(100dvh-80px)] overflow-y-auto rounded-2xl border border-theme-border bg-white p-2 shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80">
            <div className="px-3 py-2 text-sm font-extrabold">Needs your attention</div>
            {items.map((i) => (
              <button
                key={i.label}
                type="button"
                className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-theme-surface-alt sm:py-2"
                onClick={() => {
                  setOpen(false);
                  navigate(i.to);
                }}
              >
                <span className="font-semibold">{i.label}</span>
                <span className={cx("rounded-full px-2 text-xs font-extrabold", i.count ? "bg-theme-accent-soft text-theme-accent" : "bg-gray-100 text-gray-500")}>{i.count}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function UserMenu() {
  const { session, logout } = useAdmin();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  return (
    <div className="relative">
      <button type="button" aria-label="Account menu" aria-expanded={open} className="flex shrink-0 items-center gap-2 rounded-xl p-1 hover:bg-theme-surface-alt sm:gap-2.5 sm:px-2" onClick={() => setOpen((o) => !o)}>
        <Avatar name={session?.name} avatar="avatar-vikram" size={36} />
        <span className="hidden text-left sm:block">
          <span className="block text-[15px] font-extrabold leading-tight">{session?.name}</span>
          <span className="block text-xs text-theme-ink-muted">{session?.role}</span>
        </span>
        <ChevronDown size={16} className="hidden sm:block" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-40 mt-2 w-52 rounded-xl border border-theme-border bg-white py-1 shadow-2xl">
            <div className="border-b border-theme-border px-3 py-2 sm:hidden">
              <div className="truncate text-sm font-extrabold">{session?.name}</div>
              <div className="truncate text-xs text-theme-ink-muted">{session?.role}</div>
            </div>
            <button type="button" className="flex w-full items-center gap-2 px-3 py-2.5 text-sm font-semibold hover:bg-theme-surface-alt" onClick={() => { setOpen(false); navigate("/settings"); }}>
              <Settings size={15} /> Settings
            </button>
            <button type="button" className="flex w-full items-center gap-2 px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50" onClick={logout}>
              <LogOut size={15} /> Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function Layout() {
  const { data } = useAdmin();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const leaderRequests = usePendingLeaderRequests();

  // Close the mobile drawer whenever the page changes, and scroll to the top of the new page.
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, [pathname]);

  // While the drawer is open: Esc closes it and the page behind it doesn't scroll.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    document.title = `${current?.label ? `${current.label} · ` : ""}Protein Club Admin`;
  });

  const pending = useMemo(() => {
    const c = (arr, f) => arr.filter(f).length;
    return {
      suggestions: c(data.suggestions, (s) => s.status === "pending"),
      reports: c(data.reports, (r) => r.status === "open"),
      posts: c(data.posts, (p) => p.status === "pending"),
      members: c(data.members, (m) => m.status === "pending"),
      submissions: c(data.submissions, (s) => s.status === "pending"),
      leaders: c(data.leaderApplications, (l) => l.status === "pending"),
      orders: c(data.kitOrders, (o) => o.status === "confirmed" || o.status === "packed"),
      redemptions: c(data.redemptions, (r) => r.status === "pending"),
      groups: c(data.groups, (g) => g.status === "pending"),
    };
  }, [data]);

  const badges = {
    "/communities": pending.suggestions,
    "/leader-requests": leaderRequests,
    "/groups": pending.groups,
    "/members": pending.members,
    "/posts": pending.reports + pending.posts,
    "/challenges": pending.submissions,
    "/family-game": pending.orders,
    "/experts": pending.leaders,
    "/rewards": pending.redemptions,
  };

  const notifItems = [
    { label: "Leader changes to review", count: leaderRequests, to: "/leader-requests" },
    { label: "Reported content", count: pending.reports, to: "/posts?tab=reports" },
    { label: "Posts awaiting approval", count: pending.posts, to: "/posts?tab=pending" },
    { label: "Community suggestions", count: pending.suggestions, to: "/communities?tab=suggestions" },
    { label: "Assignment submissions", count: pending.submissions, to: "/challenges?tab=submissions" },
    { label: "Leader applications", count: pending.leaders, to: "/experts?tab=applications" },
    { label: "Kit orders to ship", count: pending.orders, to: "/family-game?tab=orders" },
    { label: "Reward redemptions", count: pending.redemptions, to: "/rewards?tab=redemptions" },
  ];

  const current = NAV.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)));

  return (
    <div className="min-h-full">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} badges={badges} />
      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-[60px] items-center gap-2 border-b border-theme-border bg-white/95 px-3 backdrop-blur sm:h-auto sm:gap-3 sm:px-6 sm:py-3">
          <button type="button" className="-ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg hover:bg-theme-surface-alt lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}>
            <Menu size={22} />
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-theme-ink-muted lg:hidden">Protein Club Admin</div>
            <div className="truncate text-base font-extrabold leading-tight sm:text-lg lg:hidden">{current?.label}</div>
            <div className="hidden truncate text-[22px] font-extrabold lg:block">Protein Club Admin</div>
          </div>
          <div className="hidden items-center gap-2 rounded-xl border border-theme-border px-4 py-2 text-sm xl:flex">
            <span className="text-theme-ink-muted">Business:</span>
            <span className="font-extrabold">EatProtein</span>
            <ChevronDown size={16} />
          </div>
          <NotificationsMenu items={notifItems} />
          <UserMenu />
        </header>
        <main className="mx-auto max-w-[1600px] px-3 py-4 pb-24 sm:p-6 sm:pb-10">
          <Outlet />
        </main>
      </div>
      <Toasts />
    </div>
  );
}
