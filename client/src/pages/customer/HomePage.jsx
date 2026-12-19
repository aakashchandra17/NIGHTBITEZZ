import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { customerApi } from '../../api/client';
import { useStore } from '../../context/StoreContext';
import HeroSection from '../../components/home/HeroSection';
import CategorySection from '../../components/home/CategorySection';
import FeaturedProducts from '../../components/home/FeaturedProducts';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const { catalogVersion } = useStore();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const featuredRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      customerApi.get('/public/categories'),
      customerApi.get('/public/products?featured=true'),
    ])
      .then(([catRes, prodRes]) => {
        if (!active) return;
        setCategories(catRes.data.categories || []);
        setProducts(prodRes.data.products || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [catalogVersion]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.gsap-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, [loading]);

  const scrollToFeatured = () => {
    featuredRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div ref={containerRef} className="min-h-screen">
      <HeroSection onOrderNow={scrollToFeatured} />
      <div className="gsap-reveal">
        <CategorySection categories={categories} loading={loading} />
      </div>
      <div className="gsap-reveal">
        <FeaturedProducts products={products} loading={loading} sectionRef={featuredRef} />
      </div>
    </div>
  );
}
