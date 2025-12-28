import React from 'react';
import { Link } from 'react-router-dom';
import noImage from '../assets/noImage.jpg';

export default function RecipeCard({ recipe }) {
  // Prefer populated author name, then fallback to author.email, then authorName (old field), then "Unknown"
  const authorDisplay =
    (recipe.author && (recipe.author.name || recipe.author.email)) ||
    recipe.authorName ||
    'Unknown';

  return (
    <Link
      to={`/recipe/${recipe._id}`}
      className="block bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all overflow-hidden"
    >
      <div className="flex flex-col md:flex-row items-stretch">
        {/* Image on the left */}
        <div className="md:w-1/3 h-48 md:h-auto overflow-hidden">
          <img
            src={recipe.imageUrl || noImage}
            alt={recipe.title}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          />
        </div>

        {/* Details on the right */}
        <div className="md:w-2/3 p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">{recipe.title}</h3>
            <p className="text-sm text-slate-500 mb-3">
              By: {authorDisplay}
            </p>
            <p className="text-sm text-slate-700 truncate max-h-20">
              {(recipe.ingredients || []).slice(0, 4).join(', ')}
              {(recipe.ingredients || []).length > 4 ? '...' : ''}
            </p>
          </div>

          <div className="flex justify-between items-center mt-4 text-sm text-slate-500">
            {recipe.createdAt && (
              <span>{new Date(recipe.createdAt).toLocaleDateString()}</span>
            )}
            <span>{(recipe.ingredients || []).length} Ingredients</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
