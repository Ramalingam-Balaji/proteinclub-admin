import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Download } from "lucide-react";
import { useAdmin } from "../store/AdminStore";
import { Button, Card, CardHeader, PageHeader } from "../components/ui";
import { downloadCsv, fmtCompact, fmtNum } from "../utils/format";

const COLORS = ["#006B63", "#FF6A00", "#7CC242", "#0EA5E9", "#8B5CF6", "#F59E0B", "#EF4444"];
const tip = { contentStyle: { borderRadius: 12, border: "1px solid #e2e8e6" } };

export default function Reports() {
  const { data } = useAdmin();

  const communityRows = useMemo(() => [...data.communities].sort((a, b) => b.members - a.members).map((c) => ({ name: c.name.replace(" Community", ""), members: c.members, active: c.activeMembers, posts: c.posts, comments: c.comments, engagement: c.engagement })), [data.communities]);
  const challengeRows = data.challenges.filter((c) => c.participants > 0).map((c) => ({ name: c.title.replace(" Challenge", ""), joined: c.participants, finished: c.completed, rate: Math.round((c.completed / c.participants) * 100) }));
  const familyStage = [
    { name: "Days 1–7 Nutrition", value: data.families.filter((f) => f.currentDay <= 7).length },
    { name: "Days 8–14 Fitness", value: data.families.filter((f) => f.currentDay > 7 && f.currentDay <= 14).length },
    { name: "Days 15–21 Happiness", value: data.families.filter((f) => f.currentDay > 14).length },
  ];
  const orderStatus = ["payment_pending", "confirmed", "packed", "shipped", "out_for_delivery", "delivered", "cancelled"].map((s) => ({ name: s.replace(/_/g, " "), value: data.kitOrders.filter((o) => o.status === s).length })).filter((x) => x.value);
  const goalMix = Object.entries(data.members.reduce((acc, m) => ({ ...acc, [m.goal]: (acc[m.goal] || 0) + 1 }), {})).map(([name, value]) => ({ name, value }));
  const eventRows = data.events.map((e) => ({ name: e.title.length > 22 ? `${e.title.slice(0, 22)}…` : e.title, registered: e.registered, capacity: e.capacity }));

  return (
    <>
      <PageHeader title="Reports" highlight="& Analytics" sub="Growth, engagement, programs and kit sales. Charts use the sample data until the API is connected."
        actions={<Button tone="outline" icon={Download} onClick={() => downloadCsv("community-report.csv", communityRows)}>Export community report</Button>} />

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title="Member growth" sub="Registered members by month" />
          <div className="h-72 px-3 pb-4">
            <ResponsiveContainer>
              <LineChart data={data.memberGrowth} margin={{ top: 8, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#e7efed" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis yAxisId="m" tickLine={false} axisLine={false} tickFormatter={fmtCompact} width={44} />
                <YAxis yAxisId="e" orientation="right" tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} width={40} />
                <Tooltip {...tip} formatter={(v, n) => (n === "Members" ? fmtNum(v) : `${v}%`)} />
                <Legend />
                <Line yAxisId="m" type="monotone" dataKey="members" name="Members" stroke="#006B63" strokeWidth={2.5} dot={false} />
                <Line yAxisId="e" type="monotone" dataKey="engagement" name="Engagement" stroke="#FF6A00" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Members and active members by community" sub="Active = posted, commented or logged in the last 30 days" />
          <div className="h-72 px-3 pb-4">
            <ResponsiveContainer>
              <BarChart data={communityRows} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#e7efed" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} tick={{ fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={fmtCompact} width={44} />
                <Tooltip {...tip} formatter={(v) => fmtNum(v)} />
                <Legend />
                <Bar dataKey="members" name="Members" fill="#006B63" radius={[6, 6, 0, 0]} />
                <Bar dataKey="active" name="Active" fill="#7CC242" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Challenge completion" sub="Members who joined vs finished every day" />
          <div className="h-72 px-3 pb-4">
            <ResponsiveContainer>
              <BarChart data={challengeRows} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
                <CartesianGrid stroke="#e7efed" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} tickFormatter={fmtCompact} />
                <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={150} tick={{ fontSize: 11 }} />
                <Tooltip {...tip} formatter={(v) => fmtNum(v)} />
                <Legend />
                <Bar dataKey="joined" name="Joined" fill="#0EA5E9" radius={[0, 6, 6, 0]} />
                <Bar dataKey="finished" name="Finished" fill="#FF6A00" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Event registrations" sub="Registered vs capacity" />
          <div className="h-72 px-3 pb-4">
            <ResponsiveContainer>
              <BarChart data={eventRows} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#e7efed" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} tick={{ fontSize: 10 }} />
                <YAxis tickLine={false} axisLine={false} width={40} />
                <Tooltip {...tip} />
                <Legend />
                <Bar dataKey="capacity" name="Capacity" fill="#cfe3e0" radius={[6, 6, 0, 0]} />
                <Bar dataKey="registered" name="Registered" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="grid gap-5 md:grid-cols-3 xl:col-span-2">
          {[["Family game stage", familyStage, "Families by current day"], ["Kit orders by status", orderStatus, "All orders"], ["Member goals", goalMix, "From onboarding (sample members)"]].map(([title, rows, sub]) => (
            <Card key={title}>
              <CardHeader title={title} sub={sub} />
              <div className="h-64 px-2 pb-4">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={rows} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                      {rows.map((r, i) => <Cell key={r.name} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip {...tip} />
                    <Legend wrapperStyle={{ fontSize: 12, textTransform: "capitalize" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
