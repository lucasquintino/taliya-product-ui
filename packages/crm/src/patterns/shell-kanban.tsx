/** Kanban board and card composition patterns. */
import React, { useRef } from "react";
import { Avatar, Badge, Card, Chip, DropdownMenu, Icon, IconButton, PrimitiveButton, ProgressBar, cn, usePointerSort } from "@taliya/ui";
import type { ComponentTone, IconName, PointerSortMove } from "@taliya/ui";
import type { CrmSurfaceProps } from "./shell-foundation.js";
import { stateKey, toneForState } from "./shell-utilities.js";

export interface KanbanCardData {
  id: string;
  title: React.ReactNode;
  meta?: React.ReactNode;
  state?: string;
  owner?: React.ReactNode;
  impact?: React.ReactNode;
  nextAction?: React.ReactNode;
  tags?: Array<React.ReactNode | KanbanCardTag>;
}

export interface KanbanCardTag {
  label: React.ReactNode;
  tone?: ComponentTone;
  icon?: IconName;
}

const kanbanTagByLabel: Record<string, { tone: ComponentTone; icon?: IconName }> = {
  Agenda: { tone: "neutral", icon: "calendar" },
  Dados: { tone: "neutral", icon: "database" },
  Decisao: { tone: "warning" },
  Decisão: { tone: "warning" },
  Financeiro: { tone: "neutral", icon: "banknote" },
  Inbox: { tone: "neutral", icon: "message" },
  Sistema: { tone: "neutral", icon: "settings" },
  Tarefa: { tone: "info" }
};

const KanbanRoot = React.createContext<React.RefObject<HTMLDivElement | null> | null>(null);

function kanbanTagMeta(tag: React.ReactNode | KanbanCardTag): KanbanCardTag {
  if (tag && typeof tag === "object" && "label" in tag) {
    return tag;
  }
  const key = typeof tag === "string" ? tag : "";
  return { label: tag, ...(kanbanTagByLabel[key] ?? { tone: "neutral" as ComponentTone }) };
}

export interface KanbanBoardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Receives an intent only; supplied children remain the confirmed population/order. */
  onCardMove?: (move: PointerSortMove) => void;
  density?: "standard" | "comfortable" | "compact";
  laneWidth?: "default" | "commercial" | "finance";
  laneSurface?: "shared" | "separate";
  rail?: React.ReactNode;
  railDensity?: "standard" | "compact";
}

export function KanbanBoard({ className, children, onCardMove, density = "standard", laneSurface = "shared", laneWidth = "default", rail, railDensity = "standard", ...props }: KanbanBoardProps) {
  const root = useRef<HTMLDivElement>(null);
  usePointerSort(root, onCardMove);
  const hasRail = Boolean(rail);

  return (<KanbanRoot.Provider value={root}>
    <div
      ref={root}
      className={cn(
        "tcrm-kanban-board",
        !hasRail && "tcrm-kanban-board--without-rail",
        hasRail && railDensity === "compact" && "tcrm-kanban-board--compact-rail",
        density === "comfortable" && "tcrm-kanban-board--comfortable",
        density === "compact" && "tcrm-kanban-board--compact",
        laneWidth === "commercial" && "tcrm-kanban-board--commercial-lanes",
        laneWidth === "finance" && "tcrm-kanban-board--finance-lanes",
        laneSurface === "separate" && "tcrm-kanban-board--separate-lanes",
        className
      )}
      data-component="KanbanBoard"
      data-sort-enabled={Boolean(onCardMove) || undefined}
      data-density={density}
      data-lane-surface={laneSurface}
      data-lane-width={laneWidth}
      data-rail-density={hasRail ? railDensity : undefined}
      aria-label="Quadro Kanban"
      role="region"
      {...props}
    >
      {hasRail ? <aside className="tcrm-kanban-board__rail">{rail}</aside> : null}
      <div className="tcrm-kanban-board__lanes" data-sort-scroll>{children}</div>
    </div>
  </KanbanRoot.Provider>);
}

export interface KanbanColumnProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  columnId?: string;
  title: React.ReactNode;
  count?: number;
  meta?: React.ReactNode;
  footer?: React.ReactNode;
  onMenu?: () => void;
  state?: "default" | "waiting" | "blocked" | "resolved";
  emptyLabel?: React.ReactNode;
  loading?: boolean;
  blocked?: boolean;
}

export function KanbanColumn({
  columnId,
  title,
  count,
  meta,
  footer,
  onMenu,
  children,
  state = "default",
  className,
  emptyLabel,
  loading = false,
  blocked = false,
  ...props
}: KanbanColumnProps) {
  const hasChildren = React.Children.count(children) > 0;
  return (
    <section
      aria-busy={loading || undefined}
      aria-disabled={blocked || undefined}
      className={cn(
        "tcrm-kanban-column",
        state !== "default" && `tcrm-kanban-column--${state}`,
        loading && "tcrm-kanban-column--loading",
        blocked && "tcrm-kanban-column--blocked-state",
        !hasChildren && "tcrm-kanban-column--empty",
        className
      )}
      role="group"
      {...props}
    >
      <header className="tcrm-kanban-column__header">
        <div className="tcrm-kanban-column__header-main">
          <h3>{title}</h3>
          {typeof count === "number" ? <Badge className="tcrm-kanban-column__count">{count}</Badge> : null}
          {onMenu ? <IconButton className="tcrm-kanban-column__menu" icon="moreVertical" label={`Abrir opcoes de ${String(title)}`} onClick={onMenu} size="sm" variant="ghost" /> : null}
        </div>
        {meta ? <div className="tcrm-kanban-column__meta">{meta}</div> : null}
      </header>
      <div className="tcrm-kanban-column__stack" data-sort-list={columnId} data-sort-disabled={blocked || loading || undefined}>
        {hasChildren ? children : <div className="tcrm-kanban-column__empty">{emptyLabel ?? "Sem pendencias"}</div>}
      </div>
      {footer ? <footer className="tcrm-kanban-column__footer">{footer}</footer> : null}
    </section>
  );
}

export function KanbanCard({
  cardId,
  moveTargets = [],
  onMove,
  checklist,
  comments,
  title,
  meta,
  state,
  stateLabel,
  selected = false,
  disabled = false,
  owner,
  impact,
  nextAction,
  tags = [],
  layout = "default",
  footer,
  onSelect,
  onMenu,
  menuIcon = "moreVertical",
  className,
  children,
  ...props
}: CrmSurfaceProps & {
  cardId?: string;
  moveTargets?: Array<{ id: string; label: string; disabled?: boolean }>;
  onMove?: (columnId: string) => void;
  checklist?: { completed: number; total: number };
  comments?: number;
  disabled?: boolean;
  owner?: React.ReactNode;
  impact?: React.ReactNode;
  nextAction?: React.ReactNode;
  tags?: Array<React.ReactNode | KanbanCardTag>;
  stateLabel?: React.ReactNode;
  layout?: "default" | "finance" | "compact" | "workspace";
  footer?: React.ReactNode;
  menuIcon?: IconName;
  onSelect?: () => void;
  onMenu?: () => void;
}) {
  const board = React.useContext(KanbanRoot);
  const requestMove = (columnId: string) => {
    if (disabled) return;
    onMove?.(columnId);
    requestAnimationFrame(() => {
      if (!cardId) return;
      const card = [...(board?.current?.querySelectorAll<HTMLElement>("[data-sort-item]") ?? [])].find(item => item.dataset.sortItem === cardId);
      (card?.matches("button") ? card : card?.querySelector<HTMLElement>("button:not(:disabled)"))?.focus({ preventScroll: true });
    });
  };
  const menuAction = onMove && moveTargets.length ? <DropdownMenu label={`Mover ${String(title ?? "card")}`} actions={moveTargets.map(target => ({ label: `Mover para ${target.label}`, disabled: disabled || target.disabled, onSelect: () => requestMove(target.id) }))} /> : onMenu ? (
    <IconButton
      icon={menuIcon}
      disabled={disabled}
      label={`Abrir opcoes de ${String(title ?? "card")}`}
      onClick={(event) => {
        event.stopPropagation();
        onMenu();
      }}
      size="sm"
      variant="ghost"
    />
  ) : null;
  const stateClass = state ? `tcrm-kanban-card--state-${stateKey(state)}` : undefined;
  const rootClass = cn(
    "tcrm-kanban-card",
    layout !== "default" && `tcrm-kanban-card--${layout}`,
    stateClass,
    selected && "tcrm-kanban-card--selected",
    disabled && "tl-card--disabled",
    className
  );
  const content =
    layout === "workspace" ? (
      <>
        <header className="tcrm-kanban-card__header"><div className="tcrm-kanban-card__tags">{tags.map((tag, index) => { const item = kanbanTagMeta(tag); return <Chip key={index} showDot tone={item.tone ?? "neutral"}>{item.label}</Chip>; })}</div>{!onSelect ? menuAction : null}</header>
        <strong className="tcrm-kanban-card__title">{title}</strong>
        {checklist ? <div className="tcrm-kanban-card__checklist"><span><Icon name="check" size="sm" />{checklist.completed}/{checklist.total}</span><ProgressBar label="Avanço do checklist" value={checklist.total > 0 ? checklist.completed / checklist.total * 100 : 0} tone={checklist.total > 0 && checklist.completed === checklist.total ? "success" : "default"} /></div> : null}
        <footer className="tcrm-kanban-card__workspace-footer">{typeof owner === "string" ? <Avatar name={owner} size="xs" /> : owner}{meta ? <span><Icon name="clock" size="sm" />{meta}</span> : null}{typeof comments === "number" ? <span className="tcrm-kanban-card__comments"><Icon name="message" size="sm" />{comments}</span> : null}</footer>
      </>
    ) : layout === "finance" ? (
      <>
        <header className="tcrm-kanban-card__header">
          <strong>{title ?? "Caso operacional"}</strong>
          {!onSelect ? menuAction : null}
        </header>
        {impact ? <strong className="tcrm-kanban-card__impact">{impact}</strong> : null}
        {meta ? (
          <span className="tcrm-kanban-card__meta-line">
            <small>{meta}</small>
            <Icon name="chevronRight" size="sm" />
          </span>
        ) : null}
        {owner ? <small className="tcrm-kanban-card__owner">{owner}</small> : null}
        {state ? <Chip className="tcrm-kanban-card__status" showDot={false} tone={toneForState(state)}>{stateLabel ?? state}</Chip> : null}
        {children}
      </>
    ) : layout === "compact" ? (
      <>
        <header className="tcrm-kanban-card__header">
          <strong>{title ?? "Caso operacional"}</strong>
          {!onSelect ? menuAction : null}
        </header>
        {meta ? <small className="tcrm-kanban-card__compact-meta">{meta}</small> : null}
        {footer ? <footer className="tcrm-kanban-card__compact-footer">{footer}</footer> : null}
      </>
    ) : (
      <>
        <header className="tcrm-kanban-card__header">
          <strong>{title ?? "Caso operacional"}</strong>
          {!onSelect ? menuAction : null}
        </header>
        {tags.length ? (
          <div className="tcrm-kanban-card__tags">
            {tags.map((tag, index) => {
              const item = kanbanTagMeta(tag);
              return <Chip className={`tcrm-kanban-card__tag tcrm-kanban-card__tag--${stateKey(item.label)}`} icon={item.icon} key={`tag-${stateKey(item.label)}-${index}`} showDot={false} tone={item.tone}>{item.label}</Chip>;
            })}
          </div>
        ) : null}
        {meta && !tags.length ? <small>{meta}</small> : null}
        {owner || impact || nextAction ? (
          <dl className="tcrm-kanban-card__facts">
            {owner ? <div><dt>Dono:</dt><dd>{owner}</dd></div> : null}
            {impact ? <div><dt>Impacto:</dt><dd>{impact}</dd></div> : null}
            {nextAction ? <div><dt>Próxima ação:</dt><dd>{nextAction}</dd></div> : null}
          </dl>
        ) : null}
        {state ? <Chip className="tcrm-kanban-card__status" showDot={false} tone={toneForState(state)}>{stateLabel ?? state}</Chip> : null}
        {children}
      </>
    );

  if (onSelect) {
    if (menuAction) {
      return (
        <div
          {...props}
          data-sort-item={cardId}
          data-sort-disabled={disabled || undefined}
          aria-disabled={disabled || undefined}
          className={cn("tl-card", rootClass, "tcrm-kanban-card--with-menu")}
        >
          <PrimitiveButton
            aria-pressed={selected}
            className="tcrm-kanban-card__select-button"
            disabled={disabled}
            onClick={() => onSelect()}
            type="button"
          >
            {content}
          </PrimitiveButton>
          <span className="tcrm-kanban-card__menu" data-sort-ignore>{menuAction}</span>
        </div>
      );
    }

    return (
      <PrimitiveButton
        {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        data-sort-item={cardId}
        data-sort-disabled={disabled || undefined}
        aria-pressed={selected}
        className={cn("tl-card", rootClass)}
        disabled={disabled}
        onClick={() => onSelect()}
        type="button"
      >
        {content}
      </PrimitiveButton>
    );
  }

  return (
    <Card className={rootClass} disabled={disabled} selected={selected} {...props} data-sort-item={cardId} data-sort-disabled={disabled || undefined}>
      {content}
    </Card>
  );
}
