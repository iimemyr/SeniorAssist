import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "danger" | "onDark";
export type ButtonSize = "md" | "lg" | "field" | "header";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white hover:bg-primary-strong",
  secondary: "border-2 border-primary bg-surface text-primary hover:bg-primary-tint",
  quiet: "text-primary underline underline-offset-4 hover:bg-primary-tint",
  danger: "border-2 border-status-declined bg-surface text-status-declined hover:bg-status-declined-bg",
  onDark: "bg-surface text-primary-strong hover:bg-accent-tint",
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-12 px-5 text-lg",
  lg: "min-h-14 px-7 text-xl",
  field: "min-h-14 px-5 text-lg", // sits beside a text box, same height
  header: "min-h-12 px-3 text-lg sm:px-5", // narrower on phones so the top bar stays one row
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
}

type Shared = { variant?: ButtonVariant; size?: ButtonSize; icon?: ReactNode };

/** A button at least 48px tall (56px for size "lg"), with an optional icon before the words. */
export function Button({ variant, size, icon, className = "", type = "button", children, ...props }: Shared & ComponentProps<"button">) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...props}>
      {icon}
      {children}
    </button>
  );
}

/** A link that looks like a button. */
export function LinkButton({ variant, size, icon, className = "", children, ...props }: Shared & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClass(variant, size, className)} {...props}>
      {icon}
      {children}
    </Link>
  );
}
