"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", className = "", children, ...props }, ref) => {
    const baseStyles = `
      relative overflow-hidden
      font-semibold rounded-2xl
      transition-all duration-200 ease-out
      active:scale-95 active:brightness-90
      disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100
      focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-950
    `;

    const variants = {
      primary: `
        bg-zinc-100 text-zinc-950
        hover:bg-white hover:shadow-lg hover:shadow-zinc-100/20
        focus:ring-zinc-100/50
      `,
      secondary: `
        bg-zinc-800/80 text-zinc-100 backdrop-blur
        border border-zinc-700/50
        hover:bg-zinc-700/80 hover:border-zinc-600/50
        focus:ring-zinc-700/50
      `,
      ghost: `
        bg-transparent text-zinc-400
        hover:bg-zinc-800/50 hover:text-zinc-200
        focus:ring-zinc-700/50
      `,
    };

    const sizes = {
      sm: "px-4 py-2 text-sm",
      md: "px-6 py-3 text-base",
      lg: "px-10 py-4 text-lg",
    };

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {children}
        </span>
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
