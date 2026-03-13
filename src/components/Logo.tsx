import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
}

const Logo: React.FC<LogoProps> = ({ className = "h-10", variant = 'light' }) => {
  const textColor = variant === 'dark' ? '#FFFFFF' : '#1F4A7C';
  const subtitleColor = variant === 'dark' ? '#AAAAAA' : '#666666';
  const lineColor = variant === 'dark' ? '#555555' : '#888888';

  return (
    <svg viewBox="0 0 550 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Handshake Icon */}
      <g transform="translate(10, 20) scale(0.9)">
        {/* Blue Hand (Left) */}
        <path d="M10 35 C 20 25, 30 20, 45 25 L 75 40 C 85 45, 90 55, 85 65 L 75 80 C 70 90, 60 95, 50 90 L 20 75 C 10 70, 5 60, 10 50 Z" fill="#1F4A7C" />
        <path d="M45 25 L 75 40 L 65 55 L 35 40 Z" fill="#1F4A7C" />
        <path d="M55 30 L 85 45 L 75 60 L 45 45 Z" fill="#1F4A7C" />
        <path d="M65 35 L 95 50 L 85 65 L 55 50 Z" fill="#1F4A7C" />
        
        {/* Orange Hand (Right) */}
        <path d="M130 35 C 120 25, 110 20, 95 25 L 65 40 C 55 45, 50 55, 55 65 L 65 80 C 70 90, 80 95, 90 90 L 120 75 C 130 70, 135 60, 130 50 Z" fill="#F37021" />
        <path d="M95 25 L 65 40 L 75 55 L 105 40 Z" fill="#F37021" />
        <path d="M85 30 L 55 45 L 65 60 L 95 45 Z" fill="#F37021" />
        <path d="M75 35 L 45 50 L 55 65 L 85 50 Z" fill="#F37021" />
      </g>
      
      {/* EduVendas AO Text */}
      <text x="150" y="75" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="56" fill={textColor} letterSpacing="-1">EduVendas</text>
      <text x="450" y="75" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="56" fill="#F37021" letterSpacing="-1">AO</text>
      
      {/* Subtitle */}
      <line x1="150" y1="100" x2="180" y2="100" stroke={lineColor} strokeWidth="1" />
      <text x="190" y="105" fontFamily="Arial, sans-serif" fontSize="16" fill={subtitleColor} letterSpacing="0.5">Vendas de produtos digitais</text>
      <line x1="440" y1="100" x2="470" y2="100" stroke={lineColor} strokeWidth="1" />
    </svg>
  );
};

export default Logo;
