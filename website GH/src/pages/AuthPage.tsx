import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { FlowerIllustration } from '../components/FlowerIllustration';
import { useGlowCycle } from '../context/GlowCycleContext';
import { DEMO_STUDENT_EMAIL, DEMO_STUDENT_PASSWORD } from '../data/demoSeed';
import './AuthPage.css';

type AuthMode = 'login' | 'signup';

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
}

interface AuthPageProps {
  defaultMode?: AuthMode;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function AuthPage({ defaultMode }: AuthPageProps) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { signUpDemo, logInDemo, continueAsDemoStudent } = useGlowCycle();

  const resolvedMode: AuthMode =
    defaultMode ?? (searchParams.get('mode') === 'signup' ? 'signup' : 'login');

  const [mode, setMode] = useState<AuthMode>(resolvedMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMode(resolvedMode);
    setErrors({});
    setTouched({});
  }, [resolvedMode]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrors({});
    setTouched({});
    navigate(nextMode === 'signup' ? '/signup' : '/login', { replace: true });
  };

  // Password rule indicators for Sign up (Error Prevention — Nielsen H5)
  const pwRules = {
    length: password.length >= 8,
    letter: /[A-Za-z]/.test(password),
    number: /\d/.test(password),
  };

  const validateField = (field: keyof FormErrors, overrideMode = mode): string | undefined => {
    if (field === 'name' && overrideMode === 'signup') {
      const trimmed = name.trim();
      if (!trimmed) return 'Please enter your name so your garden can greet you.';
      if (trimmed.length < 2) return 'Name should be at least 2 characters.';
    }
    if (field === 'email') {
      const trimmed = email.trim();
      if (!trimmed) return 'Please enter an email address.';
      if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email (e.g. maya@uni.demo).';
    }
    if (field === 'password') {
      if (!password) return 'Please enter a password.';
      if (overrideMode === 'signup') {
        if (password.length < 8) return 'Password must be at least 8 characters long.';
        if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
          return 'Include at least one letter and one number.';
        }
      }
    }
    if (field === 'confirmPassword' && overrideMode === 'signup') {
      if (!confirmPassword) return 'Please confirm your password.';
      if (confirmPassword !== password) return 'Passwords do not match yet.';
    }
    return undefined;
  };

  const handleBlur = (field: keyof FormErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field), form: undefined }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const fieldsToCheck: Array<keyof FormErrors> =
      mode === 'signup'
        ? ['name', 'email', 'password', 'confirmPassword']
        : ['email', 'password'];

    const nextErrors: FormErrors = {};
    const nextTouched: Record<string, boolean> = {};
    fieldsToCheck.forEach((f) => {
      nextTouched[f] = true;
      const err = validateField(f);
      if (err) nextErrors[f] = err;
    });

    setTouched(nextTouched);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      const result =
        mode === 'signup'
          ? signUpDemo(name, email, password)
          : logInDemo(email, password);

      setIsSubmitting(false);
      if (!result.ok) {
        setErrors({ form: result.error });
        return;
      }
      navigate('/dashboard');
    }, 280);
  };

  const handleQuickDemo = () => {
    continueAsDemoStudent();
    navigate('/dashboard');
  };

  const prefillDemoCredentials = () => {
    setMode('login');
    setEmail(DEMO_STUDENT_EMAIL);
    setPassword(DEMO_STUDENT_PASSWORD);
    setErrors({});
    setTouched({});
  };

  return (
    <div className="gc-auth">
      <div className="gc-auth__topbar gc-container">
        <BrandLogo to="/" />
        <Link to="/" className="gc-btn gc-btn--text gc-btn--compact">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Home
        </Link>
      </div>

      <main id="main-content" className="gc-container gc-auth__grid">
        {/* Left Calm Intro Panel */}
        <aside className="gc-card--hero gc-auth__aside" aria-label="About this demo sign-in">
          <span className="gc-badge gc-badge--lavender">Local Demo Only</span>
          <h2 className="gc-headline-md">Your garden stays right here in this browser.</h2>
          <p className="gc-body-muted" style={{ margin: 0, fontSize: '0.9375rem' }}>
            GlowCycle uses local browser storage so you can test sign up, validation, and daily check-ins safely without creating a real account.
          </p>

          <div className="gc-auth__flowers" aria-hidden="true">
            <FlowerIllustration pillar="skincare" stage={3} size={76} />
            <FlowerIllustration pillar="water" stage={2} size={76} />
            <FlowerIllustration pillar="sleep" stage={3} isResting size={76} />
            <FlowerIllustration pillar="mood" stage={1} size={76} />
          </div>

          <div className="gc-auth__demo-hint">
            <div className="gc-auth__demo-hint-title">
              <Info size={16} aria-hidden="true" />
              Pre-seeded student demo account
            </div>
            <p className="gc-caption" style={{ margin: '4px 0 10px' }}>
              Email: <strong>{DEMO_STUDENT_EMAIL}</strong> · Password:{' '}
              <strong>{DEMO_STUDENT_PASSWORD}</strong>
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="gc-btn gc-btn--tonal gc-btn--compact"
                onClick={handleQuickDemo}
              >
                <Sparkles size={15} aria-hidden="true" />
                Continue as Maya
              </button>
              <button
                type="button"
                className="gc-btn gc-btn--outlined gc-btn--compact"
                onClick={prefillDemoCredentials}
              >
                Fill login form
              </button>
            </div>
          </div>
        </aside>

        {/* Right Form Card */}
        <section className="gc-card gc-auth__card" aria-labelledby="auth-heading">
          <div className="gc-auth__tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`gc-auth__tab ${mode === 'login' ? 'gc-auth__tab--active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`gc-auth__tab ${mode === 'signup' ? 'gc-auth__tab--active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              Sign up
            </button>
          </div>

          <div className="gc-auth__header">
            <h1 id="auth-heading" className="gc-display-sm">
              {mode === 'login' ? 'Welcome back' : 'Plant your garden'}
            </h1>
            <p className="gc-caption" style={{ margin: '6px 0 0', fontSize: '0.9rem' }}>
              {mode === 'login'
                ? 'Log in to your local demo garden to pick up where you left off.'
                : 'Create a local demo profile to start tracking skincare, water, sleep, and mood.'}
            </p>
          </div>

          {errors.form && (
            <div className="gc-field-error" role="alert" style={{ marginBottom: 16 }}>
              <AlertCircle size={18} aria-hidden="true" />
              <span>{errors.form}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="gc-auth__form">
            {mode === 'signup' && (
              <div className="gc-field">
                <label htmlFor="auth-name" className="gc-label">
                  First name or nickname
                </label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="given-name"
                  placeholder="e.g. Maya"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (touched.name) setErrors((p) => ({ ...p, name: undefined, form: undefined }));
                  }}
                  onBlur={() => handleBlur('name')}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'auth-name-error' : undefined}
                  className={`gc-input ${errors.name ? 'gc-input--error' : ''}`}
                />
                {errors.name && (
                  <div id="auth-name-error" className="gc-field-error" role="alert">
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>{errors.name}</span>
                  </div>
                )}
              </div>
            )}

            <div className="gc-field">
              <label htmlFor="auth-email" className="gc-label">
                Email address
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@uni.demo"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (touched.email) setErrors((p) => ({ ...p, email: undefined, form: undefined }));
                }}
                onBlur={() => handleBlur('email')}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'auth-email-error' : 'auth-email-hint'}
                className={`gc-input ${errors.email ? 'gc-input--error' : ''}`}
              />
              {!errors.email && (
                <span id="auth-email-hint" className="gc-field-hint">
                  Demo only — stored locally in your browser.
                </span>
              )}
              {errors.email && (
                <div id="auth-email-error" className="gc-field-error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{errors.email}</span>
                </div>
              )}
            </div>

            <div className="gc-field">
              <label htmlFor="auth-password" className="gc-label">
                Password
              </label>
              <div className="gc-password-wrap">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  placeholder={mode === 'signup' ? 'At least 8 chars, letter & number' : 'Enter your password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (touched.password) setErrors((p) => ({ ...p, password: undefined, form: undefined }));
                  }}
                  onBlur={() => handleBlur('password')}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? 'auth-password-error'
                      : mode === 'signup'
                        ? 'auth-pw-rules'
                        : undefined
                  }
                  className={`gc-input gc-password-input ${errors.password ? 'gc-input--error' : ''}`}
                />
                <button
                  type="button"
                  className="gc-password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>

              {mode === 'signup' && (
                <ul id="auth-pw-rules" className="gc-pw-rules" aria-label="Password requirements">
                  <li className={pwRules.length ? 'gc-pw-rule--ok' : ''}>
                    <Check size={14} aria-hidden="true" /> 8+ characters
                  </li>
                  <li className={pwRules.letter ? 'gc-pw-rule--ok' : ''}>
                    <Check size={14} aria-hidden="true" /> A letter
                  </li>
                  <li className={pwRules.number ? 'gc-pw-rule--ok' : ''}>
                    <Check size={14} aria-hidden="true" /> A number
                  </li>
                </ul>
              )}

              {errors.password && (
                <div id="auth-password-error" className="gc-field-error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{errors.password}</span>
                </div>
              )}
            </div>

            {mode === 'signup' && (
              <div className="gc-field">
                <label htmlFor="auth-confirm" className="gc-label">
                  Confirm password
                </label>
                <div className="gc-password-wrap">
                  <input
                    id="auth-confirm"
                    name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (touched.confirmPassword) {
                        setErrors((p) => ({ ...p, confirmPassword: undefined, form: undefined }));
                      }
                    }}
                    onBlur={() => handleBlur('confirmPassword')}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={errors.confirmPassword ? 'auth-confirm-error' : undefined}
                    className={`gc-input gc-password-input ${errors.confirmPassword ? 'gc-input--error' : ''}`}
                  />
                  <button
                    type="button"
                    className="gc-password-toggle"
                    aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                    aria-pressed={showConfirm}
                    onClick={() => setShowConfirm((s) => !s)}
                  >
                    {showConfirm ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <div id="auth-confirm-error" className="gc-field-error" role="alert">
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>{errors.confirmPassword}</span>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="gc-btn gc-btn--filled gc-btn--full"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="gc-spin" aria-hidden="true" />
                  {mode === 'login' ? 'Signing in…' : 'Creating garden…'}
                </>
              ) : mode === 'login' ? (
                'Log in to Dashboard'
              ) : (
                'Create Demo Account'
              )}
            </button>
          </form>

          <p className="gc-auth__switch">
            {mode === 'login' ? (
              <>
                New to GlowCycle?{' '}
                <button
                  type="button"
                  className="gc-inline-link"
                  onClick={() => switchMode('signup')}
                >
                  Create a demo account
                </button>
              </>
            ) : (
              <>
                Already have a demo account?{' '}
                <button
                  type="button"
                  className="gc-inline-link"
                  onClick={() => switchMode('login')}
                >
                  Log in instead
                </button>
              </>
            )}
          </p>
        </section>
      </main>
    </div>
  );
}
