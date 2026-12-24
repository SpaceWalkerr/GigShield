import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Field } from "../components/ui/Field";
import { useT } from "../hooks/useT";
import { signInWithEmail } from "../services/backend/sessionService";
import AccountLayout from "./account/AccountLayout";
import { planStorageKey, usePickedPlan } from "./account/usePickedPlan";

export default function SignInPage({ setSession }) {
  const t = useT();
  const navigate = useNavigate();
  const plan = usePickedPlan();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError(t("Enter your email and password.", "अपना ईमेल और पासवर्ड लिखें।", "Apna email aur password likho."));
      return;
    }
    setBusy(true);
    setError("");
    try {
      const session = await signInWithEmail({ email: email.trim(), password });
      localStorage.setItem(planStorageKey, plan.id);
      setSession?.(session);
      navigate(`/dashboard?plan=${plan.id}`);
    } catch (problem) {
      setError(problem?.message || t("That didn't work. Check both and try again.", "यह काम नहीं किया। दोनों जांचें और फिर कोशिश करें।", "Yeh kaam nahin kiya. Dono check karo aur phir try karo."));
      setBusy(false);
    }
  };

  return (
    <AccountLayout
      plan={plan}
      title={t("Welcome back", "वापसी पर स्वागत है", "Welcome back")}
      text={t("Sign in to see your cover and payouts.", "अपना कवर और भुगतान देखने के लिए साइन इन करें।", "Apna cover aur payouts dekhne ke liye sign in karo.")}
    >
      <form className="account-form" onSubmit={submit} noValidate>
        <Field id="email" label={t("Email", "ईमेल", "Email")}>
          <input id="email" type="email" className="input" autoComplete="email" inputMode="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </Field>
        <Field id="password" label={t("Password", "पासवर्ड", "Password")}>
          <input id="password" type="password" className="input" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </Field>
        {error ? (
          <p className="note" data-level="stop" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn btn-rope btn-lg" disabled={busy}>
          {busy ? <span className="waiting" aria-hidden="true" /> : null}
          {busy ? t("Signing in", "साइन इन हो रहा है", "Sign in ho raha hai") : t("Sign in", "साइन इन करें", "Sign in karo")}
        </button>
        <p>
          {t("New here?", "यहां नए हैं?", "Yahan naye ho?")} <Link to={`/signup?plan=${plan.id}`}>{t("Make an account", "खाता बनाएं", "Account banao")}</Link>
        </p>
      </form>
    </AccountLayout>
  );
}
