import React, { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import type { SuccessStory } from '../services/api';
import SuccessStoryCard from './SuccessStoryCard';
import Skeleton from './Skeleton';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';
import * as Icons from './Icons';

interface SuccessStoriesCarouselProps {
  onSeeAll?: () => void;
}

export const SuccessStoriesCarousel: React.FC<SuccessStoriesCarouselProps> = ({ onSeeAll }) => {
  const [stories, setStories] = useState<SuccessStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const load = () => {
    setLoading(true);
    setError(false);
    api
      .getSuccessStories()
      .then(setStories)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const scroll = (dir: number) => {
    trackRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Icons.Heart size={18} style={{ color: 'hsl(var(--primary))' }} /> They were where you are
        </h3>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {onSeeAll && (
            <button onClick={onSeeAll} className="btn-secondary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}>
              See all
            </button>
          )}
          {!loading && !error && stories.length > 0 && (
            <>
              <button onClick={() => scroll(-1)} className="btn-secondary" style={{ padding: '0.4rem', borderRadius: '50%', display: 'flex' }} aria-label="Scroll left">
                <Icons.ChevronLeft size={16} />
              </button>
              <button onClick={() => scroll(1)} className="btn-secondary" style={{ padding: '0.4rem', borderRadius: '50%', display: 'flex' }} aria-label="Scroll right">
                <Icons.ChevronRight size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', gap: '1rem', overflow: 'hidden' }}>
          {[0, 1, 2].map((i) => (
            <div key={i} className="glass-panel" style={{ padding: '1.25rem', minWidth: 300, flexShrink: 0 }}>
              <Skeleton height={44} width={44} radius="50%" style={{ marginBottom: 12 }} />
              <Skeleton height={14} width="60%" style={{ marginBottom: 8 }} />
              <Skeleton height={12} width="90%" style={{ marginBottom: 6 }} />
              <Skeleton height={12} width="80%" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState message="Couldn't load success stories." onRetry={load} compact />
      ) : stories.length === 0 ? (
        <EmptyState title="No stories yet" />
      ) : (
        <div
          ref={trackRef}
          className="animate-fade-in"
          style={{ display: 'flex', gap: '1rem', overflowX: 'auto', scrollSnapType: 'x mandatory', paddingBottom: '0.5rem' }}
        >
          {stories.map((s) => (
            <SuccessStoryCard key={s.id} story={s} style={{ minWidth: 300, maxWidth: 300, flexShrink: 0, scrollSnapAlign: 'start' }} />
          ))}
        </div>
      )}
    </section>
  );
};

export default SuccessStoriesCarousel;
