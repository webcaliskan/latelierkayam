"use client";

import { FirebaseError } from "firebase/app";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { get, ref } from "firebase/database";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { getDb, getFirebaseAuth } from "@/lib/firebase";
import { DB_ROOT } from "@/lib/site";

function useAdmin() {
  const [state, setState] = useState<{ user: User | null; isAdmin: boolean; loading: boolean }>({
    user: null,
    isAdmin: false,
    loading: true,
  });

  useEffect(
    () =>
      onAuthStateChanged(getFirebaseAuth(), async (user) => {
        if (!user) return setState({ user: null, isAdmin: false, loading: false });
        let isAdmin = false;
        try {
          isAdmin = (await get(ref(getDb(), `${DB_ROOT}/admins/${user.uid}`))).val() === true;
        } catch {
          isAdmin = false;
        }
        setState({ user, isAdmin, loading: false });
      }),
    [],
  );

  return state;
}

function loginErrorMessage(error: unknown): string {
  const code = error instanceof FirebaseError ? error.code : "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/invalid-email":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "E-mail ou mot de passe incorrect.";
    case "auth/user-disabled":
      return "Ce compte a été désactivé.";
    case "auth/too-many-requests":
      return "Trop de tentatives. Réessayez dans quelques minutes ou réinitialisez votre mot de passe.";
    case "auth/network-request-failed":
      return "Connexion au serveur impossible. Vérifiez votre réseau.";
    case "auth/operation-not-allowed":
      return "La connexion par e-mail n'est pas activée dans Firebase (Authentication > Sign-in method).";
    default:
      return "Connexion impossible. Réessayez.";
  }
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    setInfo(null);
    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password);
    } catch (err) {
      setError(loginErrorMessage(err));
    } finally {
      setPending(false);
    }
  };

  const onForgotPassword = async () => {
    setError(null);
    setInfo(null);
    if (!email.trim()) return setError("Saisissez votre e-mail ci-dessus, puis cliquez à nouveau.");
    try {
      await sendPasswordResetEmail(getFirebaseAuth(), email.trim());
    } catch (err) {
      // Same message on unknown e-mails so the form does not reveal which accounts exist.
      if (err instanceof FirebaseError && err.code !== "auth/user-not-found" && err.code !== "auth/invalid-email") {
        return setError(loginErrorMessage(err));
      }
    }
    setInfo("Si un compte existe pour cet e-mail, un lien de réinitialisation vient d'être envoyé.");
  };

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-sm py-20">
      <h1 className="text-4xl">Espace atelier</h1>
      <p className="mt-2 text-sm text-stone">Connexion réservée à l&apos;administratrice.</p>
      <div className="mt-8 space-y-4">
        <div>
          <label htmlFor="email" className="label">E-mail</label>
          <input id="email" type="email" autoComplete="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password" className="label">Mot de passe</label>
          <input id="password" type="password" autoComplete="current-password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      {info && <p role="status" className="mt-4 text-sm text-gold-deep">{info}</p>}
      <button type="submit" className="btn-primary mt-6 w-full" disabled={pending}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
      <button type="button" onClick={onForgotPassword} className="mt-4 w-full text-center text-sm text-stone underline underline-offset-4 hover:text-ink">
        Mot de passe oublié ?
      </button>
    </form>
  );
}

export function AdminGate({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading } = useAdmin();

  if (loading) return <p className="py-20 text-center text-stone">Chargement…</p>;
  if (!user) return <LoginForm />;
  if (!isAdmin) {
    return (
      <div className="py-20 text-center">
        <p className="font-serif text-3xl">Accès refusé</p>
        <p className="mt-2 text-sm text-stone">Ce compte n&apos;a pas les droits d&apos;administration.</p>
        <p className="mx-auto mt-6 max-w-md text-sm text-stone">
          Pour l&apos;autoriser, ajoutez ce nœud dans la Realtime Database de Firebase :
        </p>
        <code className="mx-auto mt-2 block max-w-md break-all bg-cream px-3 py-2 text-sm select-all">
          {DB_ROOT} / admins / {user.uid} = true
        </code>
        <button type="button" className="btn-outline mt-6" onClick={() => signOut(getFirebaseAuth())}>
          Se déconnecter
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4 border-b border-sand pb-4 text-sm">
        <p className="text-stone">Connectée : {user.email}</p>
        <button type="button" className="underline underline-offset-4 hover:text-gold-deep" onClick={() => signOut(getFirebaseAuth())}>
          Se déconnecter
        </button>
      </div>
      {children}
    </>
  );
}
