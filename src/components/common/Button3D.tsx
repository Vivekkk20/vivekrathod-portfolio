import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

export interface Button3DProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'icon' | 'floating' | 'project';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  href?: string;
  external?: boolean;
  download?: boolean | string;
  children?: React.ReactNode;
}

export const Button3D: React.FC<Button3DProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  href,
  external = false,
  download,
  className,
  children,
  onClick,
  ...props
}) => {
  const sizeClasses = {
    sm: 'text-xs px-3.5 py-1.5 rounded-lg gap-1.5',
    md: 'text-sm px-5 py-2.5 rounded-xl gap-2 font-medium',
    lg: 'text-base px-6 py-3 rounded-xl gap-2.5 font-semibold',
  };

  const variantClasses = {
    primary:
      'bg-gradient-to-b from-[#0066FF] to-[#0052cc] text-white border-b-[4px] border-[#003d99] shadow-[0_6px_20px_rgba(0,102,255,0.25)] hover:shadow-[0_10px_25px_rgba(0,102,255,0.38)] hover:-translate-y-0.5 active:translate-y-1 active:border-b-[2px] active:shadow-[0_2px_8px_rgba(0,102,255,0.2)]',
    secondary:
      'bg-white text-navy border border-border border-b-[4px] border-b-[#CBD5E1] shadow-[0_4px_14px_rgba(15,23,42,0.04)] hover:bg-surface-50 hover:border-b-[#94A3B8] hover:-translate-y-0.5 active:translate-y-1 active:border-b-[2px] active:shadow-sm',
    outline:
      'bg-transparent text-navy hover:text-blue-electric border-2 border-border hover:border-blue-electric/40 hover:bg-blue-50/40 hover:-translate-y-0.5 active:translate-y-0.5 shadow-sm',
    icon:
      'p-2.5 rounded-xl bg-white border border-border border-b-[3px] border-b-[#CBD5E1] text-navy hover:text-blue-electric hover:border-b-blue-electric/40 hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-[1px] shadow-sm flex items-center justify-center',
    floating:
      'fixed z-40 bg-white/95 backdrop-blur-md text-navy border border-border shadow-[0_12px_30px_rgba(15,23,42,0.12)] hover:shadow-[0_16px_36px_rgba(0,102,255,0.2)] hover:text-blue-electric hover:-translate-y-1 active:translate-y-0 rounded-full p-3.5 transition-all',
    project:
      'bg-surface-100 text-navy hover:text-white hover:bg-blue-electric border border-border border-b-[3px] border-b-[#CBD5E1] hover:border-b-[#0047b3] hover:-translate-y-0.5 active:translate-y-0.5 shadow-sm font-medium',
  };

  const baseClasses =
    'inline-flex items-center justify-center select-none cursor-pointer transition-all duration-150 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-electric focus-visible:ring-offset-2';

  const combinedClasses = cn(
    baseClasses,
    variant !== 'icon' && sizeClasses[size],
    variantClasses[variant],
    className
  );

  const content = (
    <>
      {icon && iconPosition === 'left' && (
        <span className="transition-transform duration-150 group-hover:scale-110 flex-shrink-0">
          {icon}
        </span>
      )}
      {children && <span>{children}</span>}
      {icon && iconPosition === 'right' && (
        <span className="transition-transform duration-150 group-hover:translate-x-0.5 flex-shrink-0">
          {icon}
        </span>
      )}
    </>
  );

  if (href) {
    const { title, 'aria-label': ariaLabel } = props;
    const accessibleLabel = ariaLabel || title;

    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          title={title}
          aria-label={accessibleLabel}
          className={cn(combinedClasses, 'group')}
        >
          {content}
        </a>
      );
    }
    if (href.startsWith('/') && !download) {
      return (
        <Link
          to={href}
          title={title}
          aria-label={accessibleLabel}
          className={cn(combinedClasses, 'group')}
          onClick={onClick as any}
        >
          {content}
        </Link>
      );
    }
    return (
      <a
        href={href}
        download={download}
        title={title}
        aria-label={accessibleLabel}
        className={cn(combinedClasses, 'group')}
        onClick={onClick as any}
      >
        {content}
      </a>
    );
  }

  return (
    <button className={cn(combinedClasses, 'group')} onClick={onClick} {...props}>
      {content}
    </button>
  );
};
