import React from 'react';
import { GameId } from '../types';

interface GameIconProps {
  gameId: GameId;
  size?: number;
  className?: string;
}

export const GameIcon: React.FC<GameIconProps> = ({ gameId, size = 24, className }) => {
  if (gameId === 'matraquilhos') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <circle cx="12" cy="5.5" r="2.2" fill="currentColor" stroke="none" />
        <line x1="3" y1="11" x2="21" y2="11" />
        <path d="M9.5 9.2h5l-.8 7.3h-3.4L9.5 9.2Z" fill="currentColor" stroke="none" />
        <line x1="10.8" y1="16.5" x2="10.8" y2="20.5" />
        <line x1="13.2" y1="16.5" x2="13.2" y2="20.5" />
      </svg>
    );
  }

  if (gameId === 'xadrez') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M12 3v3" />
        <path d="M10.2 4.5h3.6" />
        <path d="M9.5 7.5h5l-.8 3.2h-3.4l-.8-3.2Z" />
        <path d="M10.4 10.7 9 17.5h6l-1.4-6.8" />
        <rect x="7" y="17.5" width="10" height="3" rx="1" />
      </svg>
    );
  }

  if (gameId === 'damas') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <ellipse cx="10" cy="10.5" rx="6.5" ry="3.2" />
        <path d="M3.5 10.5v3.2c0 1.8 2.9 3.2 6.5 3.2s6.5-1.4 6.5-3.2v-3.2" />
        <ellipse cx="15" cy="15" rx="5.5" ry="2.7" fill="#ffffff" />
        <path d="M9.5 15v2.6c0 1.5 2.5 2.7 5.5 2.7s5.5-1.2 5.5-2.7V15" />
      </svg>
    );
  }

  // Ténis de Mesa (Ping-pong paddle & ball)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14.8 4.4a5.8 5.8 0 0 1 4.8 9.6l-3.4 3.4-5.2-5.2 3.8-7.8Z" />
      <circle cx="13.2" cy="9.8" r="5.6" />
      <path d="M9.2 13.8 5.3 17.7a1.5 1.5 0 0 0 2.1 2.1l3.9-3.9" />
      <circle cx="18.8" cy="18.2" r="2.2" fill="currentColor" stroke="none" />
    </svg>
  );
};
