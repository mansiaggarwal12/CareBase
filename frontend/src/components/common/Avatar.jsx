import React from 'react';

const Avatar = ({ name, src, size = 'md', className = '' }) => {
  const sizeMap = {
    sm: 'h-8 w-8 text-sm',
    md: 'h-10 w-10 text-base',
    lg: 'h-14 w-14 text-xl',
    xl: 'h-20 w-20 text-3xl',
  };

  const initials = name
    ? name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Avatar'}
        className={`rounded-full object-cover ${sizeMap[size]} ${className}`}
      />
    );
  }

  return (
    <div
      className={`rounded-full bg-primary-100 text-primary-700 font-semibold flex items-center justify-center ${sizeMap[size]} ${className}`}
    >
      {initials}
    </div>
  );
};

export default Avatar;
