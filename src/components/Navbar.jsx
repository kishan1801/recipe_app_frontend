import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaSearch, FaPlus, FaSignOutAlt } from 'react-icons/fa';

export default function Navbar() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const onSearch = (e) => {
    e.preventDefault();
    // keep same behavior (navigates with ?q=)
    navigate(`/?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-700 flex items-center justify-center text-white font-semibold">R</div>
          <div>
            <div className="text-lg font-semibold text-slate-800">RecipeApp</div>
            <div className="text-xs text-slate-500 -mt-0.5">Delicious & simple</div>
          </div>
        </Link>

        <form onSubmit={onSearch} className="flex-1 max-w-xl">
          <div className="relative">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search recipes by title..."
              className="w-full rounded-lg border border-slate-200 pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <FaSearch />
            </div>
          </div>
        </form>

        <div className="flex items-center gap-3">
          {token ? (
            <>
              <button onClick={() => navigate('/add')} className="inline-flex items-center gap-2 px-4 py-2 bg-teal-700 text-white rounded-lg shadow-sm hover:opacity-95">
                <FaPlus /> New
              </button>
              <button onClick={logout} className="inline-flex items-center gap-2 px-3 py-2 border rounded-lg text-slate-700 hover:bg-slate-50">
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 rounded-lg text-slate-700 hover:bg-slate-50">Login</Link>
              <Link to="/register" className="px-4 py-2 rounded-lg bg-amber-500 text-white shadow-sm">Register</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
