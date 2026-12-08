import React, { useEffect, useState } from 'react';
import { DrawingOverride } from '../utils/drawingStorage';
import { CadDiagram } from './CadDiagram';

interface DrawingViewportProps {
  projectNum: string;
  title: string;
  override?: DrawingOverride;
  activeMediaIndex?: number;
  variant?: 'hero' | 'card';
  className?: string;
}

export const DrawingViewport: React.FC<DrawingViewportProps> = ({
  projectNum,
  title,
  override,
  activeMediaIndex = 0,
  variant = 'card',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const items = override?.items ?? [];
  const safeIndex =
    items.length > 0 ? Math.min(Math.max(activeMediaIndex, 0), items.length - 1) : 0;
  const activeItem = items[safeIndex];

  useEffect(() => {
    setImgError(false);
  }, [activeItem?.src]);

  if (activeItem?.src && !imgError) {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center overflow-hidden ${
          override?.surface === 'light' ? 'bg-white' : 'bg-[#0C0E12]'
        } ${className}`}
      >
        <img
          src={activeItem.src}
          alt={activeItem.caption || `${title} engineering photo ${safeIndex + 1}`}
          referrerPolicy="no-referrer"
          decoding="async"
          onError={() => setImgError(true)}
          className={`block w-full h-full ${
            override?.fit === 'cover' ? 'object-cover' : 'object-contain'
          }`}
        />
      </div>
    );
  }

  return <CadDiagram projectNum={projectNum} title={title} variant={variant} />;
};
