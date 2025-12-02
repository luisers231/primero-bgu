import React from 'react';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'blue' | 'purple' | 'green' | 'danger';
  fullWidth?: boolean;
}

const NeonButton: React.FC<Props> = ({ children, variant = 'blue', fullWidth = false, className = '', ...props }) => {
  const baseClasses = "relative px-6 py-3 font-display font-bold uppercase tracking-wider transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed border";
  
  const variants = {
    blue: "text-cyan-400 border-cyan-400 hover:bg-cyan-400/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.5)]",
    purple: "text-fuchsia-400 border-fuchsia-400 hover:bg-fuchsia-400/10 hover:shadow-[0_0_15px_rgba(232,121,249,0.5)]",
    green: "text-green-400 border-green-400 hover:bg-green-400/10 hover:shadow-[0_0_15px_rgba(74,222,128,0.5)]",
    danger: "text-red-500 border-red-500 hover:bg-red-500/10 hover:shadow-[0_0_15px_rgba(239,68,68,0.5)]",
  };

  return (
    <button 
      className={`${baseClasses} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </button>
  );
};

export default NeonButton;