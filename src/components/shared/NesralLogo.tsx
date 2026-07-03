import React from 'react';
import mark from '@/assets/nesral-mark.png';

interface Props {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = {
  sm: { img: 'h-8 w-8', text: 'text-2xl' },
  md: { img: 'h-11 w-11', text: 'text-[32px]' },
  lg: { img: 'h-14 w-14', text: 'text-[40px]' },
};

const NesralLogo: React.FC<Props> = ({ size = 'md', className = '' }) => {
  const s = sizes[size];
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <img src={mark} alt="Nesral" className={`${s.img} object-contain`} loading="lazy" width={512} height={512} />
      <span className={`${s.text} font-extrabold tracking-[0.18em] text-foreground leading-none`}>NESRAL</span>
    </div>
  );
};

export default NesralLogo;
