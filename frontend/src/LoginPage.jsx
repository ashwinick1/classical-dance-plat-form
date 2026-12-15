import React from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  UserRound,
  PersonStanding,
  Landmark,
  CalendarDays,
  Store,
  ArrowLeft,
  Check
} from "lucide-react";

import { PageHeader } from "./SharedLayout";
import SiteFooter from "./SiteFooter";
import "./EventsPage.css";
import "./LoginPage.css";

/* Screens: login, register, otp, forgot, done
   No backend yet. Each submit has a TODO showing the API call to add later. */

const ROLES = [
  { key: "visitor", label: "Visitor / Student", text: "Browse, book events, buy and enquire", Icon: UserRound, approval: false, orgLabel: "" },
  { key: "artist", label: "Artist / Guru", text: "Profile, portfolio and enquiries", Icon: PersonStanding, approval: true, orgLabel: "Professional name" },
  { key: "academy", label: "Academy", text: "Courses, admissions and students", Icon: Landmark, approval: true, orgLabel: "Academy name" },
  { key: "organizer", label: "Event Organizer", text: "Create events and sell tickets", Icon: CalendarDays, approval: true, orgLabel: "Organization name" },
  { key: "vendor", label: "Vendor / Service", text: "Sell products, rentals and services", Icon: Store, approval: true, orgLabel: "Shop or business name" }
];

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_OK = /^[6-9]\d{9}$/; // 10-digit Indian mobile number

function Field({ label, icon: Icon, error, children }) {
  return (
    <label className={`lg-field ${error ? "has-error" : ""}`}>
      <span className="lg-label">{label}</span>
      <span className="lg-input">
        {Icon && <Icon size={18} />}
        {children}
      </span>
      {error && <span className="lg-error">{error}</span>}
    </label>
  );
}

function PasswordInput({ value, onChange, placeholder, autoComplete }) {
  const [show, setShow] = React.useState(false);
  return (
    <>
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
      <button type="button" className="lg-eye" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </>
  );
}

/* ---------------- Login ---------------- */

function LoginForm({ go }) {
  const [method, setMethod] = React.useState("email"); // email | mobile
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [otpSent, setOtpSent] = React.useState(false);
  const [otp, setOtp] = React.useState("");
  const [errors, setErrors] = React.useState({});
  const [loggedIn, setLoggedIn] = React.useState(false);

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (method === "email") {
      if (!EMAIL_OK.test(email)) er.email = "Enter a valid email address";
      if (!password) er.password = "Enter your password";
    } else if (!PHONE_OK.test(phone)) {
      er.phone = "Enter a 10-digit mobile number";
    } else if (otpSent && otp.length !== 6) {
      er.otp = "Enter the 6-digit code";
    }
    setErrors(er);
    if (Object.keys(er).length) return;

    if (method === "mobile" && !otpSent) {
      setOtpSent(true); // TODO: POST /auth/otp/send { phone }
      return;
    }
    // TODO: POST /auth/login { email, password }  or  POST /auth/otp/verify { phone, otp }
    setLoggedIn(true);
  };

  if (loggedIn) {
    return (
      <div className="lg-done">
        <span className="lg-done-icon"><Check size={30} /></span>
        <h2>You are logged in</h2>
        <p>Demo screen: the login is not connected to a server yet. After login, the user will go to the dashboard for their role.</p>
        <Link className="lg-btn" to="/">Go to home</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <h2>Welcome back</h2>
      <p className="lg-sub">Log in to book events, shop and manage your listings.</p>

      <div className="lg-switch" role="tablist">
        <button type="button" className={method === "email" ? "on" : ""} onClick={() => { setMethod("email"); setErrors({}); }}>Email</button>
        <button type="button" className={method === "mobile" ? "on" : ""} onClick={() => { setMethod("mobile"); setErrors({}); }}>Mobile OTP</button>
      </div>

      {method === "email" ? (
        <>
          <Field label="Email" icon={Mail} error={errors.email}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" autoComplete="email" />
          </Field>
          <Field label="Password" icon={Lock} error={errors.password}>
            <PasswordInput value={password} onChange={setPassword} placeholder="Your password" autoComplete="current-password" />
          </Field>
          <button type="button" className="lg-link" onClick={() => go("forgot")}>Forgot password?</button>
        </>
      ) : (
        <>
          <Field label="Mobile number" icon={Phone} error={errors.phone}>
            <input inputMode="numeric" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="10-digit number" autoComplete="tel" />
          </Field>
          {otpSent && (
            <Field label="Enter the code sent to your phone" icon={Lock} error={errors.otp}>
              <input inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} placeholder="6-digit code" className="lg-otp-input" />
            </Field>
          )}
        </>
      )}

      <button type="submit" className="lg-btn">
        {method === "mobile" && !otpSent ? "Send OTP" : "Log in"}
      </button>

      <p className="lg-switch-text">
        New here? <button type="button" className="lg-link inline" onClick={() => go("register")}>Create an account</button>
      </p>
    </form>
  );
}

/* ---------------- Register ---------------- */

function RegisterForm({ go, onRegistered }) {
  const [role, setRole] = React.useState("visitor");
  const [f, setF] = React.useState({ name: "", org: "", email: "", phone: "", password: "", confirm: "", terms: false });
  const [errors, setErrors] = React.useState({});
  const set = (k) => (v) => setF((prev) => ({ ...prev, [k]: v }));
  const current = ROLES.find((r) => r.key === role);

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = "Enter your full name";
    if (current.orgLabel && f.org.trim().length < 2) er.org = `Enter your ${current.orgLabel.toLowerCase()}`;
    if (!EMAIL_OK.test(f.email)) er.email = "Enter a valid email address";
    if (!PHONE_OK.test(f.phone)) er.phone = "Enter a 10-digit mobile number";
    if (f.password.length < 8) er.password = "Use at least 8 characters";
    if (f.confirm !== f.password) er.confirm = "Passwords do not match";
    if (!f.terms) er.terms = "Please accept the terms to continue";
    setErrors(er);
    if (Object.keys(er).length) return;
    // TODO: POST /auth/register { role, ...fields }  then send the OTP / email link
    onRegistered({ role: current, phone: f.phone, email: f.email });
  };

  return (
    <form onSubmit={submit} noValidate>
      <h2>Create your account</h2>
      <p className="lg-sub">Choose how you will use the platform.</p>

      <div className="lg-roles" role="radiogroup" aria-label="Account type">
        {ROLES.map(({ key, label, text, Icon }) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={role === key}
            className={`lg-role ${role === key ? "on" : ""}`}
            onClick={() => setRole(key)}
          >
            <Icon size={22} strokeWidth={1.6} />
            <strong>{label}</strong>
            <small>{text}</small>
          </button>
        ))}
      </div>

      {current.approval && (
        <p className="lg-note">
          {current.label} accounts are reviewed by our team before they go public. You can set up your profile right away.
        </p>
      )}

      <div className="lg-grid">
        <Field label="Full name" icon={UserRound} error={errors.name}>
          <input value={f.name} onChange={(e) => set("name")(e.target.value)} placeholder="Your name" autoComplete="name" />
        </Field>
        {current.orgLabel && (
          <Field label={current.orgLabel} icon={current.Icon} error={errors.org}>
            <input value={f.org} onChange={(e) => set("org")(e.target.value)} placeholder={current.orgLabel} />
          </Field>
        )}
        <Field label="Email" icon={Mail} error={errors.email}>
          <input type="email" value={f.email} onChange={(e) => set("email")(e.target.value)} placeholder="name@example.com" autoComplete="email" />
        </Field>
        <Field label="Mobile number" icon={Phone} error={errors.phone}>
          <input inputMode="numeric" maxLength={10} value={f.phone} onChange={(e) => set("phone")(e.target.value.replace(/\D/g, ""))} placeholder="10-digit number" autoComplete="tel" />
        </Field>
        <Field label="Password" icon={Lock} error={errors.password}>
          <PasswordInput value={f.password} onChange={set("password")} placeholder="At least 8 characters" autoComplete="new-password" />
        </Field>
        <Field label="Confirm password" icon={Lock} error={errors.confirm}>
          <PasswordInput value={f.confirm} onChange={set("confirm")} placeholder="Repeat the password" autoComplete="new-password" />
        </Field>
      </div>

      <label className={`lg-check ${errors.terms ? "has-error" : ""}`}>
        <input type="checkbox" checked={f.terms} onChange={(e) => set("terms")(e.target.checked)} />
        <span>I agree to the Terms of Use and Privacy Policy</span>
      </label>
      {errors.terms && <span className="lg-error">{errors.terms}</span>}

      <button type="submit" className="lg-btn">Create account</button>

      <p className="lg-switch-text">
        Already have an account? <button type="button" className="lg-link inline" onClick={() => go("login")}>Log in</button>
      </p>
    </form>
  );
}

/* ---------------- Verify OTP ---------------- */

function OtpForm({ info, onVerified, go }) {
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState("");
  const [resent, setResent] = React.useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (code.length !== 6) { setError("Enter the 6-digit code"); return; }
    // TODO: POST /auth/otp/verify { phone, code }
    onVerified();
  };

  return (
    <form onSubmit={submit} noValidate>
      <button type="button" className="lg-back" onClick={() => go("register")}><ArrowLeft size={16} /> Back</button>
      <h2>Verify your mobile number</h2>
      <p className="lg-sub">We sent a 6-digit code to +91 {info.phone}.</p>

      <Field label="Verification code" icon={Lock} error={error}>
        <input inputMode="numeric" maxLength={6} value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setError(""); }} placeholder="6-digit code" className="lg-otp-input" />
      </Field>

      <button type="submit" className="lg-btn">Verify and continue</button>

      <p className="lg-switch-text">
        Did not get a code?{" "}
        <button type="button" className="lg-link inline" onClick={() => setResent(true)}>
          {resent ? "Code sent again" : "Send again"}
        </button>
      </p>
    </form>
  );
}

/* ---------------- Forgot password ---------------- */

function ForgotForm({ go }) {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");
  const [sent, setSent] = React.useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!EMAIL_OK.test(email)) { setError("Enter a valid email address"); return; }
    setSent(true); // TODO: POST /auth/forgot-password { email }
  };

  if (sent) {
    return (
      <div className="lg-done">
        <span className="lg-done-icon"><Mail size={28} /></span>
        <h2>Check your email</h2>
        <p>If an account exists for {email}, we have sent a link to reset the password.</p>
        <button type="button" className="lg-btn" onClick={() => go("login")}>Back to login</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <button type="button" className="lg-back" onClick={() => go("login")}><ArrowLeft size={16} /> Back</button>
      <h2>Reset your password</h2>
      <p className="lg-sub">Enter your email and we will send you a reset link.</p>
      <Field label="Email" icon={Mail} error={error}>
        <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="name@example.com" />
      </Field>
      <button type="submit" className="lg-btn">Send reset link</button>
    </form>
  );
}

/* ---------------- Account created ---------------- */

function Done({ info }) {
  return (
    <div className="lg-done">
      <span className="lg-done-icon"><Check size={30} /></span>
      <h2>Your account is ready</h2>
      <p>
        {info.role.approval
          ? `Welcome! Your ${info.role.label} account is waiting for approval. You can complete your profile now, and it will go public once our team approves it.`
          : "Welcome! You can now book events, shop in the marketplace and send enquiries."}
      </p>
      <Link className="lg-btn" to="/">Go to home</Link>
    </div>
  );
}

/* ---------------- Page ---------------- */

export default function LoginPage({ start = "login" }) {
  const [view, setView] = React.useState(start);
  const [info, setInfo] = React.useState(null);

  return (
    <div className="ev-page lg-page">
      <PageHeader active="" />

      <main className="lg-main">
        <div className="lg-card">
          <aside className="lg-side">
            <span className="logo-placeholder">LOGO<br />PLACEHOLDER</span>
            <h1>Celebrating India's classical dance heritage</h1>
            <ul>
              <li>Book events and festivals</li>
              <li>Shop costumes, jewellery and rentals</li>
              <li>Find academies, gurus and artists</li>
              <li>List your events, products or courses</li>
            </ul>
          </aside>

          <section className="lg-form">
            {view === "login" && <LoginForm go={setView} />}
            {view === "register" && (
              <RegisterForm go={setView} onRegistered={(i) => { setInfo(i); setView("otp"); }} />
            )}
            {view === "otp" && <OtpForm info={info} go={setView} onVerified={() => setView("done")} />}
            {view === "forgot" && <ForgotForm go={setView} />}
            {view === "done" && <Done info={info} />}
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}