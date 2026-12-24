import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowRight, BarChart3, BookOpen, CalendarDays, CalendarPlus, Clock3, Flag, Layers, Megaphone, MessageSquareText, Package, PencilLine, Plus,
  ClipboardCheck, ShieldCheck, Trophy, UserPlus, UserRoundPlus, Users, UsersRound, Ban, Zap,
} from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Card, CardHeader, ProgressBar, Select, StatCard, StatusBadge, Tabs, cx } from "../components/ui";
import CommunityIcon from "../components/CommunityIcon";
import { usePendingLeaderRequests } from "../components/leaderRequests";
import { fmtCompact, fmtNum, timeAgo } from "../utils/format";
import { CommunityForm } from "./Communities";
import { GroupForm } from "./Groups";
import { ChallengeForm } from "./Challenges";
import { EventForm } from "./Events";
import { ExpertForm } from "./Experts";
import { ResourceForm } from "./Resources";
import { AnnouncementForm } from "./Announcements";

const activityIcon = { community: UsersRound, challenge: Trophy, members: UserPlus, event: CalendarDays, post: MessageSquareText, order: Package, announcement: Megaphone };

function QuickActions({ onOpen }) {
  const actions = [
    ["community", "Create Community", Plus, true],
    ["group", "Create Group", Layers],
    ["challenge", "Launch Challenge", Trophy],
    ["event", "Schedule Event / Webinar", CalendarPlus],
    ["expert", "Add Expert / Coach", UserRoundPlus],
    ["resource", "Upload Resource", BookOpen],
    ["announcement", "Send Announcement", Megaphone],
  ];
  return (
    <Card className="border-theme-sparkle-border bg-theme-sparkle-soft/60 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-[19px] font-extrabold"><Zap size={22} className="text-theme-sparkle" fill="currentColor" />Quick Actions</h3>
      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
        {actions.map(([key, label, Icon, main]) => (
          <button
            key={key}
            type="button"
            onClick={() => onOpen(key)}
            className={cx(
              "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] font-bold transition active:scale-[.98]",
              main ? "bg-theme-primary text-white shadow hover:bg-theme-primary-hover" : "border border-theme-border bg-white text-theme-ink hover:border-theme-primary hover:text-theme-primary"
            )}
          >
            <Icon size={19} className="shrink-0" />
            {label}
          </button>
        ))}
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const { data } = useAdmin();
  const navigate = useNavigate();
  const [range, setRange] = useState("8");
  const [metric, setMetric] = useState("members");
  const [form, setForm] = useState(null);
  const m = data.settings.metrics;
  const leaderRequests = usePendingLeaderRequests();

  const stats = useMemo(() => ({
    posts: data.communities.reduce((s, c) => s + c.posts, 0) + data.posts.length,
    liveChallenges: data.challenges.filter((c) => c.status === "live").length,
    events: data.events.filter((e) => e.status === "scheduled").length,
    experts: data.experts.filter((e) => e.status === "active").length,
    reported: data.reports.filter((r) => r.status === "open").length,
    pendingMembers: data.members.filter((x) => x.status === "pending").length,
    pendingPosts: data.posts.filter((p) => p.status === "pending").length,
    blocked: data.members.filter((x) => x.status === "blocked").length,
  }), [data]);

  const growth = data.memberGrowth.slice(-Number(range));
  const top = [...data.communities].sort((a, b) => b.members - a.members);

  const moderation = [
    ["Leader Requests", leaderRequests, ClipboardCheck, "bg-violet-50 text-violet-700 border-violet-100", "/leader-requests"],
    ["Reported Content", stats.reported, Flag, "bg-red-50 text-red-600 border-red-100", "/posts?tab=reports"],
    ["Pending Members", stats.pendingMembers, UserPlus, "bg-theme-accent-soft text-theme-accent border-theme-accent-border", "/members?tab=pending"],
    ["Pending Posts", stats.pendingPosts, PencilLine, "bg-sky-50 text-sky-700 border-sky-100", "/posts?tab=pending"],
    ["Blocked Members", stats.blocked, Ban, "bg-red-50 text-red-600 border-red-100", "/members?tab=blocked"],
    ["Waiting Proofs", data.submissions.filter((x) => x.status === "pending").length, ShieldCheck, "bg-theme-sparkle-soft text-theme-primary border-theme-sparkle-border", "/challenges?tab=submissions"],
  ];

  return (
    <>
      <div className="grid gap-5 xl:grid-cols-[1fr_330px]">
        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-[22px] font-extrabold leading-tight sm:text-[26px] lg:text-[30px]">Protein Club <span className="text-theme-primary">Dashboard</span></h1>
              <p className="text-sm text-theme-ink-muted sm:text-[15px]">Manage communities, members, engagement and programs</p>
            </div>
            <Select value={range} onChange={setRange} className="w-full sm:w-44" options={[["3", "Last 3 months"], ["6", "Last 6 months"], ["8", "Last 8 months"]]} />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-5">
            <StatCard icon={Users} value={fmtNum(m.registeredMembers)} label="Total Members" delta={m.membersDelta} tone="green" onClick={() => navigate("/members")} />
            <StatCard icon={MessageSquareText} value={fmtNum(stats.posts)} label="Total Posts" delta={m.postsDelta} tone="blue" onClick={() => navigate("/posts")} />
            <StatCard icon={Trophy} value={stats.liveChallenges} label="Active Challenges" delta={m.challengesDelta} tone="orange" onClick={() => navigate("/challenges")} />
            <StatCard icon={CalendarDays} value={stats.events} label="Events / Webinars" delta={m.eventsDelta} tone="purple" onClick={() => navigate("/events")} />
            <StatCard icon={UserRoundPlus} value={stats.experts} label="Experts / Coaches" delta={m.expertsDelta} tone="green" onClick={() => navigate("/experts")} />
          </div>

          <div className="grid gap-5 2xl:grid-cols-[1.15fr_1fr]">
            <Card>
              <CardHeader icon={UsersRound} title={`Communities (${data.communities.length})`} action={<button type="button" className="flex items-center gap-1 text-sm font-bold text-theme-primary" onClick={() => navigate("/communities")}>View All <ArrowRight size={15} /></button>} />
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-y border-theme-border bg-theme-surface-alt/60"><tr><th className="th">Community</th><th className="th">Members</th><th className="th hidden sm:table-cell">Engagement (30d)</th><th className="th hidden sm:table-cell">Status</th></tr></thead>
                  <tbody>
                    {top.slice(0, 6).map((c) => (
                      <tr key={c.id} className="border-b border-theme-border/70 last:border-0">
                        <td className="td"><span className="flex items-center gap-2.5"><CommunityIcon category={c.category} size={30} /><b className="line-clamp-2 sm:truncate">{c.name}</b></span></td>
                        <td className="td font-bold">{fmtNum(c.members)}</td>
                        <td className="td hidden sm:table-cell"><div className="w-32"><div className="text-xs font-bold">{c.engagement}%</div><ProgressBar value={c.engagement} max={12} /></div></td>
                        <td className="td hidden sm:table-cell"><StatusBadge status={c.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card>
              <CardHeader icon={Users} title="Member Growth" action={<Tabs size="sm" value={metric} onChange={setMetric} tabs={[["members", "Members"], ["engagement", "Engagement"]]} />} />
              <div className="h-[230px] px-1 pb-4 sm:h-[290px] sm:px-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={growth} margin={{ top: 24, right: 24, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7CC242" stopOpacity={0.45} />
                        <stop offset="100%" stopColor="#7CC242" stopOpacity={0.04} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#e7efed" vertical={false} />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#5c7073", fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} width={48} tick={{ fill: "#5c7073", fontSize: 12 }} tickFormatter={(v) => (metric === "members" ? fmtCompact(v) : `${v}%`)} domain={metric === "members" ? [20000, "auto"] : [0, "auto"]} />
                    <Tooltip formatter={(v) => (metric === "members" ? [fmtNum(v), "Members"] : [`${v}%`, "Engagement"])} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8e6" }} />
                    <Area isAnimationActive={false} type="monotone" dataKey={metric} stroke="#4fa52a" strokeWidth={2.5} fill="url(#growthFill)" dot={{ r: 4, fill: "#fff", stroke: "#4fa52a", strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>

        <div className="space-y-5">
          <QuickActions onOpen={setForm} />
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2 2xl:grid-cols-[1fr_1.2fr_0.9fr]">
        <Card>
          <CardHeader icon={Clock3} title="Recent Activity" />
          <ul className="px-4 pb-4 sm:px-5">
            {data.activity.slice(0, 6).map((a) => {
              const Icon = activityIcon[a.type] || BarChart3;
              return (
                <li key={a.id} className="flex items-center gap-3 border-b border-theme-border/70 py-2.5 last:border-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-theme-sparkle-soft text-theme-primary"><Icon size={17} /></span>
                  <span className="min-w-0 flex-1"><b className="block truncate text-[15px]">{a.title}</b><span className="block truncate text-xs text-theme-ink-muted">{a.sub}</span></span>
                  <span className="whitespace-nowrap text-xs text-theme-ink-muted">{timeAgo(a.at)}</span>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <CardHeader icon={BarChart3} title="Community Engagement" action={<button type="button" className="flex items-center gap-1 text-sm font-bold text-theme-primary" onClick={() => navigate("/reports")}>Reports <ArrowRight size={15} /></button>} />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-y border-theme-border bg-theme-surface-alt/60"><tr><th className="th">Top active communities</th><th className="th hidden sm:table-cell">Posts</th><th className="th hidden sm:table-cell">Comments</th><th className="th">Active</th></tr></thead>
              <tbody>
                {[...data.communities].sort((a, b) => b.activeMembers - a.activeMembers).slice(0, 5).map((c) => (
                  <tr key={c.id} className="border-b border-theme-border/70 last:border-0">
                    <td className="td"><span className="flex items-center gap-2.5"><CommunityIcon category={c.category} size={28} /><b className="line-clamp-2">{c.name}</b></span></td>
                    <td className="td hidden sm:table-cell">{fmtNum(c.posts)}</td>
                    <td className="td hidden sm:table-cell">{fmtNum(c.comments)}</td>
                    <td className="td font-bold">{fmtNum(c.activeMembers)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-2 2xl:col-span-1">
          <CardHeader icon={ShieldCheck} title="Moderation & Controls" />
          <div className="grid grid-cols-2 gap-3 px-4 pb-5 sm:grid-cols-3 sm:px-5 lg:grid-cols-2">
            {moderation.map(([label, n, Icon, tone, to]) => (
              <button key={label} type="button" onClick={() => navigate(to)} className={cx("rounded-2xl border p-3 text-left transition hover:shadow-card active:scale-[.98] sm:p-4", tone)}>
                <Icon size={22} />
                <span className="mt-2 block text-sm font-bold text-theme-ink">{label}</span>
                <span className="text-2xl font-extrabold">{n}</span>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {form === "community" && <CommunityForm open onClose={() => setForm(null)} />}
      {form === "group" && <GroupForm open onClose={() => setForm(null)} />}
      {form === "challenge" && <ChallengeForm open onClose={() => setForm(null)} />}
      {form === "event" && <EventForm open onClose={() => setForm(null)} />}
      {form === "expert" && <ExpertForm open onClose={() => setForm(null)} />}
      {form === "resource" && <ResourceForm open onClose={() => setForm(null)} />}
      {form === "announcement" && <AnnouncementForm open onClose={() => setForm(null)} />}
    </>
  );
}
