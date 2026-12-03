import React from "react";
import {
  Button,
  Card,
  Chip,
  DataTable,
  EmptyState,
  Icon,
  LoadingState,
  ProgressBar,
  cn,
} from "@taliya/ui";
import type { ComponentTone } from "@taliya/ui";
import type { CatalogState } from "./provider-catalog.js";

export interface BillingPlanPresentation {
  id: string;
  name: string;
  priceLabel?: React.ReactNode;
  description?: React.ReactNode;
  features: string[];
  current?: boolean;
  statusLabel?: string;
  progress?: { used: number; total: number; label: string };
  actionLabel?: string;
  actionDisabled?: boolean;
  footer?: React.ReactNode;
}
export interface BillingInvoicePresentation {
  id: string;
  dateLabel: string;
  planLabel: string;
  amountLabel: string;
  statusLabel: string;
  statusTone?: ComponentTone;
  downloadAvailable?: boolean;
}
export interface BillingOverviewProps {
  plans: BillingPlanPresentation[];
  invoices: BillingInvoicePresentation[];
  paymentLabel?: React.ReactNode;
  state?: CatalogState;
  onPlanAction?: (id: string) => void;
  onInvoiceDownload?: (id: string) => void;
  className?: string;
}

/** Corbel settings plan/invoice composition. Prices, entitlements, trial and billing effects remain external. */
export function BillingOverview({
  plans,
  invoices,
  paymentLabel,
  state = "ready",
  onPlanAction,
  onInvoiceDownload,
  className,
}: BillingOverviewProps) {
  if (state !== "ready")
    return (
      <section className={cn("tcrm-billing-overview", className)}>
        {state === "loading" ? (
          <LoadingState title="Carregando cobrança" variant="skeleton" />
        ) : (
          <EmptyState
            title={
              state === "blocked"
                ? "Cobrança bloqueada"
                : state === "empty"
                ? "Nenhum plano disponível"
                : "Cobrança indisponível"
            }
          />
        )}
      </section>
    );
  return (
    <section
      className={cn("tcrm-billing-overview", className)}
      aria-label="Plano e cobrança"
    >
      <div className="tcrm-billing-overview__plans">
        {plans.map((plan) => (
          <Card
            className="tcrm-billing-plan"
            selected={plan.current}
            key={plan.id}
          >
            <header>
              <div>
                <h2>{plan.name}</h2>
                {plan.priceLabel ? <strong>{plan.priceLabel}</strong> : null}
                {plan.description ? <p>{plan.description}</p> : null}
              </div>
              {plan.current || plan.statusLabel ? (
                <Chip>{plan.statusLabel ?? "Plano atual"}</Chip>
              ) : null}
            </header>
            {plan.progress &&
            Number.isFinite(plan.progress.total) &&
            plan.progress.total > 0 ? (
              <ProgressBar
                label={plan.progress.label}
                value={(plan.progress.used / plan.progress.total) * 100}
              />
            ) : null}
            <ul>
              {plan.features.map((feature) => (
                <li key={feature}>
                  <Icon name="check" size="sm" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            {plan.actionLabel ? (
              <Button
                variant="primary"
                disabled={!onPlanAction || plan.actionDisabled}
                onClick={() => onPlanAction?.(plan.id)}
              >
                {plan.actionLabel}
              </Button>
            ) : null}
            {plan.footer ? <footer>{plan.footer}</footer> : null}
          </Card>
        ))}
      </div>
      <Card className="tcrm-billing-overview__invoices">
        <header>
          <h2>Histórico de cobrança</h2>
          {paymentLabel ? <small>{paymentLabel}</small> : null}
        </header>
        <DataTable
          rows={invoices}
          columns={[
            { key: "id", header: "Fatura" },
            { key: "dateLabel", header: "Data" },
            { key: "planLabel", header: "Plano" },
            { key: "amountLabel", header: "Valor", align: "right" },
            {
              key: "statusLabel",
              header: "Estado",
              render: (row) => (
                <Chip tone={row.statusTone}>{row.statusLabel}</Chip>
              ),
            },
          ]}
          rowActions={
            onInvoiceDownload
              ? (row) => (
                  <Button
                    size="sm"
                    variant="ghost"
                    leadingIcon="download"
                    disabled={!row.downloadAvailable}
                    onClick={() => onInvoiceDownload(row.id)}
                  >
                    Baixar
                  </Button>
                )
              : undefined
          }
          emptyState={<EmptyState title="Nenhuma fatura disponível" />}
        />
      </Card>
    </section>
  );
}
