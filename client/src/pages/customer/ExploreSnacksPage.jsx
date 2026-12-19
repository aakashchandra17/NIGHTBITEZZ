import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { customerApi } from '../../api/client';
import { useStore } from '../../context/StoreContext';
import ProductCard from '../../components/common/ProductCard';

export default function ExploreSnacksPage() {
  const { catalogVersion } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || 'all';
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    customerApi
      .get('/public/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, [catalogVersion]);

  useEffect(() => {
    let active = true;
    if (products.length === 0) setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
    if (search.trim()) params.set('search', search.trim());
    if (sort) params.set('sort', sort);
    if (inStockOnly) params.set('inStock', 'true');

    const timer = setTimeout(() => {
      customerApi
        .get(`/public/products?${params.toString()}`)
        .then((res) => {
          if (active) setProducts(res.data.products || []);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 120);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedCategory, search, sort, inStockOnly, catalogVersion]);

  const selectCategory = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  return (
    <div className="pt-28 pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-heading uppercase tracking-[0.25em] text-[#00D9FF] mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#A855F7]" />
            MIDNIGHT INVENTORY GRID
          </p>
          <h1 className="font-display font-black text-3xl sm:text-5xl tracking-wide">
            EXPLORE <span className="neon-text-gradient">SNACKS</span>
          </h1>
        </div>

        {/* Search & Sort Controls */}
        <div className="glass-panel rounded-2xl p-4 mb-6 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chips, chocolates, ramen, cold drinks..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white placeholder:text-[#A7AEC2]/60"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-heading text-[#A7AEC2] cursor-pointer px-3 py-2 rounded-xl bg-[#050610] border border-white/10">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#00D9FF]"
              />
              In Stock Only
            </label>

            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#050610] border border-white/10">
              <SlidersHorizontal className="w-4 h-4 text-[#A855F7]" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-transparent text-xs font-heading text-white outline-none cursor-pointer"
              >
                <option value="featured" className="bg-[#0B1020]">
                  Player Favourites
                </option>
                <option value="price_asc" className="bg-[#0B1020]">
                  Price: Low to High
                </option>
                <option value="price_desc" className="bg-[#0B1020]">
                  Price: High to Low
                </option>
                <option value="newest" className="bg-[#0B1020]">
                  Newest Drops
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Animated Category Tabs */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-3 mb-8">
          <button
            type="button"
            onClick={() => selectCategory('all')}
            className={`relative px-4 py-2 rounded-xl text-xs font-display font-bold tracking-wider whitespace-nowrap transition ${
              selectedCategory === 'all'
                ? 'bg-gradient-to-r from-[#A855F7] to-[#00D9FF] text-white shadow-neon-purple'
                : 'bg-[#101426] border border-white/10 text-[#A7AEC2] hover:text-white'
            }`}
          >
            ALL SNACKS
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat._id}
                type="button"
                onClick={() => selectCategory(cat.slug)}
                className={`relative px-4 py-2 rounded-xl text-xs font-display font-bold tracking-wider whitespace-nowrap transition ${
                  active
                    ? 'bg-gradient-to-r from-[#A855F7] to-[#00D9FF] text-white shadow-neon-purple'
                    : 'bg-[#101426] border border-white/10 text-[#A7AEC2] hover:text-white'
                }`}
              >
                {cat.name.toUpperCase()}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-96 rounded-2xl bg-[#101426] border border-white/5 animate-pulse"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl bg-[#101426] border border-white/10 p-12 text-center">
            <h3 className="font-display font-bold text-xl text-white">No matching snacks found</h3>
            <p className="text-sm text-[#A7AEC2] mt-2">
              Try clearing your search filter or choosing another category.
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedCategory}-${sort}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
