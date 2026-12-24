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
    sm: 'text-xs px-3.5 py-2 rounded-[7px] gap-1.5 font-semibold',
    md: 'text-sm px-5 py-2.5 rounded-[7px] gap-2 font-semibold',
    lg: 'text-sm sm:text-base px-6 py-3 rounded-[7px] gap-2.5 font-bold',
  };

  const variantClasses = {
    primary:
      'bg-[var(--ink)] text-[var(--paper)] border border-[var(--ink)] shadow-none hover:-translate-y-0.5 hover:shadow-[0_8px_16px_rgba(6,30,36,0.16)] active:translate-y-0',
    secondary:
      'bg-transparent text-[var(--ink)] border border-[var(--rule)] shadow-none hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:shadow-[0_6px_14px_rgba(6,30,36,0.08)] active:translate-y-0',
    outline:
      'bg-transparent text-[var(--ink)] border border-[var(--rule)] hover:text-[var(--accent)] hover:border-[var(--accent)] hover:-translate-y-0.5 active:translate-y-0',
    icon:
      'p-2.5 rounded-full bg-transparent border border-[var(--rule)] text-[var(--ink)] hover:text-[var(--accent)] hover:border-[var(--accent)] hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center',
    floating:
      'fixed z-40 bg-[var(--paper)] text-[var(--ink)] border border-[var(--rule)] shadow-[0_5px_22px_rgba(0,0,0,0.12)] hover:text-[var(--accent)] hover:-translate-y-1 active:translate-y-0 rounded-full p-3.5 transition-all',
    project:
      'bg-[var(--surface-soft)] text-[var(--ink)] hover:text-[var(--paper)] hover:bg-[var(--ink)] border border-[var(--rule)] hover:border-[var(--ink)] hover:-translate-y-0.5 active:translate-y-0 font-semibold',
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
