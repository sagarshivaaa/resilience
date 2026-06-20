import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import type { SuccessStory } from '../services/api';
import SuccessStoryCard from '../components/SuccessStoryCard';
import Skeleton from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import * as Icons from '../components/Icons';

interface SuccessStoriesPageProps {
  onBack: () => void;
}

export const SuccessStoriesPage: React.FC<SuccessStoriesPageProps> = ({ onBack }) => {
  const [stories, setStories] = useState<SuccessStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    api.getSuccessStories().then(setStories).catch(() => setError(true)).finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  return (
    <div className="container animate-fade-in" style={{ maxWidth: 980 }}>
      <button onClick={onBack} className="btn-secondary" style={{ padding: '0.5rem 0.9rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.25rem' }}>
        <Icons.ChevronLeft size={16} /> Back to dashboard
      </button>

      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Icons.Heart size={24} style={{ color: 'hsl(var(--primary))' }} /> They were where you are
        </h1>
        <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.95rem', marginTop: '0.35rem' }}>
          A paper doesn't decide your future. These people proved it — and so will you.
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="glass-panel" style={{ padding: '1.25rem' }}>
              <Skeleton height={44} width={44} radius="50%" style={{ marginBottom: 12 }} />
              <Skeleton height={14} width="60%" style={{ marginBottom: 8 }} />
              <Skeleton height={12} width="95%" style={{ marginBottom: 6 }} />
              <Skeleton height={12} width="85%" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState message="Couldn't load success stories." onRetry={load} />
      ) : stories.length === 0 ? (
        <EmptyState title="No stories yet" message="Check back soon." />
      ) : (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {stories.map((s) => <SuccessStoryCard key={s.id} story={s} />)}
        </div>
      )}
    </div>
  );
};

export default SuccessStoriesPage;
