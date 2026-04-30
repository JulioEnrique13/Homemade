import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const inputCls =
  'w-full border border-gray-200 rounded-xl px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      await login(u.trim(), p);
      nav('/', { replace: true });
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-gradient-to-b from-brand-50 to-white">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-2">💊</div>
          <h1 className="text-2xl font-bold text-gray-900">HomeMed</h1>
          <p className="text-gray-500 text-sm">Family medication tracker</p>
        </div>
        <form
          onSubmit={submit}
          className="space-y-3 bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <input
            className={inputCls}
            placeholder="Username"
            value={u}
            onChange={(e) => setU(e.target.value)}
            autoCapitalize="none"
            autoCorrect="off"
          />
          <input
            className={inputCls}
            placeholder="Password"
            type="password"
            value={p}
            onChange={(e) => setP(e.target.value)}
          />
          {err && <div className="text-red-600 text-sm">{err}</div>}
          <button
            disabled={loading}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white rounded-xl py-3 font-medium disabled:opacity-50"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="text-xs text-gray-400 text-center pt-2">
            First login: <strong>Admin</strong> / <strong>Admin</strong> — change it in Settings.
          </p>
        </form>
      </div>
    </div>
  );
}
