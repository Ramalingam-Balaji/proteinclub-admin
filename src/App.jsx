import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import { useAdmin } from "./store/AdminStore";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Communities = lazy(() => import("./pages/Communities"));
const LeaderRequests = lazy(() => import("./pages/LeaderRequests"));
const Groups = lazy(() => import("./pages/Groups"));
const Members = lazy(() => import("./pages/Members"));
const Posts = lazy(() => import("./pages/Posts"));
const Challenges = lazy(() => import("./pages/Challenges"));
const FamilyGame = lazy(() => import("./pages/FamilyGame"));
const Events = lazy(() => import("./pages/Events"));
const Experts = lazy(() => import("./pages/Experts"));
const Resources = lazy(() => import("./pages/Resources"));
const OrderHistory = lazy(() => import("./pages/OrderHistory"));
const Rewards = lazy(() => import("./pages/Rewards"));
const Announcements = lazy(() => import("./pages/Announcements"));
const Reports = lazy(() => import("./pages/Reports"));
const Settings = lazy(() => import("./pages/Settings"));

const Loading = () => <div className="flex h-64 items-center justify-center text-theme-ink-muted">Loading…</div>;

export default function App() {
  const { session } = useAdmin();
  if (!session) return <Login />;
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="communities" element={<Communities />} />
          <Route path="leader-requests" element={<LeaderRequests />} />
          <Route path="groups" element={<Groups />} />
          <Route path="members" element={<Members />} />
          <Route path="posts" element={<Posts />} />
          <Route path="challenges" element={<Challenges />} />
          <Route path="family-game" element={<FamilyGame />} />
          <Route path="events" element={<Events />} />
          <Route path="experts" element={<Experts />} />
          <Route path="resources" element={<Resources />} />
          <Route path="orders" element={<OrderHistory />} />
          <Route path="rewards" element={<Rewards />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
