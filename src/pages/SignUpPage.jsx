import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageCover from "../components/shell/PageCover";
import { Field } from "../components/ui/Field";
import { useT } from "../hooks/useT";
import { signUpWithEmail } from "../services/backend/sessionService";
import AccountLayout from "./account/AccountLayout";
import { planStorageKey, usePickedPlan } from "./account/usePickedPlan";

const shortestPassword = 6;

export default function SignUpPage({ setSession }) {
  const t = useT();
  const navigate = useNavigate();
  const plan = usePickedPlan();
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const change = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError(t("Enter an email and a password.", "ईमेल और पासवर्ड लिखें।", "Email aur password likho."));
      return;
    }
    if (form.password.length < shortestPassword) {
      setError(t(`Use at least ${shortestPassword} characters for the password.`, `पासवर्ड में कम से कम ${shortestPassword} अक्षर रखें।`, `Password mein kam se kam ${shortestPassword} characters rakho.`));
      return;
    }
    setBusy(true);
    setError("");
    try {
      const session = await signUpWithEmail({ ...form, email: form.email.trim() });
      localStorage.setItem(planStorageKey, plan.id);
      // No session yet means the address has to be confirmed first
      if (session?.isAuthenticated) {
        setSession?.(session);
        navigate(`/dashboard?plan=${plan.id}`);
      } else {
        setSent(true);
      }
    } catch (problem) {
      const message = String(problem?.message || "");
      setError(
        !message || message.includes("422")
          ? t("That email may already have an account, or the password is too easy to guess.", "इस ईमेल से शायद खाता पहले से है, या पासवर्ड बहुत आसान है।", "Is email se shayad account pehle se hai, ya password bahut aasaan hai.")
          : message,
      );
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <main>
        <PageCover>
          <h1 className="t-1">{t("Check your email", "अपना ईमेल देखें", "Apna email dekho")}</h1>
          <p className="lede">
            {t(`We sent a link to ${form.email}. Open it, then sign in.`, `${form.email} पर एक लिंक भेजा है। उसे खोलें, फिर साइन इन करें।`, `${form.email} par ek link bheja hai. Use kholo, phir sign in karo.`)}
          </p>
          <Link to="/signin" className="btn btn-rope btn-lg mt-6">
            {t("Go to sign in", "साइन इन पर जाएं", "Sign in par jao")}
          </Link>
        </PageCover>
      </main>
    );
  }

  return (
    <AccountLayout
      plan={plan}
      title={t("Make your account", "अपना खाता बनाएं", "Apna account banao")}
      text={t("So your cover and payouts follow you to any phone.", "ताकि आपका कवर और भुगतान हर फ़ोन पर साथ रहें।", "Taaki aapka cover aur payouts har phone par saath rahein.")}
    >
      <form className="account-form" onSubmit={submit} noValidate>
        <Field id="fullName" label={t("Your name", "आपका नाम", "Aapka naam")}>
          <input id="fullName" className="input" autoComplete="name" maxLength={60} value={form.fullName} onChange={change("fullName")} />
        </Field>
        <Field id="email" label={t("Email", "ईमेल", "Email")}>
          <input id="email" type="email" className="input" autoComplete="email" inputMode="email" value={form.email} onChange={change("email")} />
        </Field>
        <Field id="password" label={t("Password", "पासवर्ड", "Password")} hint={t(`At least ${shortestPassword} characters.`, `कम से कम ${shortestPassword} अक्षर।`, `Kam se kam ${shortestPassword} characters.`)}>
          <input id="password" type="password" className="input" autoComplete="new-password" aria-describedby="password-note" value={form.password} onChange={change("password")} />
        </Field>
        {error ? (
          <p className="note" data-level="stop" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn btn-rope btn-lg" disabled={busy}>
          {busy ? <span className="waiting" aria-hidden="true" /> : null}
          {busy ? t("Making your account", "खाता बन रहा है", "Account ban raha hai") : t("Make my account", "मेरा खाता बनाएं", "Mera account banao")}
        </button>
        <p>
          {t("Already have one?", "पहले से खाता है?", "Pehle se account hai?")} <Link to={`/signin?plan=${plan.id}`}>{t("Sign in", "साइन इन करें", "Sign in karo")}</Link>
        </p>
      </form>
    </AccountLayout>
  );
}
