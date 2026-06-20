import React from 'react';

interface MoodSliderProps {
  value: number; // 1..10
  onChange: (value: number) => void;
  disabled?: boolean;
}

const FACES: Record<number, string> = {
  1: '😣', 2: '😞', 3: '😟', 4: '😕', 5: '😐',
  6: '🙂', 7: '😊', 8: '😄', 9: '😁', 10: '🤩',
};

const LABELS: Record<number, string> = {
  1: 'Really struggling', 2: 'Low', 3: 'Down', 4: 'Meh', 5: 'Okay',
  6: 'Alright', 7: 'Good', 8: 'Great', 9: 'Wonderful', 10: 'Amazing',
};

export const MoodSlider: React.FC<MoodSliderProps> = ({ value, onChange, disabled }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
      <span style={{ fontSize: '2.5rem', lineHeight: 1 }} aria-hidden>
        {FACES[value]}
      </span>
      <div style={{ textAlign: 'left' }}>
        <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}>
          {value}<span style={{ fontSize: '1rem', color: 'hsl(var(--text-muted))', fontWeight: 500 }}>/10</span>
        </div>
        <div style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>{LABELS[value]}</div>
      </div>
    </div>
    <input
      type="range"
      className="mood-slider"
      min={1}
      max={10}
      step={1}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label="Mood score"
    />
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'hsl(var(--text-muted))' }}>
      <span>Tough</span>
      <span>Great</span>
    </div>
  </div>
);

export default MoodSlider;
