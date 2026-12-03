import { useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { cn } from "../foundation.js";
import type {
  ChartPanelDatum,
  ChartPanelPrimitiveProps,
} from "./calendar-flow-chart.js";
import { chartLine } from "./chart-geometry.js";
import { Tooltip } from "../primitives/overlay-utilities.js";
import { chartTokens } from "@taliya/tokens";
import { useChartDrawing } from "../hooks/motion.js";

interface VisualizationProps {
  label: string;
  className?: string;
  state?: ChartPanelPrimitiveProps["state"];
}

function visualizationFallback(
  state: VisualizationProps["state"],
  available: boolean
) {
  if ((state === undefined || state === "ready") && available) return null;
  const text =
    state === "blocked"
      ? "Visualização bloqueada"
      : state === "loading"
      ? "Carregando visualização"
      : state === "empty"
      ? "Sem dados"
      : "Dados indisponíveis";
  return (
    <span
      className="tl-visualization__fallback"
      role="status"
      aria-busy={state === "loading" || undefined}
    >
      {text}
    </span>
  );
}

function valid(value: number | null | undefined): value is number {
  return value !== null && value !== undefined && Number.isFinite(value);
}

function progress(value: number | null, target: number | null) {
  if (!valid(value) || !valid(target) || value < 0 || target <= 0)
    return undefined;
  return (value / target) * 100;
}

export interface SparklineProps extends VisualizationProps {
  data: ReadonlyArray<ChartPanelDatum>;
  formatValue?: (value: number) => string;
  variant?: "line" | "bars" | "equalizer";
}

/** Corbel db-spark/Ke: compact real observations, explicit gaps and a text equivalent. */
export function Sparkline({
  label,
  data,
  formatValue = String,
  state,
  className,
  variant = "line",
}: SparklineProps) {
  const root = useRef<SVGSVGElement>(null);
  useChartDrawing(
    root,
    `${variant}:${data.map((item) => item.value).join(",")}`,
    state === undefined || state === "ready"
  );
  const gradient = `tl-spark-${useId()}`;
  const present = data.filter((item) => valid(item.value));
  const fallback = visualizationFallback(state, present.length > 0);
  if (fallback)
    return <span className={cn("tl-sparkline", className)}>{fallback}</span>;
  let minimum = Infinity,
    maximum = -Infinity;
  for (const item of present) {
    minimum = Math.min(minimum, item.value!);
    maximum = Math.max(maximum, item.value!);
  }
  const padding = (maximum - minimum) * 0.15 || Math.abs(maximum) * 0.1 || 1;
  minimum -= padding;
  maximum += padding;
  const values = data.map((item) => (valid(item.value) ? item.value : null));
  const paths = chartLine(values, 84, 34, minimum, maximum);
  const last = values[values.length - 1];
  const description = data
    .map(
      (item) =>
        `${item.label}: ${
          valid(item.value) ? formatValue(item.value) : "Indisponível"
        }`
    )
    .join("; ");
  if (variant !== "line") {
    const barWidth = parseFloat(
        chartTokens[
          variant === "bars"
            ? "chart.sparkline.bar-width"
            : "chart.sparkline.equalizer-width"
        ]
      ),
      gap = parseFloat(
        chartTokens[
          variant === "bars"
            ? "chart.sparkline.bar-gap"
            : "chart.sparkline.equalizer-gap"
        ]
      );
    const width = data.length * barWidth + Math.max(0, data.length - 1) * gap;
    let low = 0,
      high = 0;
    for (const item of present) {
      low = Math.min(low, item.value!);
      high = Math.max(high, item.value!);
    }
    const span = high - low || 1,
      zero = 42 - ((0 - low) / span) * 42;
    return (
      <svg
        className={cn("tl-sparkline", `tl-sparkline--${variant}`, className)}
        role="img"
        aria-label={label}
        viewBox={`0 0 ${width} 42`}
        preserveAspectRatio="none"
        style={{
          width: Math.min(
            parseFloat(chartTokens["chart.sparkline.width"]),
            width
          ),
        }}
      >
        <desc>{description}</desc>
        {data.map((item, index) => {
          const value = values[index],
            position = valid(value) ? 42 - ((value - low) / span) * 42 : zero;
          return (
            <g key={item.id ?? item.label}>
              <rect
                className="tl-sparkline__bar-track"
                x={index * (barWidth + gap)}
                y="0"
                width={barWidth}
                height="42"
                rx={variant === "bars" ? 5 : 3}
              />
              {valid(value) ? (
                <rect
                  className="tl-sparkline__bar-fill"
                  data-last={index === data.length - 1}
                  x={index * (barWidth + gap)}
                  y={Math.min(position, zero)}
                  width={barWidth}
                  height={Math.abs(zero - position)}
                  rx={variant === "bars" ? 5 : 3}
                />
              ) : null}
            </g>
          );
        })}
      </svg>
    );
  }
  return (
    <svg
      ref={root}
      className={cn("tl-sparkline", className)}
      viewBox="0 0 84 40"
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
    >
      <desc>{description}</desc>
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" />
          <stop offset="1" />
        </linearGradient>
      </defs>
      <g transform="translate(0 3)">
        {values.length > 1 && values.every(valid) && paths[0] ? (
          <path
            className="tl-sparkline__area"
            d={`${paths[0]}L84,37L0,37Z`}
            fill={`url(#${gradient})`}
          />
        ) : null}
        {paths.map((path, index) => (
          <path
            className="tl-sparkline__line"
            data-chart-line
            pathLength="100"
            key={index}
            d={path}
          />
        ))}
        {valid(last) ? (
          <circle
            className="tl-sparkline__dot"
            cx={values.length === 1 ? 42 : 84}
            cy={34 - ((last - minimum) / (maximum - minimum)) * 34}
            r="3.2"
          />
        ) : null}
      </g>
    </svg>
  );
}

export interface ProgressRingProps extends VisualizationProps {
  value: number | null;
  target: number | null;
}

export function ProgressRing({
  label,
  value,
  target,
  state,
  className,
}: ProgressRingProps) {
  const root = useRef<HTMLSpanElement>(null);
  useChartDrawing(
    root,
    `${state}:${value}:${target}`,
    state === undefined || state === "ready",
    "ring"
  );
  const percentage = progress(value, target);
  const fallback = visualizationFallback(state, percentage !== undefined);
  if (fallback)
    return (
      <span className={cn("tl-progress-ring", className)}>{fallback}</span>
    );
  const bounded = Math.max(0, Math.min(100, percentage!));
  return (
    <span
      ref={root}
      className={cn("tl-progress-ring", className)}
      role="img"
      aria-label={`${label}: ${value} de ${target} (${Math.round(
        percentage!
      )}%)`}
    >
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle className="tl-progress-ring__track" cx="22" cy="22" r="17" />
        <circle
          className="tl-progress-ring__fill"
          data-chart-progress={bounded}
          cx="22"
          cy="22"
          r="17"
          pathLength="100"
          strokeDasharray={`${bounded} 100`}
        />
      </svg>
      <b aria-hidden="true">{Math.round(percentage!)}%</b>
    </span>
  );
}

export interface ScoreGaugeProps extends ProgressRingProps {
  variant?: "default" | "inverse";
  unitLabel?: string;
  annotation?: React.ReactNode;
}

/** Paints a prepared score; never calculates business scoring rules. */
export function ScoreGauge({
  label,
  value,
  target,
  state,
  className,
  variant = "default",
  unitLabel = "pontos",
  annotation,
}: ScoreGaugeProps) {
  const root = useRef<HTMLElement>(null),
    gradient = `tl-gauge-${useId()}`;
  useChartDrawing(
    root,
    `${state}:${value}:${target}`,
    state === undefined || state === "ready",
    "gauge"
  );
  const percentage = progress(value, target);
  const fallback = visualizationFallback(state, percentage !== undefined);
  if (fallback)
    return (
      <figure className={cn("tl-score-gauge", className)}>{fallback}</figure>
    );
  const bounded = Math.max(0, Math.min(100, percentage!));
  const angle = Math.PI - (bounded / 100) * Math.PI;
  const knobX = 120 + 90 * Math.cos(angle),
    knobY = 125 - 90 * Math.sin(angle);
  return (
    <figure
      ref={root}
      className={cn("tl-score-gauge", `tl-score-gauge--${variant}`, className)}
      role="img"
      aria-label={`${label}: ${value} de ${target} ${unitLabel}`}
    >
      <svg viewBox="0 0 240 136" aria-hidden="true">
        <defs>
          <linearGradient id={gradient} x1="0" x2="1" y1="0" y2="0">
            <stop className="tl-score-gauge__gradient-start" offset="0" />
            <stop className="tl-score-gauge__gradient-middle" offset=".55" />
            <stop className="tl-score-gauge__gradient-end" offset="1" />
          </linearGradient>
        </defs>
        <g className="tl-score-gauge__ticks">
          {Array.from({ length: 31 }, (_, index) => {
            const tickAngle = Math.PI - (index / 30) * Math.PI,
              radius = index % 5 === 0 ? 113 : 109;
            return (
              <line
                key={index}
                data-active={bounded > .5 && (index / 30) * 100 <= bounded}
                x1={120 + 104 * Math.cos(tickAngle)}
                y1={125 - 104 * Math.sin(tickAngle)}
                x2={120 + radius * Math.cos(tickAngle)}
                y2={125 - radius * Math.sin(tickAngle)}
              />
            );
          })}
        </g>
        <path
          className="tl-score-gauge__track"
          d="M30 125 A90 90 0 0 1 210 125"
        />
        <path
          className="tl-score-gauge__arc"
          data-chart-progress={bounded}
          style={{ stroke: `url(#${gradient})` }}
          d="M30 125 A90 90 0 0 1 210 125"
          pathLength="100"
          strokeDasharray={`${bounded} 100`}
        />
        <g className="tl-score-gauge__knob" data-chart-knob={bounded}>
          <circle cx={knobX} cy={knobY} r="10" />
          <circle cx={knobX} cy={knobY} r="4" />
        </g>
      </svg>
      <figcaption aria-hidden="true">
        <span>
          <b>{value}</b>
          {annotation}
        </span>
        <small>
          de {target} {unitLabel}
        </small>
      </figcaption>
    </figure>
  );
}

export interface DistributionDatum {
  id: string;
  label: string;
  value: number | null;
  detail?: string;
}
export interface DistributionChartProps extends VisualizationProps {
  data: ReadonlyArray<DistributionDatum>;
  /** Canonical total when the visible categories are partial. Missing categories are never renormalized. */
  total?: number | null;
  activeId?: string | null;
  onActiveChange?: (id: string) => void;
  formatValue?: (value: number) => string;
  variant?: "donut" | "bar";
}

export function DistributionChart({
  label,
  data,
  total,
  activeId,
  onActiveChange,
  formatValue = String,
  state,
  className,
  variant = "donut",
}: DistributionChartProps) {
  const [localActive, setLocalActive] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const fallback = visualizationFallback(state, data.length > 0);
  if (fallback)
    return (
      <section className={cn("tl-distribution", className)}>{fallback}</section>
    );
  const knownTotal = data.reduce(
    (sum, item) => sum + (valid(item.value) ? item.value : 0),
    0
  );
  const knownCount = data.filter((item) => valid(item.value)).length;
  const partial = data.some((item) => !valid(item.value));
  const denominator =
    total === undefined ? (partial ? undefined : knownTotal) : total;
  const invalid =
    data.some((item) => valid(item.value) && item.value < 0) ||
    (valid(denominator) && (denominator < knownTotal || denominator < 0));
  const proportionsAvailable =
    !invalid && valid(denominator) && denominator > 0;
  const selected = hovered ?? (activeId === undefined ? localActive : activeId);
  const dominant = data.reduce<DistributionDatum | undefined>(
    (best, item) =>
      valid(item.value) &&
      (!best || !valid(best.value) || item.value > best.value)
        ? item
        : best,
    undefined
  );
  const active = data.find((item) => item.id === selected) ?? dominant;
  const centerValue =
    proportionsAvailable && active
      ? valid(active.value)
        ? `${Math.round((active.value / denominator!) * 100)}%`
        : "—"
      : invalid || !knownCount
      ? "—"
      : formatValue(knownTotal);
  const centerLabel = proportionsAvailable
    ? active?.label
    : invalid
    ? "Dados inconsistentes"
    : !knownCount
    ? "Dados indisponíveis"
    : partial
    ? "Total parcial"
    : "Total conhecido";
  let offset = 0;
  return (
    <section
      className={cn(
        "tl-distribution",
        `tl-distribution--${variant}`,
        className
      )}
      aria-label={label}
    >
      <div className="tl-distribution__body">
        {variant === "bar" ? (
          <div className="tl-distribution__bar">
            <div className="tl-distribution__ratios">
              {data.map((item) => (
                <span key={item.id}>
                  <strong>
                    {proportionsAvailable && valid(item.value)
                      ? `${Math.round((item.value / denominator!) * 100)}%`
                      : "—"}
                  </strong>
                  <small>{item.label}</small>
                </span>
              ))}
            </div>
            <div className="tl-distribution__bar-track" aria-hidden="true">
              {proportionsAvailable
                ? data.map((item, index) => (
                    <i
                      key={item.id}
                      data-series={(index % 5) + 1}
                      style={{
                        width: `${
                          valid(item.value)
                            ? (item.value / denominator!) * 100
                            : 0
                        }%`,
                      }}
                    />
                  ))
                : null}
            </div>
          </div>
        ) : null}
        <ul className="tl-distribution__legend">
          {data.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                data-series={(index % 5) + 1}
                aria-pressed={selected === item.id}
                onPointerEnter={() => setHovered(item.id)}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setHovered(item.id)}
                onBlur={() => setHovered(null)}
                onClick={() => {
                  if (activeId === undefined) setLocalActive(item.id);
                  onActiveChange?.(item.id);
                }}
              >
                <i />
                <span>
                  <span>{item.label}</span>
                  {item.detail ? <small>{item.detail}</small> : null}
                </span>
                <strong>
                  {valid(item.value) ? formatValue(item.value) : "Indisponível"}
                </strong>
              </button>
            </li>
          ))}
        </ul>
        {variant === "donut" ? (
          <div className="tl-distribution__donut">
            <svg viewBox="0 0 160 160" aria-hidden="true">
              <circle
                className="tl-distribution__track"
                cx="80"
                cy="80"
                r="62"
              />
              {proportionsAvailable
                ? data.map((item, index) => {
                    const percentage = valid(item.value)
                        ? (item.value / denominator!) * 100
                        : 0,
                      start = offset;
                    offset += percentage;
                    return (
                      <circle
                        className="tl-distribution__segment"
                        key={item.id}
                        data-series={(index % 5) + 1}
                        data-active={selected === item.id}
                        data-dimmed={Boolean(
                          selected && active && active.id !== item.id
                        )}
                        cx="80"
                        cy="80"
                        r="62"
                        pathLength="100"
                        strokeDasharray={`${Math.max(
                          0,
                          percentage - Math.min(1, percentage / 2)
                        )} 100`}
                        strokeDashoffset={-start}
                      />
                    );
                  })
                : null}
            </svg>
            <span className="tl-distribution__center">
              <b>{centerValue}</b>
              <small>{centerLabel}</small>
            </span>
          </div>
        ) : null}
      </div>
      {!proportionsAvailable && knownTotal > 0 && !invalid ? (
        <p className="tl-distribution__notice">
          Proporções indisponíveis sem o total completo.
        </p>
      ) : null}
      {variant === "bar" && (invalid || !knownCount) ? (
        <p className="tl-distribution__notice">{centerLabel}</p>
      ) : null}
      <details className="tl-chart-panel__data">
        <summary>Ver dados</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Categoria</th>
              <th scope="col">Valor</th>
              <th scope="col">Participação</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.label}</th>
                <td>
                  {valid(item.value) ? formatValue(item.value) : "Indisponível"}
                </td>
                <td>
                  {proportionsAvailable && valid(item.value)
                    ? `${((item.value / denominator!) * 100).toFixed(1)}%`
                    : "Indisponível"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

export interface ActivityHeatmapCell {
  rowId: string;
  columnId: string;
  value: number | null;
}
export interface ActivityHeatmapProps extends VisualizationProps {
  rows: ReadonlyArray<{ id: string; label: string }>;
  columns: ReadonlyArray<{ id: string; label: string }>;
  cells: ReadonlyArray<ActivityHeatmapCell>;
  maxValue?: number;
  formatValue?: (value: number) => string;
  onCellSelect?: (cell: ActivityHeatmapCell) => void;
}

/** Day/hour labels and the population are prepared by the caller, never inferred from a demo calendar. */
export function ActivityHeatmap({
  label,
  rows,
  columns,
  cells,
  maxValue,
  formatValue = String,
  onCellSelect,
  state,
  className,
}: ActivityHeatmapProps) {
  const root = useRef<HTMLTableElement>(null);
  const hint = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [inspecting, setInspecting] = useState(false);
  const fallback = visualizationFallback(
    state,
    rows.length > 0 && columns.length > 0
  );
  if (fallback)
    return (
      <section className={cn("tl-activity-heatmap", className)}>
        {fallback}
      </section>
    );
  const rowIds = new Set(rows.map((row) => row.id)),
    columnIds = new Set(columns.map((column) => column.id));
  const visibleCells = cells.filter(
    (cell) => rowIds.has(cell.rowId) && columnIds.has(cell.columnId)
  );
  const keyed = new Map(
    visibleCells.map((cell) => [
      JSON.stringify([cell.rowId, cell.columnId]),
      cell,
    ])
  );
  let peak = 0,
    knownCount = 0;
  for (const cell of visibleCells) {
    if (valid(cell.value) && cell.value >= 0) {
      peak = Math.max(peak, cell.value);
      knownCount++;
    }
  }
  const ceiling = valid(maxValue) && maxValue > 0 ? maxValue : peak;
  const currentIndex = Math.max(
    0,
    Math.min(activeIndex, rows.length * columns.length - 1)
  );
  const cellAt = (rowId: string, columnId: string) =>
    keyed.get(JSON.stringify([rowId, columnId]));
  const describe = (rowIndex: number, columnIndex: number) => {
    const row = rows[rowIndex]!,
      column = columns[columnIndex]!,
      cell = cellAt(row.id, column.id);
    return `${row.label} · ${column.label}: ${
      cell && valid(cell.value) && cell.value >= 0
        ? formatValue(cell.value)
        : "Indisponível"
    }`;
  };
  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const row = Math.floor(index / columns.length),
      column = index % columns.length;
    let next = index;
    if (event.key === "ArrowLeft")
      next = row * columns.length + Math.max(0, column - 1);
    else if (event.key === "ArrowRight")
      next = row * columns.length + Math.min(columns.length - 1, column + 1);
    else if (event.key === "ArrowUp")
      next = Math.max(0, row - 1) * columns.length + column;
    else if (event.key === "ArrowDown")
      next = Math.min(rows.length - 1, row + 1) * columns.length + column;
    else if (event.key === "Home") next = row * columns.length;
    else if (event.key === "End")
      next = row * columns.length + columns.length - 1;
    else return;
    event.preventDefault();
    setActiveIndex(next);
    root.current
      ?.querySelector<HTMLButtonElement>(`[data-cell-index="${next}"]`)
      ?.focus();
  };
  return (
    <section
      className={cn("tl-activity-heatmap", className)}
      aria-label={label}
    >
      <header>
        <strong>{label}</strong>
        <span
          className="tl-activity-heatmap__legend"
          aria-label="Escala de intensidade"
        >
          <span>0</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <i key={level} data-level={level} />
          ))}
          <span>
            {knownCount
              ? `${formatValue(ceiling)}${ceiling < peak ? "+" : ""}`
              : "Indisponível"}
          </span>
        </span>
      </header>
      <span id={hint} className="tl-sr-only">
        Use as setas para explorar os horários. Enter seleciona uma célula
        disponível.
      </span>
      <div className="tl-activity-heatmap__scroll">
        <table
          ref={root}
          style={{ "--tl-heatmap-columns": columns.length } as CSSProperties}
        >
          <caption className="tl-sr-only">{label}</caption>
          <thead>
            <tr>
              <th scope="col">
                <span className="tl-sr-only">Horário</span>
              </th>
              {columns.map((column) => (
                <th scope="col" key={column.id}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={row.id}>
                <th scope="row">{row.label}</th>
                {columns.map((column, columnIndex) => {
                  const index = rowIndex * columns.length + columnIndex,
                    cell = cellAt(row.id, column.id),
                    value = cell?.value;
                  const level =
                    !valid(value) || value < 0
                      ? "missing"
                      : value === 0
                      ? 0
                      : Math.min(
                          4,
                          Math.ceil((value / (ceiling > 0 ? ceiling : 1)) * 4)
                        );
                  return (
                    <td key={column.id}>
                      <Tooltip
                        label={describe(rowIndex, columnIndex)}
                        showArrow={false}
                        delayDuration={0}
                      >
                        <button
                          type="button"
                          className="tl-activity-heatmap__cell"
                          data-level={level}
                          data-cell-index={index}
                          aria-label={describe(rowIndex, columnIndex)}
                          aria-describedby={hint}
                          tabIndex={currentIndex === index ? 0 : -1}
                          onFocus={() => {
                            setActiveIndex(index);
                            setInspecting(true);
                          }}
                          onKeyDown={(event) => move(event, index)}
                          onClick={() => {
                            setActiveIndex(index);
                            setInspecting(true);
                            if (cell && valid(cell.value) && cell.value >= 0)
                              onCellSelect?.(cell);
                          }}
                        >
                          <span className="tl-sr-only">
                            {valid(value) && value >= 0
                              ? formatValue(value)
                              : "Indisponível"}
                          </span>
                        </button>
                      </Tooltip>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {inspecting ? (
        <p className="tl-activity-heatmap__selection" role="status">
          {describe(
            Math.floor(currentIndex / columns.length),
            currentIndex % columns.length
          )}
        </p>
      ) : null}
    </section>
  );
}
