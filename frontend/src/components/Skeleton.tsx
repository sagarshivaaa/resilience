import React from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  radius?: string | number;
  style?: React.CSSProperties;
  className?: string;
}

/** Shimmering placeholder shaped like the content it stands in for. */
export const Skeleton: React.FC<SkeletonProps> = ({ width = '100%', height = 16, radius, style, className }) => (
  <div
    className={`skeleton ${className || ''}`}
    style={{
      width,
      height,
      borderRadius: radius ?? 'var(--radius-sm)',
      ...style,
    }}
  />
);

export default Skeleton;
