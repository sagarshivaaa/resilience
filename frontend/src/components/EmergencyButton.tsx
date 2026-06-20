import React from 'react';
import * as Icons from './Icons';

interface EmergencyButtonProps {
  onClick: () => void;
}

/** Always-visible floating SOS button (sits above the chat bubble). */
export const EmergencyButton: React.FC<EmergencyButtonProps> = ({ onClick }) => (
  <button
    onClick={onClick}
    className="fab btn-danger animate-pulse-glow"
    style={{ bottom: 92, right: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', paddingRight: '1rem' }}
    aria-label="Open emergency help"
    title="Need help now?"
  >
    <Icons.Shield size={24} color="white" />
    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'white', whiteSpace: 'nowrap' }}>Emergency</span>
  </button>
);

export default EmergencyButton;
