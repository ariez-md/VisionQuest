import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Compass } from "lucide-react";

import AuthShell from "@/components/auth-shell";
import { PillField } from "@/components/pill-field";
import { useApp } from "@/context/app-context";
import { notify } from "@/lib/notify";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login, loginDemo } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [demoLoading, setDemoLoading] = useState(false);

  function updateField(setter, key) {
    return (event) => {
      setter(event.target.value);
      setFormError("");
      setErrors((previous) => {
        if (!previous[key]) return previous;
        const next = { ...previous };
        delete next[key];
        return next;
      });
    };
  }

  function focusField(id) {
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const nextErrors = {};
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      nextErrors.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(cleanEmail)) {
      nextErrors.email = "That email address doesn't look right.";
    }
    if (!password) {
      nextErrors.password = "Enter your password.";
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      focusField(Object.keys(nextErrors)[0]);
      return;
    }

    const result = await login({ email: cleanEmail, password });
    if (!result.ok) {
      setFormError(result.error);
      focusField("email");
      return;
    }

    notify({ title: "Welcome back", icon: Compass });
    navigate("/dashboard");
  }

  async function handleDemo() {
    setFormError("");
    setDemoLoading(true);
    const result = await loginDemo();
    setDemoLoading(false);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    notify({ title: "Demo ready", icon: Compass });
    navigate("/dashboard");
  }

  return (
    <AuthShell
      title="VisionQuest"
      subtitle="Log in and continue conquering your day."
    >
      <form onSubmit={handleSubmit} noValidate className="vq-stagger grid gap-3">
        <PillField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={updateField(setEmail, "email")}
          error={errors.email}
        />

        <PillField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={updateField(setPassword, "password")}
          error={errors.password}
        />

        {formError && (
          <p role="alert" className="px-5 text-xs text-[#E9A28C] sm:px-6">
            {formError}
          </p>
        )}

        <p className="px-1 text-right text-xs text-[#9A8248]">
          <Link
            to="/forgot-password"
            className="vq-hit-slop inline-block py-1.5 underline decoration-[#9A8248]/30 underline-offset-4 transition-colors hover:text-[#D9B65C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4B94A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0703]"
          >
            Forgot password?
          </Link>
        </p>

        <button
          type="submit"
          className="vq-gold-button mt-2 h-[3.5rem] w-full rounded-full text-base font-semibold sm:h-[3.75rem]"
        >
          Log in
        </button>
      </form>

      <div className="vq-rise mt-5" style={{ animationDelay: "240ms" }}>
        <div className="flex items-center gap-3 px-1" aria-hidden>
          <span className="h-px flex-1 bg-[#9A8248]/25" />
          <span className="text-xs text-[#9A8248]">or</span>
          <span className="h-px flex-1 bg-[#9A8248]/25" />
        </div>

        <button
          type="button"
          onClick={handleDemo}
          disabled={demoLoading}
          className="mt-5 h-[3.25rem] w-full rounded-full border border-[#9A8248]/40 text-sm font-medium text-[#E7D3A8] transition-colors hover:border-[#D9B65C]/70 hover:text-[#F3E3BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4B94A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0703] disabled:opacity-60"
        >
          {demoLoading ? "Loading the demo…" : "Open the demo account"}
        </button>
        <p className="mt-2.5 px-1 text-center text-xs leading-relaxed text-[#9A8248]">
          A sample account with history. Nothing to fill in.
        </p>
      </div>

      <p
        className="vq-rise mt-7 text-center text-sm text-[#9A8248]"
        style={{ animationDelay: "280ms" }}
      >
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          className="vq-hit-slop inline-block py-1.5 font-medium text-[#D9B65C] underline decoration-[#D9B65C]/30 underline-offset-4 transition-colors hover:text-[#EFCB74] hover:decoration-[#EFCB74]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4B94A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0703]"
        >
          Create one here.
        </Link>
      </p>
    </AuthShell>
  );
}
