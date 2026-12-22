import { useState } from "react";
import { Lock, LogIn, User } from "lucide-react";
import logo from "../assets/logo.png";
import { useAdmin } from "../store/AdminStore";
import { Button } from "../components/ui";

// Demo sign-in only. Replace with the admin auth API (JWT) before going live.
const DEMO = { username: "admin", password: "admin123" };

export default function Login() {
  const { login } = useAdmin();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (form.username.trim() === DEMO.username && form.password === DEMO.password) {
      login({ name: "Manoj Kumar", role: "Super Admin" });
    } else {
      setError("Wrong username or password.");
    }
  };

  return (
    <div className="flex min-h-full items-center justify-center bg-gradient-to-br from-theme-primary-deep via-theme-primary to-theme-primary-bright p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
        <img src={logo} alt="EatProtein" className="mx-auto h-10" />
        <h1 className="mt-5 text-center text-2xl font-extrabold">Protein Club Admin</h1>
        <p className="mt-1 text-center text-sm text-theme-ink-muted">Sign in to manage communities, challenges and the family game.</p>
        <label className="relative mt-6 block">
          <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-ink-muted" />
          <input className="input pl-9" placeholder="Username" autoComplete="username" value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} />
        </label>
        <label className="relative mt-3 block">
          <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-ink-muted" />
          <input type="password" className="input pl-9" placeholder="Password" autoComplete="current-password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />
        </label>
        {error && <p className="mt-2 text-sm font-semibold text-red-600">{error}</p>}
        <Button type="submit" size="lg" icon={LogIn} className="mt-5 w-full">Sign in</Button>
        <p className="mt-4 rounded-xl bg-theme-surface p-3 text-center text-xs text-theme-ink-muted">Demo login: <b>admin</b> / <b>admin123</b></p>
      </form>
    </div>
  );
}
