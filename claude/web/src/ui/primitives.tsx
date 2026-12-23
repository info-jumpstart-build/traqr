import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";

import { Icon, type IconName } from "./Icon";

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

// --- Button ----------------------------------------------------------------

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "subtle";
type ButtonSize = "sm" | "md" | "lg";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-accent text-accent-ink hover:bg-accent-hover shadow-sm",
  secondary:
    "bg-surface text-ink border border-line hover:bg-surface-hover hover:border-line-strong",
  ghost: "text-ink-muted hover:bg-surface-hover hover:text-ink",
  subtle: "bg-surface-sunken text-ink hover:bg-surface-hover",
  danger: "bg-danger text-white hover:brightness-110 shadow-sm",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "h-7 px-2.5 text-xs gap-1.5 rounded-md",
  md: "h-8 px-3 text-sm gap-2 rounded-md",
  lg: "h-10 px-4 text-sm gap-2 rounded-lg",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
}

export function Button({
  variant = "secondary",
  size = "md",
  icon,
  iconRight,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        "inline-flex items-center justify-center font-medium transition-colors",
        "disabled:pointer-events-none disabled:opacity-50",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
    >
      {icon && <Icon name={icon} size={size === "sm" ? 13 : 15} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "sm" ? 13 : 15} />}
    </button>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
}

export function IconButton({
  icon,
  label,
  size = "md",
  variant = "ghost",
  className,
  ...rest
}: IconButtonProps) {
  const box = size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      {...rest}
      className={cx(
        "inline-flex items-center justify-center rounded-md transition-colors",
        "disabled:pointer-events-none disabled:opacity-50",
        BUTTON_VARIANTS[variant],
        box,
        className,
      )}
    >
      <Icon name={icon} size={size === "sm" ? 14 : 16} />
    </button>
  );
}

// --- Badge -----------------------------------------------------------------

export function Badge({
  children,
  className,
  tone = "neutral",
}: {
  children: ReactNode;
  className?: string;
  tone?: "neutral" | "accent" | "success" | "warning" | "danger" | "info" | "purple";
}) {
  const tones: Record<string, string> = {
    neutral: "bg-surface-sunken text-ink-muted border-line",
    accent: "bg-accent/12 text-accent border-accent/25",
    success: "bg-success/12 text-success border-success/25",
    warning: "bg-warning/12 text-warning border-warning/25",
    danger: "bg-danger/12 text-danger border-danger/25",
    info: "bg-info/12 text-info border-info/25",
    purple: "bg-purple/12 text-purple border-purple/25",
  };
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-2xs font-medium whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

// --- Form fields -----------------------------------------------------------

const FIELD_BASE =
  "w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-ink " +
  "placeholder:text-ink-subtle transition-colors hover:border-line-strong " +
  "focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 " +
  "disabled:opacity-60";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cx("block", className)}>
      {label && (
        <span className="mb-1 block text-xs font-medium text-ink-muted">{label}</span>
      )}
      {children}
      {hint && <span className="mt-1 block text-2xs text-ink-subtle">{hint}</span>}
    </label>
  );
}

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function TextInput({ className, ...rest }, ref) {
    return <input ref={ref} {...rest} className={cx(FIELD_BASE, className)} />;
  },
);

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function TextArea({ className, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        {...rest}
        className={cx(FIELD_BASE, "resize-y leading-relaxed", className)}
      />
    );
  },
);

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        {...rest}
        className={cx(FIELD_BASE, "appearance-none pr-8 cursor-pointer", className)}
      >
        {children}
      </select>
      <Icon
        name="chevron-down"
        size={14}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-subtle"
      />
    </div>
  );
}

// --- Avatar ----------------------------------------------------------------

const AVATAR_TONES = [
  "bg-[#3d63eb] text-white",
  "bg-[#16915f] text-white",
  "bg-[#c8800c] text-white",
  "bg-[#814fd8] text-white",
  "bg-[#d63f3f] text-white",
  "bg-[#1b85c7] text-white",
  "bg-[#0f766e] text-white",
  "bg-[#be3f8f] text-white",
];

export function Avatar({
  initials,
  name,
  seed = 0,
  size = "md",
  className,
}: {
  initials: string;
  name?: string;
  seed?: number;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = {
    xs: "h-5 w-5 text-[9px]",
    sm: "h-6 w-6 text-[10px]",
    md: "h-7 w-7 text-[11px]",
    lg: "h-10 w-10 text-sm",
  };
  return (
    <span
      title={name}
      className={cx(
        "inline-flex select-none items-center justify-center rounded-full font-semibold tracking-tight ring-2 ring-surface",
        AVATAR_TONES[seed % AVATAR_TONES.length],
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}

// --- Modal -----------------------------------------------------------------

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cx(
          "relative z-10 w-full rounded-xl border border-line bg-surface-raised shadow-pop animate-scale-in",
          width,
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          <IconButton icon="close" label="Close" size="sm" onClick={onClose} />
        </div>
        <div className="px-4 py-4">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-line px-4 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

// --- Dropdown menu ---------------------------------------------------------

interface MenuContextValue {
  close: () => void;
}
const MenuContext = createContext<MenuContextValue>({ close: () => {} });

export function Menu({
  trigger,
  children,
  align = "left",
  width = "w-56",
}: {
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode;
  children: ReactNode;
  align?: "left" | "right";
  width?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <MenuContext.Provider value={{ close }}>
          <div
            className={cx(
              "absolute z-40 mt-1 max-h-80 overflow-y-auto scroll-thin rounded-lg border border-line",
              "bg-surface-raised p-1 shadow-pop animate-scale-in",
              align === "right" ? "right-0" : "left-0",
              width,
            )}
          >
            {children}
          </div>
        </MenuContext.Provider>
      )}
    </div>
  );
}

export function MenuItem({
  children,
  onClick,
  icon,
  selected,
  danger,
}: {
  children: ReactNode;
  onClick?: () => void;
  icon?: IconName;
  selected?: boolean;
  danger?: boolean;
}) {
  const { close } = useContext(MenuContext);
  return (
    <button
      type="button"
      onClick={() => {
        onClick?.();
        close();
      }}
      className={cx(
        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
        danger ? "text-danger hover:bg-danger/10" : "text-ink hover:bg-surface-hover",
      )}
    >
      {icon && <Icon name={icon} size={14} className="text-ink-subtle" />}
      <span className="flex-1 truncate">{children}</span>
      {selected && <Icon name="check" size={14} className="text-accent" />}
    </button>
  );
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return (
    <div className="px-2 py-1 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">
      {children}
    </div>
  );
}

export function MenuSeparator() {
  return <div className="my-1 h-px bg-line" />;
}

// --- Tooltip ---------------------------------------------------------------

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="group/tt relative inline-flex">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-1 text-2xs font-medium text-canvas opacity-0 transition-opacity group-hover/tt:opacity-100"
      >
        {label}
      </span>
    </span>
  );
}

// --- Inline editable text --------------------------------------------------

export function InlineEdit({
  value,
  onSave,
  multiline,
  placeholder = "Add a description…",
  className,
  inputClassName,
}: {
  value: string;
  onSave: (next: string) => void;
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => setDraft(value), [value]);
  useLayoutEffect(() => {
    if (!editing) return;
    const el = multiline ? areaRef.current : inputRef.current;
    el?.focus();
    el?.select();
  }, [editing, multiline]);

  function commit() {
    setEditing(false);
    const next = draft.trim();
    if (next !== value) onSave(next);
  }

  // Shared between the two branches below.
  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      setDraft(value);
      setEditing(false);
    }
    if (e.key === "Enter" && (!multiline || e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      commit();
    }
  }

  if (!editing) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => setEditing(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") setEditing(true);
        }}
        className={cx(
          "-mx-1.5 cursor-text rounded px-1.5 py-1 transition-colors hover:bg-surface-hover",
          !value && "text-ink-subtle italic",
          className,
        )}
      >
        {value || placeholder}
      </div>
    );
  }

  if (multiline) {
    return (
      <TextArea
        ref={areaRef}
        value={draft}
        rows={6}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={onKeyDown}
        className={inputClassName}
      />
    );
  }

  return (
    <TextInput
      ref={inputRef}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={onKeyDown}
      className={inputClassName}
    />
  );
}

// --- Progress --------------------------------------------------------------

export function ProgressBar({
  pct,
  className,
  tone = "accent",
}: {
  pct: number;
  className?: string;
  tone?: "accent" | "success";
}) {
  return (
    <div className={cx("h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken", className)}>
      <div
        className={cx(
          "h-full rounded-full transition-[width] duration-500",
          tone === "success" ? "bg-success" : "bg-accent",
        )}
        style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
      />
    </div>
  );
}

// --- Empty state -----------------------------------------------------------

export function EmptyState({
  icon = "sparkle",
  title,
  description,
  action,
}: {
  icon?: IconName;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line px-6 py-12 text-center">
      <div className="rounded-full bg-surface-sunken p-2.5 text-ink-subtle">
        <Icon name={icon} size={20} />
      </div>
      <p className="text-sm font-medium text-ink">{title}</p>
      {description && <p className="max-w-sm text-xs text-ink-muted text-balance">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

// --- Segmented control -----------------------------------------------------

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; icon?: IconName }[];
}) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-lg border border-line bg-surface-sunken p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx(
            "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
            value === o.value
              ? "bg-surface text-ink shadow-sm"
              : "text-ink-muted hover:text-ink",
          )}
        >
          {o.icon && <Icon name={o.icon} size={13} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

// --- Keyboard hint ---------------------------------------------------------

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-line bg-surface-sunken px-1 py-0.5 font-mono text-[10px] font-medium text-ink-muted">
      {children}
    </kbd>
  );
}

// --- Checkbox --------------------------------------------------------------

export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: ReactNode;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-ink transition-colors hover:bg-surface-hover"
    >
      <span
        className={cx(
          "flex h-4 w-4 items-center justify-center rounded border transition-colors",
          checked ? "border-accent bg-accent text-accent-ink" : "border-line-strong bg-surface",
        )}
      >
        {checked && <Icon name="check" size={11} strokeWidth={3} />}
      </span>
      <input
        id={id}
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="flex-1 truncate">{label}</span>
    </label>
  );
}
