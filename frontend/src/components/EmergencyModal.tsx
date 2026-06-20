import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { Helpline, Profile } from '../services/api';
import Modal from './Modal';
import Skeleton from './Skeleton';
import ErrorState from './ErrorState';
import * as Icons from './Icons';

interface EmergencyModalProps {
  open: boolean;
  onClose: () => void;
  profile: Profile | null;
  onTalkToHelp: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ open, onClose, profile, onTalkToHelp }) => {
  const [helplines, setHelplines] = useState<Helpline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = () => {
    setLoading(true);
    setError(false);
    api
      .getHelplines(profile?.region)
      .then(setHelplines)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (open) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, profile?.region]);

  return (
    <Modal open={open} onClose={onClose} maxWidth={460} title={
      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'hsl(var(--error))' }}>
        <Icons.Shield size={20} /> You're not alone
      </span>
    }>
      <p style={{ fontSize: '0.9rem', color: 'hsl(var(--text-secondary))', marginBottom: '1rem', lineHeight: 1.5 }}>
        Reach out right now. These lines are free, confidential, and available to talk you through this moment.
      </p>

      {/* Personal emergency contact */}
      {profile?.emergency_contact_phone && (
        <a
          href={`tel:${profile.emergency_contact_phone}`}
          className="glass-panel"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1rem', marginBottom: '1rem', textDecoration: 'none', border: '1px solid hsl(var(--primary) / 0.4)' }}
        >
          <span style={{ color: 'hsl(var(--primary))', display: 'flex' }}><Icons.Phone size={20} /></span>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700, color: 'hsl(var(--text-primary))', fontSize: '0.92rem' }}>
              {profile.emergency_contact_name || 'Your emergency contact'}
            </p>
            <p style={{ fontSize: '0.82rem', color: 'hsl(var(--primary))' }}>{profile.emergency_contact_phone}</p>
          </div>
          <Icons.ArrowRight size={16} style={{ color: 'hsl(var(--text-muted))' }} />
        </a>
      )}

      <p style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'hsl(var(--text-muted))', marginBottom: '0.6rem' }}>
        Helplines
      </p>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={62} radius="var(--radius-md)" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message="Couldn't load helplines." onRetry={load} compact />
      ) : (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {helplines.map((h) => (
            <a
              key={h.id}
              href={`tel:${h.phone_number.replace(/[^0-9+]/g, '')}`}
              className="glass-panel"
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', textDecoration: 'none' }}
            >
              <span style={{ color: 'hsl(var(--success))', display: 'flex' }}><Icons.Phone size={18} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 700, color: 'hsl(var(--text-primary))', fontSize: '0.9rem' }}>{h.org_name}</p>
                {h.description && <p style={{ fontSize: '0.76rem', color: 'hsl(var(--text-muted))' }}>{h.description}</p>}
              </div>
              <span style={{ fontWeight: 700, color: 'hsl(var(--primary))', fontSize: '0.95rem' }}>{h.phone_number}</span>
            </a>
          ))}
        </div>
      )}

      <button
        onClick={onTalkToHelp}
        className="btn-primary"
        style={{ width: '100%', marginTop: '1.25rem', padding: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
      >
        <Icons.MessageCircle size={18} color="white" /> Talk to Help
      </button>
    </Modal>
  );
};

export default EmergencyModal;
