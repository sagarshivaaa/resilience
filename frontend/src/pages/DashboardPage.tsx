import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import type { MoodCheckIn, Profile, ResilienceScore } from '../services/api';
import StatCard from '../components/StatCard';
import Skeleton from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import QuoteBanner from '../components/QuoteBanner';
import ResilienceTrendChart from '../components/ResilienceTrendChart';
import SuccessStoriesCarousel from '../components/SuccessStoriesCarousel';
import CheckInFlow from './CheckInFlow';
import { avatarEmoji } from '../components/AvatarPicker';
import * as Icons from '../components/Icons';

interface DashboardPageProps {
  profile: Profile;
  onLogout: () => void;
  onSeeAllStories: () => void;
  themeMode: 'light' | 'dark';
  onToggleTheme: () => void;
}

function computeStreak(checkins: MoodCheckIn[]): number {
  if (!checkins.length) return 0;
  const days = new Set(checkins.map((c) => new Date(c.created_at).toDateString()));
  let streak = 0;
  const cursor = new Date();
  // allow today OR yesterday to seed the streak
  if (!days.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);
  while (days.has(cursor.toDateString())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ profile, onLogout, onSeeAllStories, themeMode, onToggleTheme }) => {
  const [resilience, setResilience] = useState<ResilienceScore | null>(null);
  const [resLoading, setResLoading] = useState(true);
  const [resError, setResError] = useState(false);

  const [checkins, setCheckins] = useState<MoodCheckIn[]>([]);
  const [ciLoading, setCiLoading] = useState(true);
  const [ciError, setCiError] = useState(false);

  const [checkInOpen, setCheckInOpen] = useState(false);

  const loadResilience = useCallback(() => {
    setResLoading(true);
    setResError(false);
    api.getResilienceScore().then(setResilience).catch(() => setResError(true)).finally(() => setResLoading(false));
  }, []);

  const loadCheckins = useCallback(() => {
    setCiLoading(true);
    setCiError(false);
    api.getCheckIns().then(setCheckins).catch(() => setCiError(true)).finally(() => setCiLoading(false));
  }, []);

  useEffect(() => { loadResilience(); loadCheckins(); }, [loadResilience, loadCheckins]);

  const onCheckInCompleted = () => { loadResilience(); loadCheckins(); };

  const streak = computeStreak(checkins);

  return (
    <div className="container animate-fade-in" style={{ maxWidth: 1080 }}>
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div className="avatar-swatch" style={{ cursor: 'default' }}>{avatarEmoji(profile.avatar)}</div>
          <div>
            <p style={{ fontSize: '0.82rem', color: 'hsl(var(--text-muted))' }}>Welcome back,</p>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{profile.display_name} <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'hsl(var(--text-muted))' }}>· {profile.exam_target}</span></h1>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button onClick={onToggleTheme} className="btn-secondary" style={{ padding: '0.55rem', borderRadius: '50%', display: 'flex' }} title="Toggle theme" aria-label="Toggle theme">
            {themeMode === 'light' ? <Icons.Moon size={17} /> : <Icons.Sun size={17} />}
          </button>
          <button onClick={onLogout} className="btn-secondary" style={{ padding: '0.55rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Icons.LogOut size={16} /> Log out
          </button>
        </div>
      </header>

      <div style={{ marginBottom: '1.5rem' }}>
        <QuoteBanner />
      </div>

      {/* Stats + CTA */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {resLoading ? (
          <Skeleton height={120} radius="var(--radius-md)" />
        ) : resError ? (
          <ErrorState message="Couldn't load your resilience score." onRetry={loadResilience} compact />
        ) : (
          <StatCard label="Resilience Score" value={resilience?.score ?? 0} icon={<Icons.Shield size={18} />} hint="out of 100" />
        )}

        {ciLoading ? (
          <Skeleton height={120} radius="var(--radius-md)" />
        ) : ciError ? (
          <ErrorState message="Couldn't load your streak." onRetry={loadCheckins} compact />
        ) : (
          <StatCard label="Check-in Streak" value={`${streak} ${streak === 1 ? 'day' : 'days'}`} icon={<Icons.Flame size={18} />} accent="hsl(var(--warning))" hint="keep it going" />
        )}

        <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem', background: 'linear-gradient(135deg, hsl(var(--primary) / 0.12), hsl(var(--secondary) / 0.08))' }}>
          <div>
            <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>How are you feeling today?</p>
            <p style={{ fontSize: '0.82rem', color: 'hsl(var(--text-secondary))' }}>A 1-minute check-in keeps your trend alive.</p>
          </div>
          <button onClick={() => setCheckInOpen(true)} className="btn-primary" style={{ padding: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Icons.Sparkles size={16} /> Check in now
          </button>
        </div>
      </div>

      {/* Trend chart */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Icons.TrendingUp size={18} style={{ color: 'hsl(var(--primary))' }} /> Your resilience trend
        </h3>
        {resLoading ? (
          <Skeleton height={160} radius="var(--radius-md)" />
        ) : resError ? (
          <ErrorState message="Couldn't load your trend." onRetry={loadResilience} compact />
        ) : (
          <div className="animate-fade-in">
            <ResilienceTrendChart trend={resilience?.trend ?? []} />
          </div>
        )}
      </div>

      {/* Success stories */}
      <SuccessStoriesCarousel onSeeAll={onSeeAllStories} />

      <CheckInFlow open={checkInOpen} onClose={() => setCheckInOpen(false)} onCompleted={onCheckInCompleted} />
    </div>
  );
};

export default DashboardPage;
