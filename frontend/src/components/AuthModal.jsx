
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AuthModal = () => {
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      let user;

      if (mode === 'login') {
        user = await login(email, password);
        showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
      } else {
        user = await register({ name, email, phone, password });
        showToast('Account created! Welcome to Bloom & Bliss.');
      }

      const requestedPath = location.state?.from;
      const redirectTo =
        requestedPath && !['/login', '/register'].includes(requestedPath)
          ? requestedPath
          : '/';

      navigate(
        user.role === 'admin' && redirectTo === '/'
          ? '/admin'
          : redirectTo,
        { replace: true }
      );
    } catch (err) {
      showToast(
        err.response?.data?.message ||
          (mode === 'login' ? 'Sign in failed' : 'Registration failed'),
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-beige-200 bg-cream-50 p-6 sm:p-8 shadow-2xl"
      >
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-rosegold-600">
            <Sparkles className="w-4 h-4" />
            Bloom &amp; Bliss
          </span>

          <h2
            id="auth-modal-title"
            className="mt-2 font-serif text-3xl font-semibold text-espresso-900"
          >
            {mode === 'login' ? 'Welcome Back!' : 'Join Our Floral Family'}
          </h2>

          <p className="mt-2 text-xs text-espresso-600">
            {mode === 'login'
              ? 'Sign in to continue shopping.'
              : 'Create your account to explore our collection.'}
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-full bg-blush-50 p-1 mb-6">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-full py-3 text-xs font-semibold transition ${
              mode === 'login'
                ? 'bg-espresso-900 text-white'
                : 'text-espresso-700'
            }`}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`rounded-full py-3 text-xs font-semibold transition ${
              mode === 'signup'
                ? 'bg-espresso-900 text-white'
                : 'text-espresso-700'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-beige-200 bg-cream-100 px-4 py-3 text-sm outline-none focus:border-rosegold-500"
              />

              <input
                type="tel"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-beige-200 bg-cream-100 px-4 py-3 text-sm outline-none focus:border-rosegold-500"
              />
            </>
          )}

          <input
            type="email"
            required
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-beige-200 bg-cream-100 px-4 py-3 text-sm outline-none focus:border-rosegold-500"
          />

          <input
            type="password"
            required
            minLength={mode === 'signup' ? 6 : undefined}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-beige-200 bg-cream-100 px-4 py-3 text-sm outline-none focus:border-rosegold-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-espresso-900 py-3.5 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-rosegold-600 disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-espresso-600">
          {mode === 'login'
            ? "Don't have an account? "
            : 'Already have an account? '}
          <button
            type="button"
            onClick={() =>
              setMode(mode === 'login' ? 'signup' : 'login')
            }
            className="font-semibold text-rosegold-600 hover:underline"
          >
            {mode === 'login' ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthModal;
