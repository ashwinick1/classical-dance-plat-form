
import React from "react";
import { Link, useNavigate } from "react-router-dom";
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
import { useAuth } from "./AuthContext";
import { SiteLogo } from "./SiteTheme";
import SiteFooter from "./SiteFooter";
import "./EventsPage.css";
import "./LoginPage.css";

// Vite forwards /api to the backend (see vite.config.js)
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

const ROLES = [
  {
    key: "visitor",
    label: "Visitor / Student",
    text: "Browse, book events, buy and enquire",
    Icon: UserRound,
    approval: false,
    orgLabel: ""
  },
  {
    key: "artist",
    label: "Artist / Guru",
    text: "Profile, portfolio and enquiries",
    Icon: PersonStanding,
    approval: true,
    orgLabel: "Professional name"
  },
  {
    key: "academy",
    label: "Academy",
    text: "Courses, admissions and students",
    Icon: Landmark,
    approval: true,
    orgLabel: "Academy name"
  },
  {
    key: "organizer",
    label: "Event Organizer",
    text: "Create events and sell tickets",
    Icon: CalendarDays,
    approval: true,
    orgLabel: "Organization name"
  },
  {
    key: "vendor",
    label: "Vendor / Service",
    text: "Sell products, rentals and services",
    Icon: Store,
    approval: true,
    orgLabel: "Shop or business name"
  }
];

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_OK = /^[6-9]\d{9}$/;

/* ---------------- Common Field ---------------- */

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

/* ---------------- Password Input ---------------- */

function PasswordInput({
  value,
  onChange,
  placeholder,
  autoComplete
}) {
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

      <button
        type="button"
        className="lg-eye"
        onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </>
  );
}

/* ---------------- Login ---------------- */

function LoginForm({ go }) {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [method, setMethod] = React.useState("email");

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  const [phone, setPhone] = React.useState("");
  const [otp, setOtp] = React.useState("");

  const [otpSent, setOtpSent] = React.useState(false);
  const [verificationId, setVerificationId] = React.useState("");
  const [devCode, setDevCode] = React.useState("");

  const [errors, setErrors] = React.useState({});
  const [loading, setLoading] = React.useState(false);

  const getErrorMessage = (data) => {
    if (Array.isArray(data.message)) {
      return data.message.join(", ");
    }

    return data.message || "Something went wrong. Please try again.";
  };

  const saveLogin = (data) => {
    if (!data.accessToken) {
      throw new Error("Login response did not contain an access token.");
    }

    login(data.accessToken, data.user);

    navigate("/", { replace: true });
  };

  const changeMethod = (selectedMethod) => {
    setMethod(selectedMethod);
    setErrors({});
    setOtpSent(false);
    setOtp("");
    setVerificationId("");
    setDevCode("");
  };

  const submit = async (e) => {
    e.preventDefault();

    const validationErrors = {};

    if (method === "email") {
      if (!EMAIL_OK.test(email)) {
        validationErrors.email = "Enter a valid email address";
      }

      if (!password) {
        validationErrors.password = "Enter your password";
      }
    } else {
      if (!PHONE_OK.test(phone)) {
        validationErrors.phone = "Enter a 10-digit mobile number";
      } else if (otpSent && otp.length !== 6) {
        validationErrors.otp = "Enter the 6-digit code";
      }
    }

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      let response;
      let data;

      /* Send OTP */

      if (method === "mobile" && !otpSent) {
        response = await fetch(`${API_BASE_URL}/auth/otp/send`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            phone
          })
        });

        data = await response.json();

        if (!response.ok) {
          throw new Error(getErrorMessage(data));
        }

        if (!data.verificationId) {
          throw new Error("Verification ID was not returned by the server.");
        }

        setVerificationId(data.verificationId);
        setDevCode(data.developmentOtp || "");
        setOtpSent(true);
        setErrors({});
      }

      /* Verify OTP */

      else if (method === "mobile") {
        response = await fetch(`${API_BASE_URL}/auth/otp/verify`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            phone,
            verificationId,
            otp
          })
        });

        data = await response.json();

        if (!response.ok) {
          throw new Error(getErrorMessage(data));
        }

        saveLogin(data);
      }

      /* Email Login */

      else {
        response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            password
          })
        });

        data = await response.json();

        if (!response.ok) {
          throw new Error(getErrorMessage(data));
        }

        saveLogin(data);
      }
    } catch (error) {
      setErrors({
        api: error.message || "Unable to connect to the server."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <h2>Welcome back</h2>

      <p className="lg-sub">
        Log in to book events, shop and manage your listings.
      </p>

      <div className="lg-switch" role="tablist">
        <button
          type="button"
          className={method === "email" ? "on" : ""}
          onClick={() => changeMethod("email")}
        >
          Email
        </button>

        <button
          type="button"
          className={method === "mobile" ? "on" : ""}
          onClick={() => changeMethod("mobile")}
        >
          Mobile OTP
        </button>
      </div>

      {method === "email" ? (
        <>
          <Field
            label="Email"
            icon={Mail}
            error={errors.email}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
            />
          </Field>

          <Field
            label="Password"
            icon={Lock}
            error={errors.password}
          >
            <PasswordInput
              value={password}
              onChange={setPassword}
              placeholder="Your password"
              autoComplete="current-password"
            />
          </Field>

          <button
            type="button"
            className="lg-link"
            onClick={() => go("forgot")}
          >
            Forgot password?
          </button>
        </>
      ) : (
        <>
          <Field
            label="Mobile number"
            icon={Phone}
            error={errors.phone}
          >
            <input
              inputMode="numeric"
              maxLength={10}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value.replace(/\D/g, ""));
                setErrors({});
              }}
              placeholder="10-digit number"
              autoComplete="tel"
              disabled={otpSent}
            />
          </Field>

          {otpSent && (
            <>
              <Field
                label="Enter the OTP"
                icon={Lock}
                error={errors.otp}
              >
                <input
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, ""));
                    setErrors({});
                  }}
                  placeholder="Enter 6-digit OTP"
                  className="lg-otp-input"
                />
              </Field>

              {devCode && (
                <p className="lg-note">
                  Test mode: no SMS is sent. Your code is <strong>{devCode}</strong>
                </p>
              )}

              <button
                type="button"
                className="lg-link"
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                  setVerificationId("");
                  setErrors({});
                }}
              >
                Change mobile number
              </button>
            </>
          )}
        </>
      )}

      {errors.api && (
        <p className="lg-error">{errors.api}</p>
      )}

      <button
        type="submit"
        className="lg-btn"
        disabled={loading}
      >
        {loading
          ? "Please wait..."
          : method === "mobile" && !otpSent
            ? "Send OTP"
            : method === "mobile"
              ? "Verify & Log in"
              : "Log in"}
      </button>

      <p className="lg-switch-text">
        New here?{" "}
        <button
          type="button"
          className="lg-link inline"
          onClick={() => go("register")}
        >
          Create an account
        </button>
      </p>
    </form>
  );
}

/* ---------------- Register ---------------- */

function RegisterForm({ go, onRegistered }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = React.useState("visitor");
  const [busy, setBusy] = React.useState(false);
  const [serverError, setServerError] = React.useState("");

  const [f, setF] = React.useState({
    name: "",
    org: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    terms: false
  });

  const [errors, setErrors] = React.useState({});

  const set = (key) => (value) =>
    setF((prev) => ({
      ...prev,
      [key]: value
    }));

  const current = ROLES.find((r) => r.key === role);

  const submit = async (e) => {
    e.preventDefault();
    setServerError("");

    const er = {};

    if (f.name.trim().length < 2) {
      er.name = "Enter your full name";
    }

    if (current.orgLabel && f.org.trim().length < 2) {
      er.org = `Enter your ${current.orgLabel.toLowerCase()}`;
    }

    if (!EMAIL_OK.test(f.email)) {
      er.email = "Enter a valid email address";
    }

    if (!PHONE_OK.test(f.phone)) {
      er.phone = "Enter a 10-digit mobile number";
    }

    if (f.password.length < 8) {
      er.password = "Use at least 8 characters";
    }

    if (f.confirm !== f.password) {
      er.confirm = "Passwords do not match";
    }

    if (!f.terms) {
      er.terms = "Please accept the terms to continue";
    }

    setErrors(er);

    if (Object.keys(er).length) return;

    setBusy(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          name: f.name.trim(),
          orgName: current.orgLabel ? f.org.trim() : undefined,
          email: f.email.trim(),
          phone: f.phone,
          password: f.password
        })
      });

      let data = {};
      try {
        data = await response.json();
      } catch {
        /* empty reply */
      }

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(". ")
            : data.message || "Registration failed. Please try again."
        );
      }

      onRegistered({
        role: current,
        phone: f.phone,
        email: f.email,
        otpRequired: data.otpRequired === true
      });

      // No OTP step: signed in straight away
      if (data.accessToken) login(data.accessToken, data.user);

      // a new vendor goes straight to the Marketplace
      if (data.accessToken && role === "vendor") navigate("/marketplace", { replace: true });
    } catch (error) {
      setServerError(
        error instanceof TypeError
          ? "Cannot reach the server. Please check that the backend is running."
          : error.message
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <h2>Create your account</h2>

      <p className="lg-sub">
        Choose how you will use the platform.
      </p>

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
          <input
            value={f.name}
            onChange={(e) => set("name")(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
          />
        </Field>

        {current.orgLabel && (
          <Field
            label={current.orgLabel}
            icon={current.Icon}
            error={errors.org}
          >
            <input
              value={f.org}
              onChange={(e) => set("org")(e.target.value)}
              placeholder={current.orgLabel}
            />
          </Field>
        )}

        <Field label="Email" icon={Mail} error={errors.email}>
          <input
            type="email"
            value={f.email}
            onChange={(e) => set("email")(e.target.value)}
            placeholder="name@example.com"
            autoComplete="email"
          />
        </Field>

        <Field label="Mobile number" icon={Phone} error={errors.phone}>
          <input
            inputMode="numeric"
            maxLength={10}
            value={f.phone}
            onChange={(e) => set("phone")(e.target.value.replace(/\D/g, ""))}
            placeholder="10-digit number"
            autoComplete="tel"
          />
        </Field>

        <Field label="Password" icon={Lock} error={errors.password}>
          <PasswordInput
            value={f.password}
            onChange={set("password")}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
        </Field>

        <Field label="Confirm password" icon={Lock} error={errors.confirm}>
          <PasswordInput
            value={f.confirm}
            onChange={set("confirm")}
            placeholder="Repeat the password"
            autoComplete="new-password"
          />
        </Field>
      </div>

      <label className={`lg-check ${errors.terms ? "has-error" : ""}`}>
        <input
          type="checkbox"
          checked={f.terms}
          onChange={(e) => set("terms")(e.target.checked)}
        />

        <span>
          I agree to the Terms of Use and Privacy Policy
        </span>
      </label>

      {errors.terms && (
        <span className="lg-error">{errors.terms}</span>
      )}

      {serverError && (
        <p className="lg-error" role="alert">{serverError}</p>
      )}

      <button type="submit" className="lg-btn" disabled={busy}>
        {busy ? "Please wait..." : "Create account"}
      </button>

      <p className="lg-switch-text">
        Already have an account?{" "}
        <button
          type="button"
          className="lg-link inline"
          onClick={() => go("login")}
        >
          Log in
        </button>
      </p>
    </form>
  );
}

/* ---------------- Registration OTP ---------------- */

function OtpForm({ info, onVerified, go }) {
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState("");
  const [resent, setResent] = React.useState(false);

  const submit = (e) => {
    e.preventDefault();

    if (code.length !== 6) {
      setError("Enter the 6-digit code");
      return;
    }

    // Registration OTP verification is not connected yet.
    onVerified();
  };

  return (
    <form onSubmit={submit} noValidate>
      <button
        type="button"
        className="lg-back"
        onClick={() => go("register")}
      >
        <ArrowLeft size={16} /> Back
      </button>

      <h2>Verify your mobile number</h2>

      <p className="lg-sub">
        We sent a 6-digit code to +91 {info.phone}.
      </p>

      <Field
        label="Verification code"
        icon={Lock}
        error={error}
      >
        <input
          inputMode="numeric"
          maxLength={6}
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, ""));
            setError("");
          }}
          placeholder="6-digit code"
          className="lg-otp-input"
        />
      </Field>

      <button type="submit" className="lg-btn">
        Verify and continue
      </button>

      <p className="lg-switch-text">
        Did not get a code?{" "}
        <button
          type="button"
          className="lg-link inline"
          onClick={() => setResent(true)}
        >
          {resent ? "Code sent again" : "Send again"}
        </button>
      </p>
    </form>
  );
}

/* ---------------- Forgot Password ---------------- */

function ForgotForm({ go }) {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");
  const [sent, setSent] = React.useState(false);

  const submit = (e) => {
    e.preventDefault();

    if (!EMAIL_OK.test(email)) {
      setError("Enter a valid email address");
      return;
    }

    // Forgot password API will be connected separately.
    setSent(true);
  };

  if (sent) {
    return (
      <div className="lg-done">
        <span className="lg-done-icon">
          <Mail size={28} />
        </span>

        <h2>Check your email</h2>

        <p>
          If an account exists for {email}, we have sent a link to reset the password.
        </p>

        <button
          type="button"
          className="lg-btn"
          onClick={() => go("login")}
        >
          Back to login
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <button
        type="button"
        className="lg-back"
        onClick={() => go("login")}
      >
        <ArrowLeft size={16} /> Back
      </button>

      <h2>Reset your password</h2>

      <p className="lg-sub">
        Enter your email and we will send you a reset link.
      </p>

      <Field label="Email" icon={Mail} error={error}>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          placeholder="name@example.com"
        />
      </Field>

      <button type="submit" className="lg-btn">
        Send reset link
      </button>
    </form>
  );
}

/* ---------------- Account Created ---------------- */

function Done({ info }) {
  return (
    <div className="lg-done">
      <span className="lg-done-icon">
        <Check size={30} />
      </span>

      <h2>Your account is ready</h2>

      <p>
        {info.role.approval
          ? `Welcome! Your ${info.role.label} account is waiting for approval. You can complete your profile now, and it will go public once our team approves it.`
          : "Welcome! You can now book events, shop in the marketplace and send enquiries."}
      </p>

      <Link className="lg-btn" to="/">
        Go to home
      </Link>
    </div>
  );
}

/* ---------------- Main Login Page ---------------- */

export default function LoginPage({ start = "login" }) {
  const [view, setView] = React.useState(start);
  const [info, setInfo] = React.useState(null);

  return (
    <div className="ev-page lg-page">
      <PageHeader active="" />

      <main className="lg-main">
        <div className="lg-card">
          <aside className="lg-side">
            <SiteLogo />

            <h1>
              Celebrating India's classical dance heritage
            </h1>

            <ul>
              <li>Book events and festivals</li>
              <li>Shop costumes, jewellery and rentals</li>
              <li>Find academies, gurus and artists</li>
              <li>List your events, products or courses</li>
            </ul>
          </aside>

          <section className="lg-form">
            {view === "login" && (
              <LoginForm go={setView} />
            )}

            {view === "register" && (
              <RegisterForm
                go={setView}
                onRegistered={(i) => {
                  setInfo(i);
                  setView(i.otpRequired ? "otp" : "done");
                }}
              />
            )}

            {view === "otp" && info && (
              <OtpForm
                info={info}
                go={setView}
                onVerified={() => setView("done")}
              />
            )}

            {view === "forgot" && (
              <ForgotForm go={setView} />
            )}

            {view === "done" && info && (
              <Done info={info} />
            )}
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
