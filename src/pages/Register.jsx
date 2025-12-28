// src/pages/Register.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      return alert('Please fill name, email and password');
    }
    if (password !== confirmPassword) return alert('Passwords do not match');

    setLoading(true);
    try {
      const res = await register({ name, email, password, confirmPassword });
      if (res?.data?.token || res.status === 201) {
        navigate('/', { replace: true });
      } else {
        alert(res?.data?.msg || 'Registration failed');
      }
    } catch (err) {
      alert(err.response?.data?.msg || err.response?.data?.message || 'Registration error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Create account</h2>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm text-slate-600">Full name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-200"
              placeholder="Your Name"
            />
          </div>

          <div>
            <label className="text-sm text-slate-600">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              className="mt-1 w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-200"
              placeholder="you@example.com"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-slate-600">Password</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                className="mt-1 w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-200"
                placeholder="Choose a secure password"
              />
            </div>

            <div>
              <label className="text-sm text-slate-600">Confirm password</label>
              <input
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                type="password"
                className="mt-1 w-full border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-200"
                placeholder="Repeat password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-amber-500 text-white py-2 rounded-xl font-medium shadow hover:shadow-md transition"
          >
            {loading ? 'Creating…' : 'Create account'}
          </button>

          <div className="text-sm text-slate-500 text-center mt-2">
            Already have an account?{' '}
            <button onClick={() => navigate('/login')} className="text-teal-700 font-medium">
              Log in
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
