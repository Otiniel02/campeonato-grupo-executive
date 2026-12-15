import React from 'react';

interface ExecutiveLogoProps {
  inverted?: boolean;
  className?: string;
  logoUrl?: string;
  alt?: string;
}

export const ExecutiveLogo: React.FC<ExecutiveLogoProps> = ({
  inverted = false,
  className = 'h-7 sm:h-8 lg:h-9',
  logoUrl = '/images/logo-grupo-executive.png',
  alt = 'Grupo Executive',
}) => {
  return (
    <img
      src={logoUrl || '/images/logo-grupo-executive.png'}
      alt={alt}
      className={`${className} w-auto object-contain block select-none ${
        inverted ? 'brightness-0 invert' : ''
      }`}
    />
  );
};
