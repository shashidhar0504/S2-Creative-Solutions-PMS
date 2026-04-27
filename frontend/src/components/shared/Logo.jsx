// c:\Users\hp\Desktop\S2creation\frontend\src\components\shared\Logo.jsx
import React from 'react';

const Logo = ({ className = "w-10 h-10" }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full text-primary" fill="currentColor">
        {/* Geometric Hexagon Background */}
        <polygon points="50,5 95,25 95,75 50,95 5,75 5,25" fill="#13132A" stroke="currentColor" strokeWidth="3" />
        
        {/* S2 Text */}
        <text 
          x="50" 
          y="65" 
          fontFamily="Inter, sans-serif" 
          fontWeight="bold" 
          fontSize="45" 
          fill="currentColor" 
          textAnchor="middle"
        >
          S2
        </text>

        {/* Accent Geometric Path */}
        <path d="M20,50 Q50,20 80,50 T50,80" fill="none" stroke="#00D4FF" strokeWidth="4" />
      </svg>
      <span className="text-xl font-bold tracking-tight text-text-light hidden sm:block">
        <span className="text-primary">S2</span> Creative
      </span>
    </div>
  );
};

export default Logo;
