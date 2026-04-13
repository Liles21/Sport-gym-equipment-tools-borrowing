'use client';

import React from 'react';
import {AlertCircle, AlertTriangle, CheckCircle2, Info, X} from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) => {
  const baseClass =
    'inline-flex items-center justify-center font-semibold tracking-wide transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl';

  const sizeClass = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  }[size];

  const variantClass = {
    primary: 'bg-gradient-to-r from-teal-700 to-emerald-700 text-white hover:shadow-lg hover:from-teal-800 hover:to-emerald-800 active:scale-[0.98]',
    secondary: 'bg-stone-100 text-stone-700 border border-stone-300 hover:bg-stone-200 active:scale-[0.98]',
    danger: 'bg-gradient-to-r from-red-700 to-rose-700 text-white hover:shadow-lg hover:from-red-800 hover:to-rose-800 active:scale-[0.98]',
    outline: 'border-2 border-teal-700 text-teal-700 hover:bg-teal-50 active:scale-[0.98]',
    ghost: 'text-teal-700 hover:bg-teal-50 active:scale-[0.98]',
  }[variant];

  return <button className={`${baseClass} ${sizeClass} ${variantClass} ${className}`} {...props} />;
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({label, error, icon, className = '', ...props}) => {
  return (
    <div className="mb-4">
      {label && <label className="block text-stone-700 font-semibold mb-2 text-sm">{label}</label>}
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">{icon}</div>}
        <input
          className={`w-full px-4 py-2.5 border-2 rounded-xl bg-white/80 focus:outline-none focus:ring-0 focus:border-teal-600 transition-colors ${
            error ? 'border-red-300 focus:border-red-500' : 'border-stone-200 hover:border-stone-300'
          } ${icon ? 'pl-10' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({children, className = '', hover = false}) => {
  return (
    <div
      className={`surface-panel rounded-2xl p-6 ${
        hover ? 'transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:border-teal-800/20 cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options?: {value: string; label: string}[];
}

export const Select: React.FC<SelectProps> = ({label, error, options = [], className = '', ...props}) => {
  return (
    <div className="mb-4">
      {label && <label className="block text-stone-700 font-semibold mb-2 text-sm">{label}</label>}
      <select
        className={`w-full px-4 py-2.5 border-2 rounded-xl bg-white/80 focus:outline-none focus:ring-0 focus:border-teal-600 transition-colors ${
          error ? 'border-red-300 focus:border-red-500' : 'border-stone-200 hover:border-stone-300'
        } ${className}`}
        {...props}
      >
        <option value="">Select an option</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex justify-center items-center py-12">
      <div className="relative">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-stone-200 border-t-teal-700"></div>
        <p className="text-center mt-4 text-stone-600 font-medium">Loading...</p>
      </div>
    </div>
  );
};

interface AlertProps {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  onClose?: () => void;
}

export const Alert: React.FC<AlertProps> = ({type, message, onClose}) => {
  const styles = {
    success: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-800',
      icon: <CheckCircle2 size={16} strokeWidth={2.5} />,
      iconBg: 'bg-emerald-100 text-emerald-700',
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      icon: <AlertCircle size={16} strokeWidth={2.5} />,
      iconBg: 'bg-red-100 text-red-600',
    },
    info: {
      bg: 'bg-teal-50',
      border: 'border-teal-200',
      text: 'text-teal-800',
      icon: <Info size={16} strokeWidth={2.5} />,
      iconBg: 'bg-teal-100 text-teal-700',
    },
    warning: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-800',
      icon: <AlertTriangle size={16} strokeWidth={2.5} />,
      iconBg: 'bg-amber-100 text-amber-700',
    },
  }[type];

  return (
    <div className={`${styles.bg} border ${styles.border} ${styles.text} px-4 py-4 rounded-lg mb-4 flex items-start gap-3`}>
      <div className={`${styles.iconBg} rounded-full w-6 h-6 flex items-center justify-center shrink-0 text-sm font-bold`}>
        {styles.icon}
      </div>
      <div className="flex-1">
        <p className="font-medium">{message}</p>
      </div>
      {onClose && (
        <button onClick={onClose} className="text-stone-400 hover:text-stone-600 shrink-0">
          <X size={16} />
        </button>
      )}
    </div>
  );
};
