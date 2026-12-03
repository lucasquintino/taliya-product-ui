import React, { useEffect, useEffectEvent, useState } from "react";
import { ProductPortal, useProductAppearance } from "../theme.js";
import { cn, Icon, type ComponentTone, type IconName } from "../foundation.js";
import { Button, IconButton } from "./button.js";
import { useOverlayMotion } from "../hooks/overlay-motion.js";

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: ComponentTone;
  icon?: IconName;
  showDot?: boolean;
}

export function Chip({ tone = "neutral", icon, showDot = true, className, children, ...props }: ChipProps) {
  return (
    <span className={cn("tl-chip", `tl-chip--${tone}`, className)} {...props}>
      {icon ? <Icon name={icon} size="var(--taliya-control-chip-icon-size)" /> : showDot ? <span className="tl-chip__dot" /> : null}
      <span>{children}</span>
    </span>
  );
}

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: ComponentTone;
  variant?: "count" | "dot" | "pill";
  label?: string;
}

export function Badge({ tone = "neutral", variant = "pill", label, className, children, ...props }: BadgeProps) {
  return (
    <span
      aria-label={label}
      className={cn("tl-badge", `tl-badge--${tone}`, `tl-badge--${variant}`, className)}
      role={label ? "status" : undefined}
      {...props}
    >
      {variant === "dot" ? <span className="tl-badge__dot" /> : children}
    </span>
  );
}

export type StatusDotStatus =
  | "online"
  | "paused"
  | "pending"
  | "error"
  | "neutral"
  | "success"
  | "info"
  | "warning"
  | "danger"
  | "blocked"
  | "update"
  | "quota";

export interface StatusDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: StatusDotStatus;
  label?: string;
}

export function StatusDot({ status = "neutral", label, className, ...props }: StatusDotProps) {
  return (
    <span className={cn("tl-status-dot", `tl-status-dot--${status}`, className)} {...props}>
      <span className="tl-status-dot__mark" />
      {label ? <span>{label}</span> : null}
    </span>
  );
}

export interface InlineAlertProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: ComponentTone;
  title?: string;
  icon?: IconName;
  action?: React.ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
}

export function InlineAlert({
  tone = "info",
  title,
  icon,
  action,
  onDismiss,
  dismissLabel = "Fechar alerta",
  className,
  children,
  role,
  ...props
}: InlineAlertProps) {
  const alertRole = role ?? (tone === "danger" ? "alert" : "status");

  return (
    <div className={cn("tl-alert", `tl-alert--${tone}`, className)} role={alertRole} {...props}>
      <Icon className="tl-alert__icon" name={icon ?? alertIconForTone(tone)} />
      <div className="tl-alert__body">
        {title ? <strong>{title}</strong> : null}
        {children ? <div className="tl-alert__content">{children}</div> : null}
      </div>
      {action ? <div className="tl-alert__action">{action}</div> : null}
      {onDismiss ? <IconButton className="tl-alert__close" icon="x" label={dismissLabel} onClick={onDismiss} size="sm" variant="ghost" /> : null}
    </div>
  );
}

export interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional presentation timer; requires onClose. Omit for persistent/unknown outcomes. */
  autoDismissMs?: number;
  placement?: "inline" | "floating";
  tone?: ComponentTone;
  title?: string;
  icon?: IconName;
  action?: React.ReactNode;
  onClose?: () => void;
  closeLabel?: string;
}

export function Toast({
  autoDismissMs,
  placement = "inline",
  tone = "neutral",
  title,
  icon,
  action,
  onClose,
  closeLabel = "Fechar notificação",
  className,
  children,
  role,
  onAnimationEnd,
  ...props
}: ToastProps) {
  const corbel = useProductAppearance()?.theme === "corbel";
  const [closing, setClosing] = useState(false);
  const motion = useOverlayMotion("toast");
  const toastRole = role ?? (tone === "danger" ? "alert" : "status");
  const close = () => { if (corbel) setClosing(true); else onClose?.(); };
  const canClose = Boolean(onClose);
  const timedClose = useEffectEvent(() => { if (corbel) setClosing(true); else onClose?.(); });
  // quality: external-sync — an explicitly configured transient feedback timer is cancelled on replacement/unmount.
  useEffect(() => {
    if (!canClose || closing || !autoDismissMs || !Number.isFinite(autoDismissMs) || autoDismissMs <= 0) return;
    const timer = window.setTimeout(() => timedClose(), autoDismissMs);
    return () => window.clearTimeout(timer);
  }, [autoDismissMs, canClose, closing]);

  const content = (
    <div ref={motion} className={cn("tl-toast", `tl-toast--${tone}`, placement === "floating" && "tl-toast--floating", className)} role={toastRole} {...props} data-state={closing ? "closed" : "open"} onAnimationEnd={event => { if (closing && event.target === event.currentTarget) onClose?.(); onAnimationEnd?.(event); }}>
      <span className="tl-toast__icon">
        <Icon name={icon ?? alertIconForTone(tone)} />
      </span>
      <div className="tl-toast__body">
        {title ? <strong>{title}</strong> : null}
        {children ? <div className="tl-toast__content">{children}</div> : null}
      </div>
      {action ? <div className="tl-toast__action">{action}</div> : null}
      {onClose ? <IconButton className="tl-toast__close" icon="x" label={closeLabel} onClick={close} size="sm" variant="ghost" /> : null}
    </div>
  );
  return placement === "floating" ? <ProductPortal>{content}</ProductPortal> : content;
}

/** Use stable receipt IDs as child keys; dismiss callbacks remove only their own item. */
export function ToastStack({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <ProductPortal><div className={cn("tl-toast-stack", className)} role="group" aria-label="Notificações temporárias" {...props}>{children}</div></ProductPortal>;
}

export interface SelectionBarProps extends React.HTMLAttributes<HTMLDivElement> {
  selectedCount: number;
  countLabel?: string;
  onClear?: () => void;
  clearLabel?: string;
}

/** Corbel bulk toolbar. The caller supplies eligible count/actions and owns selection/focus. */
export function SelectionBar({ selectedCount, countLabel = `${selectedCount} selecionado(s)`, onClear, clearLabel = "Limpar seleção", children, className, ...props }: SelectionBarProps) {
  const motion = useOverlayMotion("selection");
  const visible = Number.isFinite(selectedCount) && selectedCount > 0;
  return <ProductPortal><div className={cn("tl-selection-bar", className)} role="region" aria-label="Ações da seleção" {...props} ref={motion} data-state={visible ? "open" : "closed"} aria-hidden={!visible || undefined} inert={!visible}><strong role="status">{Number.isFinite(selectedCount) ? countLabel : ""}</strong>{children}{onClear ? <Button variant="ghost" size="sm" leadingIcon="x" onClick={onClear}>{clearLabel}</Button> : null}</div></ProductPortal>;
}

function alertIconForTone(tone: ComponentTone): IconName {
  if (tone === "success") return "checkCircle";
  if (tone === "warning" || tone === "danger" || tone === "blocked") return "alert";
  if (tone === "paused") return "pause";
  if (tone === "info" || tone === "update" || tone === "quota") return "info";
  return "circle";
}
