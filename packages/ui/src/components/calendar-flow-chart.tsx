import React from "react";
import { cn, Icon, type IconName } from "../foundation.js";
import { IconButton } from "../primitives/button.js";
import { EmptyState, LoadingState } from "./state-list.js";
import { chartExtent } from "./chart-geometry.js";
import { ChartPlot } from "./chart-plot.js";
import { useProductAppearance } from "../theme.js";
export interface CalendarCellEvent {
  id?: string;
  tone?: "info" | "success" | "warning" | "danger" | "neutral";
  label?: string;
}

export interface CalendarGridProps
  extends React.HTMLAttributes<HTMLDivElement> {
  columns?: 5 | 7;
}

export function CalendarGrid({
  columns = 7,
  className,
  ...props
}: CalendarGridProps) {
  return (
    <div
      className={cn(
        "tl-calendar-grid",
        `tl-calendar-grid--${columns}`,
        className
      )}
      {...props}
    />
  );
}

export interface CalendarCellProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  day: React.ReactNode;
  eyebrow?: React.ReactNode;
  selected?: boolean;
  today?: boolean;
  conflict?: boolean;
  muted?: boolean;
  events?: CalendarCellEvent[];
}

export function CalendarCell({
  day,
  eyebrow,
  selected = false,
  today = false,
  conflict = false,
  muted = false,
  events = [],
  disabled,
  className,
  ...props
}: CalendarCellProps) {
  return (
    <button
      aria-current={today ? "date" : undefined}
      aria-pressed={selected}
      className={cn(
        "tl-calendar-cell",
        selected && "tl-calendar-cell--selected",
        today && "tl-calendar-cell--today",
        conflict && "tl-calendar-cell--conflict",
        muted && "tl-calendar-cell--muted",
        className
      )}
      disabled={disabled}
      type="button"
      {...props}
    >
      {eyebrow ? (
        <span className="tl-calendar-cell__eyebrow">{eyebrow}</span>
      ) : null}
      <strong>{day}</strong>
      {events.length > 0 ? (
        <span
          className="tl-calendar-cell__events"
          aria-label={`${events.length} eventos`}
        >
          {events.slice(0, 4).map((event, index) => (
            <span
              className={cn(
                "tl-calendar-cell__event-dot",
                `tl-calendar-cell__event-dot--${event.tone ?? "info"}`
              )}
              key={event.id ?? `${event.label ?? "event"}-${index}`}
              title={event.label}
            />
          ))}
        </span>
      ) : null}
    </button>
  );
}

export type CalendarEventBlockStatus =
  | "scheduled"
  | "full"
  | "available"
  | "conflict"
  | "cancelled";

export interface CalendarEventBlockProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  status?: CalendarEventBlockStatus;
  time?: React.ReactNode;
  title: React.ReactNode;
  meta?: React.ReactNode;
  capacity?: React.ReactNode;
  compact?: boolean;
  action?: React.ReactNode;
}

export function CalendarEventBlock({
  status = "scheduled",
  time,
  title,
  meta,
  capacity,
  compact = false,
  action,
  className,
  ...props
}: CalendarEventBlockProps) {
  return (
    <div
      className={cn(
        "tl-calendar-event",
        `tl-calendar-event--${status}`,
        compact && "tl-calendar-event--compact",
        className
      )}
      {...props}
    >
      <div className="tl-calendar-event__header">
        {time ? <span>{time}</span> : null}
        {action ? (
          <span className="tl-calendar-event__action">{action}</span>
        ) : null}
      </div>
      <strong>{title}</strong>
      {meta ? <small>{meta}</small> : null}
      {capacity ? (
        <span className="tl-calendar-event__capacity">{capacity}</span>
      ) : null}
    </div>
  );
}

export type FlowNodeVariant =
  | "trigger"
  | "condition"
  | "action"
  | "approval"
  | "fallback"
  | "blocked";

export interface FlowNodeProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  layout?: "default" | "corbel";
  eyebrow?: React.ReactNode;
  actions?: React.ReactNode;
  /** Corbel inline label editor; rendered outside the node selection button. */
  labelEditor?: React.ReactNode;
  variant?: FlowNodeVariant;
  title: React.ReactNode;
  description?: React.ReactNode;
  status?: React.ReactNode;
  icon?: IconName;
  selected?: boolean;
  blocked?: boolean;
  onMenu?: () => void;
  menuLabel?: string;
}

export function FlowNode({
  layout = "default",
  eyebrow,
  actions,
  labelEditor,
  variant = "action",
  title,
  description,
  status,
  icon,
  selected = false,
  blocked = false,
  onMenu,
  menuLabel = "Abrir opcoes do no",
  className,
  onClick,
  onKeyDown,
  ...props
}: FlowNodeProps) {
  const iconByVariant: Record<FlowNodeVariant, IconName> = {
    action: "send",
    approval: "users",
    blocked: "lock",
    condition: "filter",
    fallback: "shield",
    trigger: "sparkles",
  };
  const actionable = Boolean(onClick);
  const interactive = actionable && !blocked;
  const keyboardInteractive = interactive && !onMenu;
  if (layout === "corbel")
    return (
      <div
        className={cn(
          "tl-flow-node",
          "tl-flow-node--corbel",
          selected && "tl-flow-node--selected",
          blocked && "tl-flow-node--blocked",
          className
        )}
        data-editing={Boolean(labelEditor && !blocked) || undefined}
        role="group"
        aria-label={typeof title === "string" ? title : undefined}
        {...props}
      >
        <span className="tl-flow-node__icon">
          <Icon name={icon ?? iconByVariant[variant]} size="sm" />
        </span>
        {labelEditor && !blocked ? (
          <div className="tl-flow-node__select">
            <small>{eyebrow}</small>
            {labelEditor}
            {description ? <span>{description}</span> : null}
          </div>
        ) : (
          <button
            className="tl-flow-node__select"
            type="button"
            aria-pressed={selected}
            disabled={!interactive}
            onClick={(event) =>
              onClick?.(event as unknown as React.MouseEvent<HTMLDivElement>)
            }
          >
            <small>{eyebrow}</small>
            <strong>{title}</strong>
            {description ? <span>{description}</span> : null}
          </button>
        )}
        {status ? <span className="tl-flow-node__status">{status}</span> : null}
        {!labelEditor || blocked ? actions : null}
        <span className="tl-flow-node__actions">
          {onMenu && !labelEditor ? (
            <IconButton
              icon="more"
              label={menuLabel}
              onClick={onMenu}
              size="sm"
              variant="ghost"
              disabled={blocked}
            />
          ) : null}
        </span>
      </div>
    );

  return (
    <div
      aria-label={actionable && typeof title === "string" ? title : undefined}
      aria-disabled={blocked || undefined}
      className={cn(
        "tl-flow-node",
        `tl-flow-node--${variant}`,
        selected && "tl-flow-node--selected",
        blocked && "tl-flow-node--blocked",
        interactive && "tl-flow-node--interactive",
        className
      )}
      onClick={interactive ? onClick : undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          !event.defaultPrevented &&
          keyboardInteractive &&
          (event.key === "Enter" || event.key === " ")
        ) {
          event.preventDefault();
          onClick?.(event as unknown as React.MouseEvent<HTMLDivElement>);
        }
      }}
      role={keyboardInteractive ? "button" : "group"}
      tabIndex={keyboardInteractive ? 0 : undefined}
      {...props}
    >
      <span className="tl-flow-node__port tl-flow-node__port--in" />
      <span className="tl-flow-node__port tl-flow-node__port--out" />
      <div className="tl-flow-node__top">
        <span className="tl-flow-node__icon">
          <Icon name={icon ?? iconByVariant[variant]} size={16} />
        </span>
        {onMenu ? (
          <IconButton
            icon="ellipsis"
            label={menuLabel}
            onClick={(event) => {
              event.stopPropagation();
              onMenu();
            }}
            size="sm"
            variant="ghost"
          />
        ) : null}
      </div>
      <strong>{title}</strong>
      {description ? <p>{description}</p> : null}
      {status ? <span className="tl-flow-node__status">{status}</span> : null}
    </div>
  );
}

export type ChartPanelVariant =
  | "line"
  | "bar"
  | "funnel"
  | "ranking"
  | "heatmap";

export interface ChartPanelDatum {
  id?: string;
  label: string;
  value: number | null;
  /** Already aligned by the consumer to the same bucket/population. */
  comparison?: number | null;
  /** A supplied projection, never a prediction generated by the component. */
  forecast?: boolean;
  emphasized?: boolean;
}

export interface ChartPanelPrimitiveProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: ChartPanelVariant;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  data?: ChartPanelDatum[];
  legend?: React.ReactNode;
  seriesLabels?: { current: React.ReactNode; comparison?: React.ReactNode };
  action?: React.ReactNode;
  loading?: boolean;
  empty?: boolean;
  formatValue?: (value: number) => string;
  formatAxisValue?: (value: number) => string;
  chartLabel?: string;
  value?: React.ReactNode;
  onDatumSelect?: (datum: ChartPanelDatum) => void;
  state?: "ready" | "loading" | "empty" | "blocked" | "unavailable";
}

function ChartPanelGraphic({
  variant,
  data,
  formatValue,
  label,
  formatAxisValue,
  onDatumSelect,
}: {
  variant: ChartPanelVariant;
  data: ChartPanelDatum[];
  formatValue: (value: number) => string;
  label: string;
  formatAxisValue?: (value: number) => string;
  onDatumSelect?: (datum: ChartPanelDatum) => void;
}) {
  const values = data.map((item) =>
    item.value !== null && Number.isFinite(item.value) ? item.value : null
  );
  const currentMaximum = chartExtent(values)[1];
  const positiveMaximum = currentMaximum > 0 ? currentMaximum : 1;
  if (variant === "heatmap") {
    return (
      <div className="tl-chart-panel__heatmap" aria-hidden="true">
        {data.map((item, index) => (
          <span
            key={item.id ?? item.label}
            title={`${item.label}: ${
              values[index] === null
                ? "Indisponível"
                : formatValue(values[index]!)
            }`}
            className={`tl-chart-panel__heat-${
              values[index] === null
                ? "missing"
                : values[index] === 0
                ? 0
                : Math.ceil((values[index]! / positiveMaximum) * 4)
            }`}
          />
        ))}
      </div>
    );
  }

  if (variant === "ranking") {
    return (
      <div className="tl-chart-panel__ranking">
        {data.map((item, index) => {
          const content = (
            <>
              <strong>{item.label}</strong>
              <i
                style={{
                  width: `${((values[index] ?? 0) / positiveMaximum) * 100}%`,
                }}
              />
              <em>
                {values[index] === null
                  ? "Indisponível"
                  : formatValue(values[index]!)}
              </em>
            </>
          );
          return onDatumSelect ? (
            <button
              key={item.id ?? item.label}
              type="button"
              onClick={() => onDatumSelect(item)}
            >
              {content}
            </button>
          ) : (
            <span key={item.id ?? item.label}>{content}</span>
          );
        })}
      </div>
    );
  }

  if (variant === "funnel") {
    const denominator = values[0];
    return (
      <div className="tl-chart-panel__funnel">
        {data.map((item, index) => {
          const content = (
            <>
              <strong>{item.label}</strong>
              <em>
                {values[index] === null
                  ? "Indisponível"
                  : formatValue(values[index]!)}{" "}
                ·{" "}
                {denominator && values[index] !== null
                  ? `${((values[index]! / denominator) * 100).toFixed(1)}%`
                  : "—"}
              </em>
              <i
                style={{
                  width: `${
                    denominator && values[index] !== null
                      ? Math.min(100, (values[index]! / denominator) * 100)
                      : 0
                  }%`,
                }}
              />
            </>
          );
          return onDatumSelect ? (
            <button
              key={item.id ?? item.label}
              type="button"
              onClick={() => onDatumSelect(item)}
            >
              {content}
            </button>
          ) : (
            <span key={item.id ?? item.label}>{content}</span>
          );
        })}
      </div>
    );
  }

  return (
    <ChartPlot
      variant={variant}
      data={data}
      label={label}
      formatValue={formatValue}
      formatAxisValue={formatAxisValue}
      onDatumSelect={onDatumSelect}
    />
  );
}

export function ChartPanelPrimitive({
  variant = "line",
  title,
  subtitle,
  data = [],
  legend,
  seriesLabels,
  action,
  loading = false,
  empty = false,
  formatValue = String,
  formatAxisValue,
  chartLabel,
  value,
  onDatumSelect,
  state = "ready",
  className,
  ...props
}: ChartPanelPrimitiveProps) {
  const corbel = useProductAppearance()?.theme === "corbel";
  const legendContent = seriesLabels ? (
    <span className="tl-chart-panel__series-labels">
      <span>
        <i />
        {seriesLabels.current}
      </span>
      {seriesLabels.comparison ? (
        <span data-comparison>
          <i />
          {seriesLabels.comparison}
        </span>
      ) : null}
    </span>
  ) : (
    legend
  );
  const hasData = data.some(
    (item) =>
      (item.value !== null && Number.isFinite(item.value)) ||
      (item.comparison !== null &&
        item.comparison !== undefined &&
        Number.isFinite(item.comparison))
  );
  const noData = empty || !hasData;
  const invalid =
    ((variant === "funnel" || variant === "ranking" || variant === "heatmap") &&
      data.some((item) => item.value !== null && item.value < 0)) ||
    (variant === "funnel" &&
      data.some(
        (item, index) =>
          index > 0 &&
          item.value !== null &&
          data[index - 1]!.value !== null &&
          item.value > data[index - 1]!.value!
      ));
  const hasComparison = data.some((item) => item.comparison !== undefined);
  const hasForecast = data.some((item) => item.forecast);
  const displayValue = (value: number | null | undefined) =>
    value !== null && value !== undefined && Number.isFinite(value)
      ? formatValue(value)
      : "Indisponível";
  if (state === "blocked" || state === "unavailable")
    return (
      <section
        className={cn("tl-chart-panel", className)}
        data-state={state}
        {...props}
      >
        <EmptyState
          icon="barChart"
          title={
            state === "blocked" ? "Gráfico bloqueado" : "Gráfico indisponível"
          }
        />
      </section>
    );
  const isLoading = loading || state === "loading";
  const isEmpty = noData || state === "empty";
  return (
    <section
      className={cn(
        "tl-chart-panel",
        `tl-chart-panel--${variant}`,
        isLoading && "tl-chart-panel--loading",
        isEmpty && "tl-chart-panel--empty",
        className
      )}
      aria-busy={isLoading || undefined}
      data-state={state}
      {...props}
    >
      <header className="tl-chart-panel__header">
        <span>
          <strong>{title}</strong>
          {value !== undefined ? (
            <span className="tl-chart-panel__value">{value}</span>
          ) : null}
          {subtitle ? <small>{subtitle}</small> : null}
        </span>
        {action ||
        (corbel && legendContent && !isLoading && !isEmpty && !invalid) ? (
          <span className="tl-chart-panel__controls">
            {corbel && legendContent && !isLoading && !isEmpty && !invalid ? (
              <span className="tl-chart-panel__legend">{legendContent}</span>
            ) : null}
            {action}
          </span>
        ) : null}
      </header>
      {isLoading ? (
        <LoadingState
          className="tl-chart-panel__state"
          title="Carregando grafico"
          variant="spinner"
        />
      ) : null}
      {!isLoading && (isEmpty || invalid) ? (
        <EmptyState
          className="tl-chart-panel__state"
          icon="barChart"
          title={
            invalid
              ? "Dados inconsistentes"
              : data.length && !empty && state !== "empty"
              ? "Dados indisponíveis"
              : "Sem dados"
          }
        />
      ) : null}
      {!isLoading && !isEmpty && !invalid ? (
        <ChartPanelGraphic
          data={data}
          variant={variant}
          formatValue={formatValue}
          formatAxisValue={formatAxisValue}
          label={chartLabel ?? (typeof title === "string" ? title : "Gráfico")}
          onDatumSelect={onDatumSelect}
        />
      ) : null}
      {legendContent && !corbel && !isLoading && !isEmpty && !invalid ? (
        <footer className="tl-chart-panel__legend">{legendContent}</footer>
      ) : null}
      {!isLoading && data.length > 0 && !empty && state !== "empty" ? (
        <details className="tl-chart-panel__data">
          <summary>Ver dados</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">Período / categoria</th>
                <th scope="col">Valor</th>
                {hasComparison ? <th scope="col">Comparação</th> : null}
                {hasForecast ? <th scope="col">Tipo</th> : null}
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id ?? item.label}>
                  <th scope="row">
                    {onDatumSelect ? (
                      <button type="button" onClick={() => onDatumSelect(item)}>
                        {item.label}
                      </button>
                    ) : (
                      item.label
                    )}
                  </th>
                  <td>{displayValue(item.value)}</td>
                  {hasComparison ? (
                    <td>{displayValue(item.comparison)}</td>
                  ) : null}
                  {hasForecast ? (
                    <td>{item.forecast ? "Projeção" : "Observado"}</td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      ) : null}
    </section>
  );
}
