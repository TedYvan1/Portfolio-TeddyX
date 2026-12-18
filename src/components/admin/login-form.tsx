"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, { error: null });
  return (
    <form action={action} className="mt-6 grid gap-5">
      {state.error && <p role="alert" className="mono border-2 border-danger px-3 py-2 text-[12.5px] text-danger uppercase">{state.error}</p>}
      <div className="field">
        <label htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} />
      </div>
      <div className="field">
        <label htmlFor="password">Mot de passe</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <button type="submit" className="btn btn-primary mt-2 w-full" disabled={pending}>
        {pending ? "Connexion…" : "Se connecter →"}
      </button>
    </form>
  );
}
