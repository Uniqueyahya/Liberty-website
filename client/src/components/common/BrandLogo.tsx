import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'dark' | 'white';
  className?: string;
  showText?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  className = '',
  showText = true,
}) => {
  const isWhite = variant === 'white';

  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Crisp Solid Logo Emblem */}
      <div className="w-9 h-9 rounded-md bg-[#1E40AF] flex items-center justify-center text-white font-black text-xl select-none shrink-0">
        L
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-black text-sm tracking-normal uppercase ${
              isWhite ? 'text-white' : 'text-[#111827]'
            }`}
          >
            LIBERTY
          </span>
          <span
            className={`font-semibold text-[10px] tracking-normal uppercase ${
              isWhite ? 'text-gray-400' : 'text-gray-500'
            }`}
          >
            ELECTRONICS
          </span>
        </div>
      )}
    </Link>
  );
};
