import React from 'react';

/** Con tem giao hàng: đơn vị điểm đổi quà của Chip Giao Hàng (thay cho đồng xu). */
export const StampIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 30" className={className} aria-hidden="true" focusable="false">
    <path
      d="M3 1h2a1.5 1.5 0 0 0 3 0h2a1.5 1.5 0 0 0 3 0h2a1.5 1.5 0 0 0 3 0h3v3a1.5 1.5 0 0 0 0 3v3a1.5 1.5 0 0 0 0 3v3a1.5 1.5 0 0 0 0 3v3a1.5 1.5 0 0 0 0 3v4h-3a1.5 1.5 0 0 0-3 0h-2a1.5 1.5 0 0 0-3 0h-2a1.5 1.5 0 0 0-3 0H3a1.5 1.5 0 0 0-3 0V1Z"
      fill="#ffe524"
      stroke="#140c04"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <rect x="5" y="5" width="13" height="18" rx="2" fill="#f97316" stroke="#140c04" strokeWidth="1.2" />
    <path d="M11.5 8.5l1.4 2.9 3.2.4-2.3 2.2.6 3.1-2.9-1.5-2.9 1.5.6-3.1-2.3-2.2 3.2-.4z" fill="#fff7ed" />
  </svg>
);
