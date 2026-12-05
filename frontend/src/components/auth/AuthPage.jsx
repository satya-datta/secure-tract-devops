import { useState } from 'react';
import { ShieldCheck, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isValidEmail, isStrongPassword } from '../../utils/validation';

const DEPARTMENTS = [
  'Computer Science',
  'Cybersecurity',
  'Data Science',
  'Cloud Engineering',
  'Software Engineering',
  'Information Technology',
];

export default function AuthPage({ onNotify }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    department: 'Computer Science',
    semester: 1,
    phone: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setServerError('');
    setFieldErrors({});
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setServerError('');
    const errs = {};
    if (!loginForm.email.trim()) errs.email = 'Email is required';
    if (!loginForm.password) errs.password = 'Password is required';
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setIsSubmitting(true);
    try {
      const signedInUser = await login(loginForm.email.trim(), loginForm.password);
      onNotify?.('success', `Welcome back, ${signedInUser.firstName}!`);
    } catch (error) {
      setServerError(error.message || 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setServerError('');
    const errs = {};
    if (!regForm.firstName.trim()) errs.firstName = 'First name is required';
    if (!regForm.lastName.trim()) errs.lastName = 'Last name is required';
    if (!isValidEmail(regForm.email)) {
      errs.email = 'Valid email is required';
    }
    if (!isStrongPassword(regForm.password)) {
      errs.password = 'Min 8 chars with uppercase, lowercase, and number';
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setIsSubmitting(true);
    try {
      const created = await register({
        ...regForm,
        firstName: regForm.firstName.trim(),
        lastName: regForm.lastName.trim(),
        email: regForm.email.trim(),
        semester: Number(regForm.semester),
      });
      onNotify?.('success', `Account created for ${created.firstName} ${created.lastName}.`);
    } catch (error) {
      setServerError(error.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="auth-hero-brand">
          <div className="brand-mark">
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="brand-title">SecureTrack</div>
            <div className="brand-subtitle">Student Management &amp; DevSecOps</div>
          </div>
        </div>

        <div>
          <h1 className="auth-hero-title">Security-first Student Management Platform</h1>
          <p className="auth-hero-copy">
            Role-based access control, JWT authentication, bcrypt password hashing, and real-time
            PostgreSQL persistence inside a containerized DevSecOps stack.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <CheckCircle2 size={18} color="#38bdf8" />
              <span>Admin workspace for student directory &amp; user access control</span>
            </div>
            <div className="auth-feature-item">
              <CheckCircle2 size={18} color="#38bdf8" />
              <span>Dedicated Student portal for enrollment &amp; profile management</span>
            </div>
            <div className="auth-feature-item">
              <CheckCircle2 size={18} color="#38bdf8" />
              <span>Hardened Express APIs with Zod validation &amp; rate limiting</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12, color: '#94a3b8' }}>
          PostgreSQL 17 · Prisma ORM · Express.js · React 19
        </div>
      </section>

      <section className="auth-card-wrapper">
        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Student Registration
            </button>
          </div>

          {serverError ? <div className="alert-banner">{serverError}</div> : null}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-field">
                <label className="form-label" htmlFor="loginEmail">Email Address</label>
                <input
                  id="loginEmail"
                  type="email"
                  className="input"
                  placeholder="admin@securetrack.edu"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))}
                />
                {fieldErrors.email ? <span className="form-error">{fieldErrors.email}</span> : null}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="loginPassword">Password</label>
                <div className="password-field">
                  <input
                    id="loginPassword"
                    type={showPassword ? 'text' : 'password'}
                    className="input"
                    placeholder="Enter your password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {fieldErrors.password ? <span className="form-error">{fieldErrors.password}</span> : null}
              </div>

              <button type="submit" className="btn btn-primary" disabled={isSubmitting} style={{ marginTop: 6 }}>
                {isSubmitting ? 'Signing in...' : 'Sign In to SecureTrack'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="regFirst">First Name *</label>
                <input
                  id="regFirst"
                  className="input"
                  value={regForm.firstName}
                  onChange={(e) => setRegForm((p) => ({ ...p, firstName: e.target.value }))}
                />
                {fieldErrors.firstName ? <span className="form-error">{fieldErrors.firstName}</span> : null}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="regLast">Last Name *</label>
                <input
                  id="regLast"
                  className="input"
                  value={regForm.lastName}
                  onChange={(e) => setRegForm((p) => ({ ...p, lastName: e.target.value }))}
                />
                {fieldErrors.lastName ? <span className="form-error">{fieldErrors.lastName}</span> : null}
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="regEmail">University Email *</label>
                <input
                  id="regEmail"
                  type="email"
                  className="input"
                  placeholder="name@securetrack.edu"
                  value={regForm.email}
                  onChange={(e) => setRegForm((p) => ({ ...p, email: e.target.value }))}
                />
                {fieldErrors.email ? <span className="form-error">{fieldErrors.email}</span> : null}
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="regPass">Password *</label>
                <div className="password-field">
                  <input
                    id="regPass"
                    type={showPassword ? 'text' : 'password'}
                    className="input"
                    placeholder="Min 8 chars, upper, lower, number"
                    value={regForm.password}
                    onChange={(e) => setRegForm((p) => ({ ...p, password: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {fieldErrors.password ? <span className="form-error">{fieldErrors.password}</span> : null}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="regDept">Department</label>
                <select
                  id="regDept"
                  className="select"
                  value={regForm.department}
                  onChange={(e) => setRegForm((p) => ({ ...p, department: e.target.value }))}
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="regSem">Semester</label>
                <input
                  id="regSem"
                  type="number"
                  min="1"
                  max="12"
                  className="input"
                  value={regForm.semester}
                  onChange={(e) => setRegForm((p) => ({ ...p, semester: e.target.value }))}
                />
              </div>

              <div className="form-field full">
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating account...' : 'Register Student Account'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

