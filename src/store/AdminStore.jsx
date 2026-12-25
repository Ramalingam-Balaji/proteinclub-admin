import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { seed } from "../data/seed";
import { resetMockRequests } from "../api/mockCommunityApi";

// Mock admin store. Every change is kept in localStorage so the panel works
// before the backend exists. Replace these functions with calls to the admin
// APIs (/api/v1/admin/...) when they are ready; the pages only use the
// functions returned by useAdmin().

const STORAGE_KEY = "pc_admin_data_v2";
const AUTH_KEY = "pc_admin_session";

const AdminContext = createContext(null);

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...structuredClone(seed), ...JSON.parse(raw) };
  } catch {
    /* fall back to the seed */
  }
  return structuredClone(seed);
};

let counter = 0;
export const newId = (prefix = "id") => `${prefix}${Date.now().toString(36)}${(counter++).toString(36)}`;

export function AdminProvider({ children }) {
  const [data, setData] = useState(load);
  const [toasts, setToasts] = useState([]);
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(AUTH_KEY));
    } catch {
      return null;
    }
  });
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const toast = useCallback((message, tone = "success") => {
    const id = newId("t");
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const log = useCallback((type, title, sub = "") => {
    setData((d) => ({ ...d, activity: [{ id: newId("a"), type, title, sub, at: new Date().toISOString() }, ...d.activity].slice(0, 60) }));
  }, []);

  const create = useCallback((col, item, prefix = col.slice(0, 2)) => {
    // eslint-disable-next-line no-unused-vars
    const { id: _ignored, ...rest } = item;
    const record = { ...rest, id: newId(prefix), createdAt: new Date().toISOString() };
    setData((d) => ({ ...d, [col]: [record, ...d[col]] }));
    return record;
  }, []);

  const update = useCallback((col, id, patch) => {
    setData((d) => ({ ...d, [col]: d[col].map((x) => (x.id === id ? { ...x, ...(typeof patch === "function" ? patch(x) : patch) } : x)) }));
  }, []);

  const remove = useCallback((col, id) => {
    setData((d) => ({ ...d, [col]: d[col].filter((x) => x.id !== id) }));
  }, []);

  const setSettings = useCallback((section, patch) => {
    setData((d) => ({ ...d, settings: { ...d.settings, [section]: Array.isArray(patch) ? patch : { ...d.settings[section], ...patch } } }));
  }, []);

  const resetData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    resetMockRequests();
    window.dispatchEvent(new Event("leader-requests-changed"));
    setData(structuredClone(seed));
  }, []);

  const login = useCallback((user) => {
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(user));
    setSession(user);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(AUTH_KEY);
    setSession(null);
  }, []);

  // Lookups used across pages
  const lookups = useMemo(() => {
    const byId = (col) => Object.fromEntries(data[col].map((x) => [x.id, x]));
    return { member: byId("members"), community: byId("communities"), challenge: byId("challenges"), expert: byId("experts"), reward: byId("rewards") };
  }, [data]);

  const value = useMemo(
    () => ({ data, lookups, create, update, remove, setSettings, resetData, log, toast, toasts, session, login, logout }),
    [data, lookups, create, update, remove, setSettings, resetData, log, toast, toasts, session, login, logout]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export const useAdmin = () => useContext(AdminContext);
