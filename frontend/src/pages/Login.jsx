import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { FaBolt, FaArrowRight } from "react-icons/fa";

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Clear any stale login state so the login page always starts with a clean slate.
  useEffect(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }, []);

  const submit = async (e) => { e.preventDefault(); setError(""); setLoading(true); try { const { data } = await api.post("/auth/login", form); localStorage.setItem("token", data.token); localStorage.setItem("user", JSON.stringify(data.user)); navigate("/workspace"); } catch (err) { setError(err.response?.data?.message || "Unable to sign in"); } finally { setLoading(false); } };
  return <div className="min-h-screen bg-[#f5f7f4] px-4 py-8"><div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-2">
    <div className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between"><div><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-500"><FaBolt /></span><span className="text-lg font-bold">GridShare</span></div><div className="mt-24 max-w-md"><p className="text-sm font-semibold uppercase tracking-[.2em] text-emerald-400">Smart energy network</p><h1 className="mt-4 text-5xl font-bold leading-tight">Share energy.<br/>Use it wisely.</h1><p className="mt-6 text-slate-400">A simple workspace for producers, consumers and the people managing the network.</p></div></div><p className="text-sm text-slate-500">Decentralized Energy Sharing System</p></div>
    <div className="flex items-center p-6 sm:p-10"><form onSubmit={submit} className="mx-auto w-full max-w-md"><div className="mb-10 lg:hidden"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-600 text-white"><FaBolt /></span><b>GridShare</b></div></div><p className="text-sm font-semibold text-emerald-600">Welcome back</p><h2 className="mt-2 text-3xl font-bold">Sign in to your workspace</h2><p className="mt-2 text-slate-500">Monitor your energy activity in one place.</p>{error && <div className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}<label className="mt-8 block text-sm font-semibold">Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-emerald-500 focus:bg-white" placeholder="you@example.com"/></label><label className="mt-5 block text-sm font-semibold">Password<input type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-emerald-500 focus:bg-white" placeholder="••••••••"/></label><button disabled={loading} className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60">{loading ? "Signing in..." : "Continue"}<FaArrowRight /></button><p className="mt-6 text-center text-sm text-slate-500">New to GridShare? <Link className="font-semibold text-emerald-600 hover:text-emerald-700" to="/register">Create an account</Link></p></form></div>
  </div></div>;
}
export default Login;
