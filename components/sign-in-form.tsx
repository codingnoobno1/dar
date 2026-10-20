"use client";

import { useState } from "react";
import { signIn, signInUaePass } from "@/lib/actions";

const roles = [
  { id: "buyer", title: "Buyer", copy: "Bid on properties", email: "alex.chen@demo.com" },
  { id: "seller", title: "Seller", copy: "List and manage properties", email: "seller@demo.com" },
  { id: "operator", title: "Operator", copy: "Manage auctions and operations", email: "operator@demo.com" },
] as const;

export function SignInForm({ error }: { error?: string }) {
  const [role, setRole] = useState<(typeof roles)[number]["id"]>("buyer");
  const [showPassword, setShowPassword] = useState(false);
  const selected = roles.find((item) => item.id === role) ?? roles[0];

  return (
    <form action={signIn} className="grid items-start gap-4 xl:grid-cols-[1.05fr_0.95fr]">
      <section className="panel">
        <h2 className="mb-3 text-lg font-semibold">Sign in with email</h2>
        {error ? <div className="banner bad">{error}</div> : null}
        <div className="grid gap-3">
          <label className="field">
            Email address
            <input name="email" type="email" defaultValue={selected.email} key={selected.email} required />
          </label>
          <label className="field">
            Password
            <span className="relative block">
              <input name="password" type={showPassword ? "text" : "password"} defaultValue="demo1234" required className="w-full pr-16" />
              <button type="button" className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted" onClick={() => setShowPassword((value) => !value)}>
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
          </label>
          <input type="hidden" name="role" value={role} />
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="remember" defaultChecked /> Remember me
            </label>
            <a className="text-teal" href="/forgot">Forgot password?</a>
          </div>
          <button className="btn btn-teal" type="submit">Sign in</button>
        </div>
        <p className="my-3 text-center text-xs tracking-[0.2em] text-muted">OR</p>
        <button className="btn btn-line w-full" type="submit" formAction={signInUaePass}>
          Continue with UAE Pass
        </button>
        <p className="mt-3 text-xs text-muted">Demo password demo1234 for every role. UAE Pass opens the buyer demo.</p>
      </section>

      <div className="grid gap-4">
        <section className="panel">
          <h2 className="text-lg font-semibold">Select your role</h2>
          <p className="lede mb-3">Choose how you&apos;ll use the platform.</p>
          <div className="grid grid-cols-3 gap-2">
            {roles.map((item) => (
              <button key={item.id} type="button" className={`choice ${role === item.id ? "on" : ""}`} onClick={() => setRole(item.id)}>
                <strong>{item.title}</strong>
                <span className="mt-1 block text-xs text-muted">{item.copy}</span>
              </button>
            ))}
          </div>
        </section>
        <section className="panel" style={{ background: "#fff9ef" }}>
          <h2 className="text-lg font-semibold">Two-step verification</h2>
          <p className="lede mb-3">Optional in this demo. If you enter a code, it must be 248103.</p>
          <label className="field">
            Verification code
            <input name="otp" inputMode="numeric" defaultValue="248103" aria-label="Verification code" />
          </label>
          <p className="mt-2 text-sm text-teal">Resend code is simulated and does not send email.</p>
        </section>
      </div>
    </form>
  );
}
