import { API_URL } from "./config";

const API = `${API_URL}/api`;

export function getToken() {
  return localStorage.getItem("token");
}

export function logout() {
  localStorage.removeItem("token");
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Login failed");
  localStorage.setItem("token", data.token);
  return data.user;
}

export async function register(username: string, email: string, password: string) {
  const res = await fetch(`${API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Register failed");
  return data;
}

export async function saveRun(run: {
  wpm: number;
  accuracy: number;
  durationMs: number;
  textLength: number;
  keystrokes: unknown[];
  mode?: string;
}) {
  const token = getToken();
  if (!token) return null; // not logged in, skip saving

  const res = await fetch(`${API}/runs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(run),
  });
  if (!res.ok) throw new Error("Could not save run");
  return res.json();
}
export async function getRuns() {
  const token = getToken();
  if (!token) return [];

  const res = await fetch(`${API}/runs`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Could not load history");
  return res.json();
}
export async function getBestRun(): Promise<{ wpm: string; keystrokes: { kind: string; time: number }[] } | null> {
  const token = getToken();
  if (!token) return null;
  const res = await fetch(`${API}/runs/best`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}
async function post(path: string, body: object) {
  const res = await fetch(`${API}/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

export const verifyEmail = (token: string) => post("verify", { token });
export const resendVerify = (email: string) => post("resend", { email });
export const forgotPassword = (email: string) => post("forgot", { email });
export const resetPassword = (token: string, password: string) =>
  post("reset", { token, password });

export async function getStreak(): Promise<{ streak: number; playedToday: boolean } | null> {
  const token = getToken();
  if (!token) return null;
  const res = await fetch(`${API}/runs/streak`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}