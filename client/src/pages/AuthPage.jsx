import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  function update(e) { setForm(v => ({ ...v, [e.target.name]: e.target.value })); }
  async function submit(e) {
    e.preventDefault(); setError('');
    if (isSignup && form.name.trim().length < 2) return setError('Please enter your name.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    setBusy(true);
    try {
      if (isSignup) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate('/');
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }

  return (
    <div className="auth-layout">
      <aside className="auth-aside">
        <a className="brand brand-light" href="/"><span className="brand-mark"><BriefcaseBusiness size={19} /></span><span>Aman's <span className="brand-accent">JobTracker</span></span></a>
        <div className="aside-copy"><div className="eyebrow eyebrow-light">YOUR NEXT CHAPTER STARTS HERE</div><h1>Make your job search feel a little more <em>in control.</em></h1><p>One calm, clear place to keep every application moving forward.</p>
          <div className="aside-points"><span><CheckCircle2 size={17} /> Know where every application stands</span><span><CheckCircle2 size={17} /> Keep important details in one place</span><span><CheckCircle2 size={17} /> Focus on your next opportunity</span></div>
        </div>
        <div className="aside-bottom">Aman's JobTracker <span>·</span> JOB SEARCH, ORGANIZED</div>
      </aside>
      <main className="auth-main">
        <div className="auth-card">
          <div className="eyebrow">{isSignup ? 'GET STARTED' : 'WELCOME BACK'}</div>
          <h2>{isSignup ? 'Create your account' : 'Sign in to your workspace'}</h2>
          <p className="auth-subtitle">{isSignup ? 'A better-organized search starts with one small step.' : 'Pick up right where you left off.'}</p>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <form onSubmit={submit} className="auth-form">
            {isSignup && <label className="field"><span>Full name</span><input name="name" value={form.name} onChange={update} autoComplete="name" placeholder="Your name" required minLength="2" maxLength="100" /></label>}
            <label className="field"><span>Email address</span><input type="email" name="email" value={form.email} onChange={update} autoComplete="email" placeholder="you@example.com" required maxLength="255" /></label>
            <label className="field"><span>Password</span><input type="password" name="password" value={form.password} onChange={update} autoComplete={isSignup ? 'new-password' : 'current-password'} placeholder="At least 8 characters" required minLength="8" maxLength="72" /></label>
            <button className="button button-primary auth-submit" disabled={busy}>{busy ? 'Please wait…' : <>{isSignup ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></>}</button>
          </form>
          <div className="auth-switch">{isSignup ? 'Already have an account?' : "New to Aman's JobTracker?"} <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Sign in' : 'Create an account'}</Link></div>
        </div>
        <div className="auth-footnote">Your applications are private to your account.</div>
      </main>
    </div>
  );
}
