import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BillingOverview, CrmProductShell } from "@taliya/crm";
import type { CatalogState } from "@taliya/crm";
import { InlineAlert, Modal } from "@taliya/ui";
const meta = {
  title: "CRM / Corbel / Billing Overview",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
function Example({ state }: { state: CatalogState }) {
  const [inspection, setInspection] = useState<string>();
  return (
    <CrmProductShell
      appearance="corbel"
      navItems={[{ id: "invoices", label: "Plano e cobrança", active: true }]}
      sidebarItems={[
        { id: "invoices", label: "Ver faturas", icon: "creditCard" },
      ]}
      utilityItems={[]}
      onSidebarSelect={() =>
        document
          .querySelector(".tcrm-billing-overview__invoices")
          ?.scrollIntoView()
      }
      title="Plano e cobrança"
      regions={{
        browserChrome: false,
        backButton: false,
        globalActions: false,
      }}
      pageHeaderActions={
        <span>Amostra sintética · sem operação financeira</span>
      }
    >
      <BillingOverview
        state={state}
        plans={[
          {
            id: "current",
            name: "Plano atual · amostra",
            description: "Condições recebidas do checkout existente",
            statusLabel: "Atual",
            current: true,
            features: [
              "Acesso ao app e ao WhatsApp",
              "Limites informados pela assinatura",
              "Histórico unificado",
            ],
            progress: {
              used: 21,
              total: 30,
              label: "21 de 30 dias da amostra",
            },
            footer:
              "Sem preços ou condições comerciais presumidos pela biblioteca.",
          },
          {
            id: "available",
            name: "Outra opção · amostra",
            priceLabel: "Condições indisponíveis nesta demonstração",
            features: [
              "Recursos informados pelo provedor",
              "Revisão das condições antes de confirmar",
            ],
            actionLabel: "Revisar opção",
            footer: "A ação abre somente os metadados da amostra.",
          },
        ]}
        invoices={[
          {
            id: "invoice-synthetic-01",
            dateLabel: "03/10/2026",
            planLabel: "Assinatura · amostra",
            amountLabel: "R$ 0,00 · sintético",
            statusLabel: "Confirmada · amostra",
            statusTone: "success",
            downloadAvailable: true,
          },
        ]}
        onPlanAction={(id) => setInspection(`Opção de plano: ${id}`)}
        onInvoiceDownload={(id) => setInspection(`Arquivo da fatura: ${id}`)}
      />
      <Modal
        open={Boolean(inspection)}
        onOpenChange={(open) => {
          if (!open) setInspection(undefined);
        }}
        title="Detalhes da amostra"
      >
        <InlineAlert tone="info" title={inspection}>
          Nenhum pagamento, download privado ou alteração de assinatura foi
          realizado.
        </InlineAlert>
      </Modal>
    </CrmProductShell>
  );
}
export const Overview: StoryObj<{ state: CatalogState }> = {
  args: { state: "ready" },
  argTypes: {
    state: {
      control: "select",
      options: ["ready", "loading", "empty", "blocked", "unavailable"],
    },
  },
  render: (args) => <Example key={args.state} {...args} />,
};
