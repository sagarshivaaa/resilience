import React from 'react';

interface LoadingSpinnerProps {
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}

/** Lightweight in-place spinner — used inside buttons during action waits. */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 16, color, style }) => (
  <span
    className="spinner"
    style={{ width: size, height: size, color: color ?? 'currentColor', ...style }}
    aria-label="loading"
    role="status"
  />
);

export default LoadingSpinner;
