import React, { useState, useEffect } from 'react';

const SERVICE_FALLBACK_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23eef2ff'/%3E%3Cstop offset='100%25' stop-color='%23e0e7ff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='500' fill='url(%23g)'/%3E%3Ccircle cx='400' cy='220' r='56' fill='%234f46e5' opacity='0.12'/%3E%3Cpath d='M380 220h40M400 200v40' stroke='%234f46e5' stroke-width='6' stroke-linecap='round'/%3E%3Ctext x='400' y='320' text-anchor='middle' font-family='sans-serif' font-size='22' font-weight='700' fill='%234338ca'%3EAuraCare Studio Service%3C/text%3E%3C/svg%3E";

function getAvatarFallbackSvg(name = 'Specialist') {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'SP';
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cdefs%3E%3ClinearGradient id='ag' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%234f46e5'/%3E%3Cstop offset='100%25' stop-color='%236366f1'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='200' height='200' fill='url(%23ag)'/%3E%3Ctext x='100' y='114' text-anchor='middle' font-family='sans-serif' font-size='64' font-weight='800' fill='white'%3E${encodeURIComponent(initials)}%3C/text%3E%3C/svg%3E`;
}

export default function SafeImage({
  src,
  alt = '',
  className = '',
  variant = 'service',
  fallbackName = '',
}) {
  const fallback = variant === 'avatar' ? getAvatarFallbackSvg(fallbackName || alt) : SERVICE_FALLBACK_SVG;
  const [imgSrc, setImgSrc] = useState(src || fallback);

  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallback) {
          setImgSrc(fallback);
        }
      }}
      className={className}
    />
  );
}
