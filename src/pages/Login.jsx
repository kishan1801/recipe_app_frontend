// src/pages/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login({ email, password });
      if (res?.data?.token || res?.status === 200) {
        navigate('/', { replace: true });
      } else {
        alert(res?.data?.msg || 'Login failed');
      }
    } catch (err) {
      alert(err.response?.data?.msg || 'Login error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Welcome back</h2>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm text-slate-600">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              className="mt-1 w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-200"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="text-sm text-slate-600">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className="mt-1 w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-200"
              placeholder="Your password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-teal-700 text-white py-2 rounded-xl font-medium shadow hover:shadow-md transition"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <div className="text-sm text-slate-500 text-center mt-2">
            Don’t have an account?{' '}
            <button onClick={() => navigate('/register')} className="text-amber-500 font-medium">
              Create one
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
