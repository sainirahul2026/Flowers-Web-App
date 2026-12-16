import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(user.role === 'admin' && redirectTo === '/' ? '/admin' : redirectTo, { replace: true });
    } catch (err) {
      showToast(err.response?.data?.message || 'Sign in failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14 botanical-pattern">
      <div className="max-w-md w-full bg-cream-50 rounded-3xl border border-beige-200 shadow-luxury p-8 space-y-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold-600">
            <Sparkles className="w-3.5 h-3.5" /> Bloom &amp; Bliss
          </span>
          <h1 className="font-serif text-4xl font-semibold text-espresso-900 mt-1">Sign In</h1>
          <p className="text-xs text-espresso-600 mt-1">
            Access your floral wishlist, scheduled deliveries, and orders.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-espresso-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-espresso-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-widest transition-colors disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="p-3.5 rounded-2xl bg-blush-50/70 border border-blush-200 text-[11px] text-espresso-700 space-y-1.5">
          <p className="font-semibold text-espresso-900">Seeded Demo Accounts:</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('ananya@example.com');
                setPassword('Customer@123');
              }}
              className="px-2.5 py-1 rounded-full bg-cream-50 border border-beige-300 hover:border-rosegold-500"
            >
              Fill Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@bloomandbliss.com');
                setPassword('Admin@123');
              }}
              className="px-2.5 py-1 rounded-full bg-cream-50 border border-beige-300 hover:border-rosegold-500"
            >
              Fill Admin
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-espresso-600">
          New to Bloom &amp; Bliss?{' '}
          <Link to="/register" className="font-semibold text-rosegold-600 hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export const RegisterPage = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await register({ name, email, phone, password });
      showToast('Account created! Welcome to Bloom & Bliss.');
      navigate('/');
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14 botanical-pattern">
      <div className="max-w-md w-full bg-cream-50 rounded-3xl border border-beige-200 shadow-luxury p-8 space-y-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold-600">
            <Sparkles className="w-3.5 h-3.5" /> Join the Atelier
          </span>
          <h1 className="font-serif text-4xl font-semibold text-espresso-900 mt-1">Create Account</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Full Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
          />
          <input
            type="email"
            required
            placeholder="Email Address *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6 characters) *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-widest transition-colors disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-espresso-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-rosegold-600 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
