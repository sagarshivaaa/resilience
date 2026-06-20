import React from 'react';
import type { SuccessStory } from '../services/api';
import * as Icons from './Icons';

interface SuccessStoryCardProps {
  story: SuccessStory;
  style?: React.CSSProperties;
}

export const SuccessStoryCard: React.FC<SuccessStoryCardProps> = ({ story, style }) => (
  <div
    className="glass-panel"
    style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', ...style }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          flexShrink: 0,
          background: story.image_url ? `center/cover no-repeat url(${story.image_url})` : 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 700,
        }}
      >
        {!story.image_url && story.name.charAt(0)}
      </div>
      <div style={{ minWidth: 0 }}>
        <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>{story.name}</p>
        <p style={{ fontSize: '0.8rem', color: 'hsl(var(--primary))', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Icons.TrendingUp size={13} /> {story.headline}
        </p>
      </div>
    </div>
    <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', lineHeight: 1.55 }}>{story.story}</p>
  </div>
);

export default SuccessStoryCard;
