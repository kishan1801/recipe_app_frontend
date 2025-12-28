// src/pages/AddRecipe.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../contexts/AuthContext';

export default function AddRecipe() {
  const navigate = useNavigate();
  const { id } = useParams(); // if present -> edit mode
  const isEdit = Boolean(id);
  const { token } = useAuth();

  const [title, setTitle] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [directions, setDirections] = useState('');
  const [imageFile, setImageFile] = useState(null);

  // new fields
  const [tagsText, setTagsText] = useState('');
  const [prepTime, setPrepTime] = useState('20');
  const [cookTime, setCookTime] = useState('30');
  const [difficulty, setDifficulty] = useState('Easy');

  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isEdit) return;
    // fetch the existing recipe and prefill
    const fetchRecipe = async () => {
      try {
        const res = await axiosInstance.get(`/api/recipes/${id}`);
        const r = res.data;
        setTitle(r.title || '');
        setIngredientsText((r.ingredients || []).join('\n'));
        setDirections(r.directions || '');
        setTagsText((r.tags || []).join(', '));
        setPrepTime(r.prepTime ? String(r.prepTime) : '0');
        setCookTime(r.cookTime ? String(r.cookTime) : '0');
        setDifficulty(r.difficulty || 'Medium');
        // note: imageFile not set here; user can upload a new image if they want
      } catch (err) {
        console.error('Fetch recipe for edit failed:', err);
        alert('Failed to load recipe for editing');
      }
    };
    fetchRecipe();
  }, [id, isEdit]);

  const handleFileChange = (e) => {
    const f = e.target.files?.[0] || null;
    setImageFile(f);
  };

  const parseIngredients = () =>
    ingredientsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const parseTags = () =>
    tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const ingredients = parseIngredients();
      const tags = parseTags();

      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('directions', directions.trim());
      fd.append('ingredients', JSON.stringify(ingredients));
      fd.append('tags', JSON.stringify(tags));
      fd.append('prepTime', String(prepTime || 0));
      fd.append('cookTime', String(cookTime || 0));
      fd.append('difficulty', difficulty);

      if (imageFile) fd.append('image', imageFile);

      // ensure auth header
      if (token) axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      else delete axiosInstance.defaults.headers.common['Authorization'];

      let res;
      if (isEdit) {
        res = await axiosInstance.put(`/api/recipes/${id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await axiosInstance.post('/api/recipes', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      if (res.status === 200 || res.status === 201) {
        navigate(`/recipe/${res.data._id}`, { replace: true });
      } else {
        alert('Unexpected response from server');
      }
    } catch (err) {
      console.error('Save error', err);
      alert(err.response?.data?.message || 'Failed to submit recipe');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setIngredientsText('');
    setDirections('');
    setImageFile(null);
    setTagsText('');
    setPrepTime('20');
    setCookTime('30');
    setDifficulty('Easy');
    if (fileInputRef.current) fileInputRef.current.value = null;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">{isEdit ? 'Edit Recipe' : 'Add New Recipe'}</h2>

        <form onSubmit={submit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm text-slate-700">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full mt-2 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-200"
              placeholder="Chocolate Chip Cookies"
            />
          </div>

          {/* Ingredients */}
          <div>
            <label className="block text-sm text-slate-700">Ingredients (one per line)</label>
            <textarea
              required
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              rows={5}
              className="w-full mt-2 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-200"
              placeholder={`all-purpose flour\nbaking soda\nsalt\nunsalted butter\nchocolate chips`}
            />
            <div className="text-xs text-slate-400 mt-1">Tip: Press Enter after each ingredient.</div>
          </div>

          {/* Directions */}
          <div>
            <label className="block text-sm text-slate-700">Directions</label>
            <textarea
              required
              value={directions}
              onChange={(e) => setDirections(e.target.value)}
              rows={6}
              className="w-full mt-2 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-200"
              placeholder="Preheat oven to 350°F..."
            />
          </div>

          {/* Tags, Times, Difficulty */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-1">
              <label className="block text-sm text-slate-700">Tags (comma separated)</label>
              <input
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="w-full mt-2 border rounded-xl px-4 py-2"
                placeholder="Easy, Vegetarian, Quick"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-700">Prep Time (minutes)</label>
              <input
                type="number"
                min={0}
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                className="w-full mt-2 border rounded-xl px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-700">Cook Time (minutes)</label>
              <input
                type="number"
                min={0}
                value={cookTime}
                onChange={(e) => setCookTime(e.target.value)}
                className="w-full mt-2 border rounded-xl px-4 py-2"
              />
            </div>

            <div className="md:col-span-1">
              <label className="block text-sm text-slate-700">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full mt-2 border rounded-xl px-4 py-2"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>
          </div>

          {/* Image */}
          <div>
            <label className="block text-sm text-slate-700">Image (optional)</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full mt-2"
            />
            {imageFile && (
              <div className="mt-3 rounded-lg overflow-hidden border">
                <img
                  src={URL.createObjectURL(imageFile)}
                  alt="preview"
                  className="w-full h-48 object-cover"
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              disabled={loading}
              type="submit"
              className="px-6 py-2 bg-teal-700 text-white rounded-xl shadow hover:shadow-lg transition"
            >
              {loading ? (isEdit ? 'Saving…' : 'Submitting…') : (isEdit ? 'Save changes' : 'Submit Recipe')}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 border rounded-xl"
            >
              Reset
            </button>

            <div className="ml-auto text-sm text-slate-500">
              {isEdit ? 'Editing recipe' : 'Logged in: you can add a recipe'}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
