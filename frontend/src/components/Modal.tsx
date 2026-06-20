import React, { useEffect } from 'react';
import * as Icons from './Icons';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: number;
  hideClose?: boolean;
}

export const Modal: React.FC<ModalProps> = ({ open, onClose, title, children, maxWidth = 480, hideClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-panel animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        style={{ width: '100%', maxWidth, padding: '1.5rem', maxHeight: '90vh', overflowY: 'auto' }}
        role="dialog"
        aria-modal="true"
      >
        {(title || !hideClose) && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{title}</h3>
            {!hideClose && (
              <button
                onClick={onClose}
                className="btn-secondary"
                style={{ padding: '0.4rem', borderRadius: '50%', display: 'flex', lineHeight: 0 }}
                aria-label="Close"
              >
                <Icons.Close size={18} />
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

export default Modal;
