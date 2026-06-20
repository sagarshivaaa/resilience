import React from 'react';

// Fixed avatar set — keys (`avatar-N`) are what get stored on the Profile.
export const AVATARS: { key: string; emoji: string }[] = [
  { key: 'avatar-1', emoji: '🦊' },
  { key: 'avatar-2', emoji: '🐼' },
  { key: 'avatar-3', emoji: '🦉' },
  { key: 'avatar-4', emoji: '🐱' },
  { key: 'avatar-5', emoji: '🐧' },
  { key: 'avatar-6', emoji: '🦁' },
  { key: 'avatar-7', emoji: '🐢' },
  { key: 'avatar-8', emoji: '🦄' },
];

export function avatarEmoji(key?: string | null): string {
  return AVATARS.find((a) => a.key === key)?.emoji ?? '🙂';
}

interface AvatarPickerProps {
  value: string;
  onChange: (key: string) => void;
}

export const AvatarPicker: React.FC<AvatarPickerProps> = ({ value, onChange }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
    {AVATARS.map((a) => (
      <button
        key={a.key}
        type="button"
        onClick={() => onChange(a.key)}
        className={`avatar-swatch ${value === a.key ? 'selected' : ''}`}
        aria-label={a.key}
        aria-pressed={value === a.key}
      >
        {a.emoji}
      </button>
    ))}
  </div>
);

export default AvatarPicker;
