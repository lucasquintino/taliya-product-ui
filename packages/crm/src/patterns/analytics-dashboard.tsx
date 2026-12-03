import React from "react";
import {
  ActivityHeatmap,
  Card,
  ChartPanelPrimitive,
  DistributionChart,
  EmptyState,
  LoadingState,
  InlineAlert,
  MetricTile,
  ProgressRing,
  ScoreGauge,
  Sparkline,
  cn,
} from "@taliya/ui";
import type {
  ActivityHeatmapProps,
  ChartPanelDatum,
  ChartPanelPrimitiveProps,
  DistributionChartProps,
  ScoreGaugeProps,
} from "@taliya/ui";

export interface AnalyticsMetric {
  id: string;
  label: React.ReactNode;
  value: React.ReactNode;
  formatValue?: (value: number) => string;
  delta?: React.ReactNode;
  detail?: React.ReactNode;
  highlighted?: boolean;
  visual?:
    | { type: "line" | "bars" | "equalizer"; data: ChartPanelDatum[] }
    | { type: "progress"; value: number | null; target: number | null };
}
export interface AnalyticsDashboardProps
  extends React.HTMLAttributes<HTMLElement> {
  variant?: "analytics" | "overview";
  state?:
    | NonNullable<ChartPanelPrimitiveProps["state"]>
    | "partial"
    | "stale"
    | "inconsistent";
  reason?: React.ReactNode;
  toolbar?: React.ReactNode;
  metrics: AnalyticsMetric[];
  primary: ChartPanelPrimitiveProps;
  score?: ScoreGaugeProps;
  scoreNote?: { title: React.ReactNode; description?: React.ReactNode };
  scoreAction?: React.ReactNode;
  breakdown?: DistributionChartProps;
  distribution?: DistributionChartProps;
  funnel?: ChartPanelPrimitiveProps;
  ranking?: ChartPanelPrimitiveProps;
  activity?: ActivityHeatmapProps;
}

/** Concrete Corbel dashboard/analytics compositions; metrics and denominators remain caller-owned. */
export function AnalyticsDashboard({
  variant = "analytics",
  state = "ready",
  reason,
  toolbar,
  metrics,
  primary,
  score,
  scoreNote,
  scoreAction,
  breakdown,
  distribution,
  funnel,
  ranking,
  activity,
  className,
  ...props
}: AnalyticsDashboardProps) {
  const rootClass = cn(
    "tcrm-analytics",
    `tcrm-analytics--${variant}`,
    className
  );
  if (state === "blocked")
    return (
      <section className={rootClass} {...props}>
        <EmptyState title="Indicadores bloqueados" />
      </section>
    );
  const activityRegion = activity ? (
    <Card className="tcrm-analytics__activity">
      <ActivityHeatmap {...activity} />
    </Card>
  ) : null;
  return (
    <section
      className={rootClass}
      aria-label="Painel de indicadores"
      {...props}
    >
      {toolbar ? (
        <div className="tcrm-analytics__toolbar">{toolbar}</div>
      ) : null}
      {!["ready", "partial", "stale", "inconsistent"].includes(state) ? (
        state === "loading" ? (
          <LoadingState title="Carregando indicadores" variant="skeleton" />
        ) : (
          <EmptyState
            title={
              state === "empty"
                ? "Sem dados no período"
                : "Indicadores indisponíveis"
            }
            description={reason}
          />
        )
      ) : (
        <>
          {state !== "ready" ? (
            <InlineAlert
              tone="warning"
              title={
                state === "partial"
                  ? "Cobertura parcial"
                  : state === "stale"
                  ? "Dados atrasados"
                  : "Fontes inconsistentes"
              }
            >
              {reason ??
                "Consulte a fonte e a cobertura de cada painel antes de comparar os valores."}
            </InlineAlert>
          ) : null}
          {metrics.length ? (
            <div
              className="tcrm-analytics__metrics"
              style={
                {
                  "--tl-analytics-metrics": metrics.length,
                } as React.CSSProperties
              }
            >
              {metrics.map((metric) => {
                const visual =
                  metric.visual?.type === "progress" ? (
                    <ProgressRing
                      label={
                        typeof metric.label === "string"
                          ? metric.label
                          : "Progresso"
                      }
                      value={metric.visual.value}
                      target={metric.visual.target}
                    />
                  ) : metric.visual ? (
                    <Sparkline
                      label={
                        typeof metric.label === "string"
                          ? `${metric.label} por período`
                          : "Tendência por período"
                      }
                      variant={metric.visual.type}
                      data={metric.visual.data}
                    />
                  ) : undefined;
                return (
                  <MetricTile
                    key={metric.id}
                    label={metric.label}
                    value={metric.value}
                    formatValue={metric.formatValue}
                    delta={metric.delta}
                    helperText={metric.detail}
                    selected={metric.highlighted}
                    visual={visual}
                    visualPlacement={
                      variant === "analytics" ? "below" : "aside"
                    }
                  />
                );
              })}
            </div>
          ) : null}
          <div className="tcrm-analytics__grid">
            {score ? (
              <Card tone="inverse" className="tcrm-analytics__score">
                <h2>{score.label}</h2>
                <ScoreGauge {...score} variant="inverse" />
                {scoreNote ? (
                  <div className="tcrm-analytics__score-note">
                    <strong>{scoreNote.title}</strong>
                    {scoreNote.description ? (
                      <p>{scoreNote.description}</p>
                    ) : null}
                  </div>
                ) : null}
                {scoreAction ? <footer>{scoreAction}</footer> : null}
              </Card>
            ) : null}
            <ChartPanelPrimitive
              {...primary}
              className={cn("tcrm-analytics__primary", primary.className)}
            />
            {breakdown ? (
              <Card className="tcrm-analytics__breakdown">
                <h2>{breakdown.label}</h2>
                <DistributionChart {...breakdown} variant="bar" />
              </Card>
            ) : null}
            {funnel ? (
              <ChartPanelPrimitive
                {...funnel}
                variant="funnel"
                className={cn("tcrm-analytics__funnel", funnel.className)}
              />
            ) : null}
            {variant === "overview" ? activityRegion : null}
            {distribution ? (
              <Card className="tcrm-analytics__distribution">
                <h2>{distribution.label}</h2>
                <DistributionChart {...distribution} variant="donut" />
              </Card>
            ) : null}
            {ranking ? (
              <ChartPanelPrimitive
                {...ranking}
                variant="ranking"
                className={cn("tcrm-analytics__ranking", ranking.className)}
              />
            ) : null}
            {variant === "analytics" ? activityRegion : null}
          </div>
        </>
      )}
    </section>
  );
}
