import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import RecipeCard from '../components/RecipeCard';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const q = useQuery().get('q') || '';

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get('/api/recipes' + (q ? `?q=${encodeURIComponent(q)}` : ''));
        setRecipes(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecipes();
    // eslint-disable-next-line
  }, [q]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">All Recipes</h1>
        <div className="text-sm text-slate-500">{recipes.length} results</div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading recipes…</div>
      ) : recipes.length === 0 ? (
        <div className="py-12 text-center">
          <div className="text-lg font-medium text-slate-700">No recipes found</div>
          <div className="text-sm text-slate-500 mt-2">Try a different search or add a new recipe.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map(r => <RecipeCard key={r._id} recipe={r} />)}
        </div>
      )}
    </div>
  );
}
