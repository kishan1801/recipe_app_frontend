// src/pages/RecipeDetail.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import noImage from '../assets/noImage.jpg';
import { useAuth } from '../contexts/AuthContext';

/* Small Author badge (unchanged) */
function AuthorBadge({ name }) {
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-semibold shadow">
        {initials}
      </div>
      <div>
        <div className="text-sm font-medium text-slate-800">{name || 'Unknown'}</div>
        <div className="text-xs text-slate-400">Author</div>
      </div>
    </div>
  );
}

/* small reusable star display (read-only) */
function StarsDisplay({ value = 0, size = 16 }) {
  const full = Math.round(value); // round for simple display
  return (
    <div className="flex items-center gap-1" aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          width={size}
          height={size}
          viewBox="0 0 20 20"
          fill={n <= full ? 'currentColor' : 'none'}
          stroke="currentColor"
          className={n <= full ? 'text-amber-400' : 'text-slate-300'}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M10 1.5l2.6 5.27 5.8.84-4.2 4.09.99 5.78L10 14.77 4.81 17.48l.99-5.78L1.6 7.61l5.8-.84L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}

/* interactive small star input */
function StarsInput({ value = 0, onChange, disabled = false }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          onClick={() => onChange && onChange(n)}
          title={`${n} star${n > 1 ? 's' : ''}`}
          className={`rounded p-1 transition-transform ${!disabled ? 'hover:scale-110' : ''}`}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill={n <= value ? 'currentColor' : 'none'}
            stroke="currentColor"
            className={n <= value ? 'text-amber-400' : 'text-slate-300'}
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M10 1.5l2.6 5.27 5.8.84-4.2 4.09.99 5.78L10 14.77 4.81 17.48l.99-5.78L1.6 7.61l5.8-.84L10 1.5z" />
          </svg>
        </button>
      ))}
    </div>
  );
}

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth(); // expects user.id available
  const [recipe, setRecipe] = useState(null);
  const [view, setView] = useState('instructions');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // rating states
  const [userRating, setUserRating] = useState(null); // number 1..5 or null
  const [ratingLoading, setRatingLoading] = useState(false);
  const [comment, setComment] = useState('');

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const res = await axiosInstance.get(`/api/recipes/${id}`);
        setRecipe(res.data);

        // set user's rating if present
        const ratingsArr = res.data.ratings || [];
        if (user && ratingsArr.length) {
          const my = ratingsArr.find((r) => {
            // r.user may be populated object or id
            const uid = r.user?._id ? String(r.user._id) : String(r.user);
            return user?.id && uid === String(user.id);
          });
          if (my) setUserRating(my.value);
          else setUserRating(null);
        } else {
          setUserRating(null);
        }
      } catch (err) {
        console.error('Fetch recipe error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecipe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]); // refetch if user changes

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('copy failed', e);
    }
  };

  if (loading) return <div className="py-12 text-center text-slate-500">Loading...</div>;
  if (!recipe) return <div className="py-12 text-center">Recipe not found</div>;

  // owner check (populate author may be object or id)
  const recipeAuthorId = recipe.author?._id ? recipe.author._id.toString() : (recipe.author ? recipe.author.toString() : null);
  const isOwner = user && user.id && recipeAuthorId === String(user.id);

  // Prefer populated author info if available, otherwise fall back
  const authorName = recipe.author?.name || recipe.authorName || recipe.author?.email || 'Unknown';
  const authorEmail = recipe.author?.email || recipe.authorName || '';

  const tags = Array.isArray(recipe.tags) ? recipe.tags : (recipe.tags ? [recipe.tags] : []);
  const difficulty = recipe.difficulty || recipe.level || 'Medium';
  const prepTime = typeof recipe.prepTime === 'number' ? `${recipe.prepTime} min` : (recipe.prepTime || '—');
  const cookTime = typeof recipe.cookTime === 'number' ? `${recipe.cookTime} min` : (recipe.cookTime || '—');
  const rating = (typeof recipe.rating === 'number' && !isNaN(recipe.rating)) ? recipe.rating.toFixed(1) : null;
  const reviewsCount = recipe.reviewsCount || (recipe.ratings ? recipe.ratings.length : 0);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this recipe?')) return;
    try {
      setDeleting(true);
      await axiosInstance.delete(`/api/recipes/${id}`);
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Delete failed', err);
      alert(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const submitRating = async () => {
    if (!user || !user.id) {
      alert('Please login to rate this recipe');
      return;
    }
    if (isOwner) {
      alert('Authors cannot rate their own recipes');
      return;
    }
    if (!userRating || userRating < 1 || userRating > 5) {
      alert('Please select a rating between 1 and 5');
      return;
    }

    try {
      setRatingLoading(true);
      // POST value and optional comment (backend accepts { value, comment })
      await axiosInstance.post(`/api/recipes/${id}/rate`, {
        value: userRating,
        comment: comment || ''
      });

      // refetch recipe to get updated aggregates & ratings
      const res = await axiosInstance.get(`/api/recipes/${id}`);
      setRecipe(res.data);

      // set user's rating again from response to ensure consistency
      const my = (res.data.ratings || []).find((r) => {
        const uid = r.user?._id ? String(r.user._id) : String(r.user);
        return user?.id && uid === String(user.id);
      });
      setUserRating(my ? my.value : null);

      alert('Thanks! Your rating was submitted.');
    } catch (err) {
      console.error('Rating failed', err);
      alert(err.response?.data?.message || 'Rating failed');
    } finally {
      setRatingLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main card */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl overflow-hidden transition hover:shadow-2xl">
          <div className="flex flex-col md:flex-row">
            {/* LEFT: IMAGE AREA */}
            <div className="md:w-1/2 relative group">
              <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent pointer-events-none" />
              <img
                src={recipe.imageUrl || noImage}
                alt={recipe.title}
                className="w-full h-72 md:h-full object-cover transform transition duration-500 group-hover:scale-105"
              />

              {/* Top-right floating actions on image */}
              <div className="absolute top-4 right-4 flex gap-2">
                <button
                  onClick={copyLink}
                  className="bg-white/90 backdrop-blur rounded-full p-2 shadow hover:scale-105 transition"
                  title="Copy link"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-700" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M8 2a2 2 0 00-2 2v1h2V4h6v8h-1v2h1a2 2 0 002-2V4a2 2 0 00-2-2H8z" />
                    <path d="M3 7a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7zm2 0v8h8V7H5z" />
                  </svg>
                </button>
              </div>

              {copied && (
                <div className="absolute bottom-4 left-4 bg-emerald-600 text-white px-3 py-1 rounded-full text-xs shadow">
                  Link copied!
                </div>
              )}
            </div>

            {/* RIGHT: DETAILS */}
            <div className="md:w-1/2 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 leading-tight">{recipe.title}</h1>

                    <div className="mt-3 flex items-center gap-3">
                      <AuthorBadge name={authorName} />

                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="px-2 py-1 bg-slate-100 rounded-full">{(recipe.ingredients || []).length} ingredients</span>
                        <span className="px-2 py-1 bg-slate-100 rounded-full">{recipe.createdAt ? new Date(recipe.createdAt).toLocaleDateString() : 'Unknown'}</span>
                      </div>
                    </div>
                  </div>

                  {/* rating display */}
                  <div className="hidden md:flex flex-col items-center">
                    <div className="bg-amber-500 text-white px-3 py-1 rounded-full font-semibold">
                      {rating ?? 'N/A'}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">{reviewsCount} {reviewsCount === 1 ? 'rating' : 'ratings'}</div>
                  </div>
                </div>

                {/* dynamic tags & meta */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {tags.length > 0 ? (
                    tags.map((t, i) => (
                      <span key={i} className="text-xs bg-teal-50 text-teal-700 px-2 py-1 rounded-md">{t}</span>
                    ))
                  ) : (
                    <span className="text-xs bg-slate-50 text-slate-700 px-2 py-1 rounded-md">No tags</span>
                  )}
                  <span className="text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-md">{prepTime}</span>
                  <span className="text-xs bg-slate-50 text-slate-700 px-2 py-1 rounded-md">{difficulty}</span>
                </div>

                {/* action buttons */}
                <div className="mt-6 flex gap-3">
                  <button onClick={() => setView('instructions')} className={`px-4 py-2 rounded-lg font-medium transition ${view === 'instructions' ? 'bg-teal-700 text-white shadow-lg' : 'border border-slate-200 hover:bg-slate-50'}`}>Instructions</button>
                  <button onClick={() => setView('ingredients')} className={`px-4 py-2 rounded-lg font-medium transition ${view === 'ingredients' ? 'bg-teal-700 text-white shadow-lg' : 'border border-slate-200 hover:bg-slate-50'}`}>Ingredients</button>

                  <a href={recipe.imageUrl || noImage} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">View Image</a>
                </div>

                <div className="mt-6">
                  {view === 'instructions' ? (
                    <div className="text-slate-700 whitespace-pre-line leading-relaxed">{recipe.directions}</div>
                  ) : (
                    <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(recipe.ingredients || []).map((ing, i) => (
                        <li key={i} className="px-3 py-2 bg-slate-50 rounded-md text-slate-700">{ing}</li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* RATING UI - average + interactive for logged-in non-authors */}
                <div className="mt-6 border-t pt-6">
                  <div className="flex items-center gap-3">
                    <StarsDisplay value={recipe.rating || 0} />
                    <div className="text-sm text-slate-600"> {rating ?? '0.0'} · {reviewsCount} {reviewsCount === 1 ? 'rating' : 'ratings'}</div>
                  </div>

                  {user && isOwner && (
                    <div className="mt-3 text-xs text-slate-500">You are the author — you cannot rate your own recipe.</div>
                  )}

                  {user && !isOwner && (
                    <div className="mt-3 flex flex-col gap-3">
                      <div className="flex items-center gap-4">
                        <div className="text-sm text-slate-700">Your rating</div>
                        <StarsInput value={userRating || 0} onChange={setUserRating} disabled={ratingLoading} />
                        <button
                          onClick={submitRating}
                          disabled={ratingLoading || !userRating}
                          className="ml-auto px-3 py-1 rounded-lg bg-teal-700 text-white text-sm disabled:opacity-60"
                        >
                          {ratingLoading ? 'Saving…' : (userRating ? 'Submit' : 'Set rating')}
                        </button>
                      </div>

                      {/* optional comment */}
                      <div>
                        <textarea
                          placeholder="Optional short comment (helpful for others)"
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          rows={2}
                          className="w-full mt-2 border rounded-md px-3 py-2"
                        />
                      </div>
                    </div>
                  )}

                  {!user && (
                    <div className="mt-3 text-sm text-slate-500">Login to add your rating and comment.</div>
                  )}
                </div>
              </div>

              {/* bottom meta row */}
              <div className="mt-6 flex items-center justify-between text-sm text-slate-500">
                <div>Posted by <strong className="text-slate-700">{authorName}</strong></div>
                <div className="flex items-center gap-3">
                  {isOwner && (
                    <>
                      <button
                        onClick={() => navigate(`/edit-recipe/${recipe._id}`)}
                        className="text-xs px-3 py-1 bg-amber-100 text-amber-700 rounded-md hover:bg-amber-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="text-xs px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
                      >
                        {deleting ? 'Deleting…' : 'Delete'}
                      </button>
                    </>
                  )}
                  <button className="text-xs px-3 py-1 bg-slate-100 rounded-md">Save</button>
                  <button onClick={() => window.print()} className="text-xs px-3 py-1 bg-slate-100 rounded-md">Print</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="hidden lg:block">
          <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
            <div className="text-sm text-slate-500 uppercase tracking-wide">Recipe Details</div>
            <div className="text-slate-700 space-y-2">
              <div><strong>Created:</strong> {recipe.createdAt ? new Date(recipe.createdAt).toLocaleDateString() : 'Unknown'}</div>
              <div><strong>Author:</strong> {authorName}</div>
              <div><strong>Email:</strong> {authorEmail || 'N/A'}</div>
              <div><strong>Prep Time:</strong> {prepTime}</div>
              <div><strong>Cook Time:</strong> {cookTime}</div>
              <div><strong>Rating:</strong> {rating ?? 'N/A'}</div>
              <div><strong>Ingredients:</strong> {(recipe.ingredients || []).length}</div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
