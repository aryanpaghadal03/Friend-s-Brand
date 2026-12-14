import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  if (user) return <Navigate to={location.state?.from || "/account"} replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      if (isRegister) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate(location.state?.from || "/account", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          requestError.response?.data?.message ||
          "We could not complete that request.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-xl px-5 py-16 lg:py-24">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">
        {isRegister ? "Join the circle" : "Welcome back"}
      </p>
      <h1 className="font-serif text-5xl tracking-[-0.04em]">
        {isRegister ? "Create your account" : "Sign in"}
      </h1>
      <form onSubmit={submit} className="mt-10 space-y-6">
        {isRegister && (
          <label className="block text-xs font-bold uppercase tracking-[0.15em]">
            Name
            <input
              required
              minLength="2"
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              className="mt-2 block w-full border-b border-[#19332c] bg-transparent px-0 py-3 text-base font-normal normal-case tracking-normal outline-none"
            />
          </label>
        )}
        <label className="block text-xs font-bold uppercase tracking-[0.15em]">
          Email
          <input
            required
            type="email"
            value={form.email}
            onChange={(event) =>
              setForm({ ...form, email: event.target.value })
            }
            className="mt-2 block w-full border-b border-[#19332c] bg-transparent px-0 py-3 text-base font-normal normal-case tracking-normal outline-none"
          />
        </label>
        <label className="block text-xs font-bold uppercase tracking-[0.15em]">
          Password
          <input
            required
            minLength="8"
            type="password"
            value={form.password}
            onChange={(event) =>
              setForm({ ...form, password: event.target.value })
            }
            className="mt-2 block w-full border-b border-[#19332c] bg-transparent px-0 py-3 text-base font-normal normal-case tracking-normal outline-none"
          />
        </label>
        {error && <p className="text-sm text-[#c96e4b]">{error}</p>}
        <button
          disabled={isSubmitting}
          className="w-full bg-[#19332c] px-5 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#f6f2eb] disabled:opacity-50"
        >
          {isSubmitting
            ? "Working..."
            : isRegister
              ? "Create account"
              : "Sign in"}
        </button>
      </form>
      <p className="mt-8 text-sm text-[#6d7d75]">
        {isRegister ? "Already a member?" : "New to the brand?"}{" "}
        <Link
          className="font-bold text-[#19332c] underline"
          to={isRegister ? "/login" : "/register"}
        >
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}
