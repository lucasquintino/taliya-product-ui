import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { chartTokens } from "@taliya/tokens";
import type { ChartPanelDatum } from "./calendar-flow-chart.js";
import { chartAreas, chartLine, chartScale } from "./chart-geometry.js";
import { useChartDrawing } from "../hooks/motion.js";

interface ChartPlotProps {
  data: ChartPanelDatum[];
  variant: "line" | "bar";
  label: string;
  formatValue: (value: number) => string;
  formatAxisValue?: (value: number) => string;
  onDatumSelect?: (datum: ChartPanelDatum) => void;
}
const finite = (value: number | null | undefined): value is number =>
  value !== null && value !== undefined && Number.isFinite(value);
const datumKey = (datum: ChartPanelDatum) => datum.id ?? datum.label;

/** Corbel analytics $e/et/W and Le: measured SVG, prepared observations and local inspection only. */
export function ChartPlot({
  data,
  variant,
  label,
  formatValue,
  formatAxisValue = formatValue,
  onDatumSelect,
}: ChartPlotProps) {
  const root = useRef<HTMLDivElement>(null);
  useChartDrawing(
    root,
    `${variant}:${data
      .map((item) => `${item.id ?? item.label}:${item.value}`)
      .join(",")}`
  );
  const tooltipId = useId(),
    patternId = `tl-forecast-${useId()}`;
  const areaId = `${patternId}-area`;
  const [size, setSize] = useState({ width: 640, height: 120 });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [inspecting, setInspecting] = useState(false);
  const touchStartedOnPlot = useRef(false);
  // quality: external-sync — dismiss pointer inspection outside this plot, including touch, with scoped cleanup.
  useEffect(() => {
    if (!inspecting) return;
    const dismiss = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setInspecting(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [inspecting]);
  // quality: external-sync — SVG axes follow their actual container and stop observing on unmount.
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const measure = () => {
      const bounds = node.getBoundingClientRect();
      if (bounds.width > 0 && bounds.height > 0)
        setSize((previous) =>
          previous.width === bounds.width && previous.height === bounds.height
            ? previous
            : { width: bounds.width, height: bounds.height }
        );
    };
    measure();
    if (typeof ResizeObserver !== "function") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const left = parseFloat(chartTokens["chart.axis.inset-left"]),
    right = parseFloat(chartTokens["chart.axis.inset-right"]),
    top = parseFloat(chartTokens["chart.axis.inset-top"]),
    bottom = parseFloat(chartTokens["chart.axis.inset-bottom"]);
  const width = Math.max(1, size.width - left - right),
    height = Math.max(1, size.height - top - bottom);
  const values = data.map((item) => (finite(item.value) ? item.value : null)),
    comparison = data.map((item) =>
      finite(item.comparison) ? item.comparison : null
    );
  const scale = chartScale([...values, ...comparison]);
  const hasComparison = comparison.some((value) => value !== null);
  const hasEmphasis = data.some((item) => item.emphasized);
  const x = (index: number) =>
    left +
    (variant === "bar"
      ? (index + 0.5) / data.length
      : data.length === 1
      ? 0.5
      : index / (data.length - 1)) *
      width;
  const y = (value: number) =>
    top +
    height -
    ((value - scale.minimum) / (scale.maximum - scale.minimum)) * height;
  const activeIndex = Math.max(
    0,
    data.findIndex((datum) => datumKey(datum) === activeId)
  );
  const active = inspecting ? data[activeIndex] : undefined;
  const display = (value: number | null | undefined) =>
    finite(value) ? formatValue(value) : "Indisponível";
  const atPointer = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest(".tl-chart-plot__tooltip"))
      return null;
    const bounds = event.currentTarget.getBoundingClientRect(),
      position = (event.clientX - bounds.left - left) / width;
    return Math.max(
      0,
      Math.min(
        data.length - 1,
        variant === "bar"
          ? Math.floor(position * data.length)
          : Math.round(position * (data.length - 1))
      )
    );
  };
  const key = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    let next = activeIndex;
    if (event.key === "ArrowRight") next = Math.min(data.length - 1, next + 1);
    else if (event.key === "ArrowLeft") next = Math.max(0, next - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = data.length - 1;
    else if (event.key === "Escape") {
      event.preventDefault();
      setInspecting(false);
      return;
    } else if (
      (event.key === "Enter" || event.key === " ") &&
      active &&
      onDatumSelect
    ) {
      event.preventDefault();
      onDatumSelect(active);
      return;
    } else return;
    event.preventDefault();
    setActiveId(datumKey(data[next]!));
    setInspecting(true);
  };
  const labelCount = Math.max(
      2,
      Math.floor(width / (variant === "bar" ? 36 : 70))
    ),
    labelStep = Math.max(1, Math.ceil((data.length - 1) / (labelCount - 1)));
  const observed = values.map((value, index) =>
    data[index]?.forecast ? null : value
  );
  const forecast = values.map((value, index) =>
    data[index]?.forecast || data[index + 1]?.forecast ? value : null
  );
  const tooltipHalf = Math.min(
    parseFloat(chartTokens["chart.tooltip.width"]) / 2,
    size.width / 2
  );
  const inspect = (event: PointerEvent<HTMLDivElement>, focus = false) => {
    const index = atPointer(event);
    if (focus)
      touchStartedOnPlot.current =
        event.pointerType === "touch" && index !== null;
    if (index !== null) {
      setActiveId(datumKey(data[index]!));
      setInspecting(true);
      if (focus && event.pointerType === "touch")
        root.current?.focus({ preventScroll: true });
    }
  };
  return (
    <div
      ref={root}
      className="tl-chart-plot"
      role="group"
      tabIndex={0}
      aria-label={`${label}. Use as setas para inspecionar os pontos.`}
      aria-describedby={active ? tooltipId : undefined}
      onKeyDown={key}
      onFocus={() => setInspecting(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setInspecting(false);
      }}
      onPointerMove={(event) => inspect(event)}
      onPointerDown={(event) => inspect(event, true)}
      onClickCapture={(event) => {
        if (touchStartedOnPlot.current) {
          touchStartedOnPlot.current = false;
          if ((event.target as Element).closest(".tl-chart-plot__tooltip")) {
            event.preventDefault();
            event.stopPropagation();
          }
        }
      }}
      onPointerLeave={() => {
        if (!root.current?.contains(document.activeElement))
          setInspecting(false);
      }}
    >
      {scale.ticks.length ? (
        <svg viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
          <defs>
            <pattern
              id={patternId}
              patternUnits="userSpaceOnUse"
              width="6"
              height="6"
            >
              <path className="tl-chart-plot__hatch" d="M0 6L6 0" />
            </pattern>
            <linearGradient id={areaId} x1="0" x2="0" y1="0" y2="1">
              <stop className="tl-chart-plot__gradient-start" offset="0" />
              <stop className="tl-chart-plot__gradient-end" offset="1" />
            </linearGradient>
          </defs>
          <g className="tl-chart-plot__grid">
            {scale.ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={left}
                  x2={size.width - right}
                  y1={y(tick)}
                  y2={y(tick)}
                />
                <text x={left - 10} y={y(tick) + 4} textAnchor="end">
                  {formatAxisValue(tick)}
                </text>
              </g>
            ))}
          </g>
          {variant === "line" ? (
            <g transform={`translate(${left} ${top})`}>
              {chartAreas(
                observed,
                width,
                height,
                scale.minimum,
                scale.maximum,
                y(0) - top
              ).map((path, index) => (
                <path
                  className="tl-chart-plot__area"
                  fill={`url(#${areaId})`}
                  d={path}
                  key={`area-${index}`}
                />
              ))}
              {chartLine(
                observed,
                width,
                height,
                scale.minimum,
                scale.maximum
              ).map((path, index) => (
                <path
                  className="tl-chart-plot__series"
                  data-chart-line
                  pathLength="100"
                  d={path}
                  key={`observed-${index}`}
                />
              ))}
              {chartLine(
                forecast,
                width,
                height,
                scale.minimum,
                scale.maximum
              ).map((path, index) => (
                <path
                  className="tl-chart-plot__series tl-chart-plot__series--forecast"
                  d={path}
                  key={`forecast-${index}`}
                />
              ))}
              {chartLine(
                comparison,
                width,
                height,
                scale.minimum,
                scale.maximum
              ).map((path, index) => (
                <path
                  className="tl-chart-plot__series tl-chart-plot__series--comparison"
                  d={path}
                  key={`comparison-${index}`}
                />
              ))}
            </g>
          ) : (
            data.map((datum, index) => {
              const step = width / data.length,
                barWidth = step * (hasComparison ? 0.34 : 0.72);
              const bar = (value: number | null, previous: boolean) =>
                value === null ? null : (
                  <rect
                    className={
                      previous
                        ? "tl-chart-plot__bar tl-chart-plot__bar--comparison"
                        : "tl-chart-plot__bar"
                    }
                    data-forecast={!previous && Boolean(datum.forecast)}
                    data-muted={!previous && hasEmphasis && !datum.emphasized}
                    style={
                      !previous &&
                      (datum.forecast || (hasEmphasis && !datum.emphasized))
                        ? { fill: `url(#${patternId})` }
                        : undefined
                    }
                    x={left + index * step + step * (previous ? 0.54 : 0.14)}
                    y={Math.min(y(value), y(0))}
                    width={barWidth}
                    height={Math.abs(y(value) - y(0))}
                  />
                );
              return (
                <g key={datum.id ?? datum.label}>
                  {bar(values[index]!, false)}
                  {bar(comparison[index]!, true)}
                </g>
              );
            })
          )}
          {variant === "line"
            ? values.map((value, index) =>
                value === null ||
                (index > 0 && values[index - 1] !== null) ||
                (index < values.length - 1 &&
                  values[index + 1] !== null) ? null : (
                  <circle
                    className="tl-chart-plot__isolated-point"
                    key={data[index]!.id ?? data[index]!.label}
                    cx={x(index)}
                    cy={y(value)}
                    r="3"
                  />
                )
              )
            : null}
          {variant === "line"
            ? comparison.map((value, index) =>
                value === null ||
                (index > 0 && comparison[index - 1] !== null) ||
                (index < comparison.length - 1 &&
                  comparison[index + 1] !== null) ? null : (
                  <circle
                    className="tl-chart-plot__isolated-point tl-chart-plot__isolated-point--comparison"
                    key={data[index]!.id ?? data[index]!.label}
                    cx={x(index)}
                    cy={y(value)}
                    r="3"
                  />
                )
              )
            : null}
          <g className="tl-chart-plot__labels">
            {data.map((datum, index) =>
              index === data.length - 1 ||
              (index % labelStep === 0 &&
                (index === 0 || data.length - 1 - index >= labelStep)) ? (
                <text
                  key={datum.id ?? datum.label}
                  data-active={
                    Boolean(datum.emphasized) ||
                    (Boolean(active) && index === activeIndex)
                  }
                  x={x(index)}
                  y={size.height - 8}
                  textAnchor={
                    index === 0
                      ? "start"
                      : index === data.length - 1
                      ? "end"
                      : "middle"
                  }
                >
                  {datum.label}
                </text>
              ) : null
            )}
          </g>
          {active && activeIndex !== null ? (
            <g className="tl-chart-plot__inspection">
              <line
                x1={x(activeIndex)}
                x2={x(activeIndex)}
                y1={top}
                y2={size.height - bottom}
              />
              {finite(active.value) ? (
                <circle cx={x(activeIndex)} cy={y(active.value)} r="4" />
              ) : null}
            </g>
          ) : null}
        </svg>
      ) : (
        <span className="tl-visualization__fallback">Escala indisponível</span>
      )}
      {active && activeIndex !== null ? (
        <div
          id={tooltipId}
          role="tooltip"
          className="tl-chart-plot__tooltip"
          style={{
            left: Math.max(
              tooltipHalf,
              Math.min(size.width - tooltipHalf, x(activeIndex))
            ),
            top,
          }}
        >
          <strong>{active.label}</strong>
          <span>
            {active.forecast ? "Projeção fornecida" : "Valor"}
            <b>{display(active.value)}</b>
          </span>
          {hasComparison ? (
            <span>
              Comparação<b>{display(active.comparison)}</b>
            </span>
          ) : null}
          {onDatumSelect ? (
            <button
              type="button"
              onClick={() => {
                root.current?.focus({ preventScroll: true });
                onDatumSelect(active);
              }}
            >
              Inspecionar este ponto
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
