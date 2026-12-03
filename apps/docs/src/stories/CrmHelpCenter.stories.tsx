import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CrmProductShell, HelpCenter } from "@taliya/crm";
import type { CatalogState, HelpArticle, HelpTopic } from "@taliya/crm";
import { InlineAlert, Modal } from "@taliya/ui";
const meta = {
  title: "CRM / Corbel / Help Center",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
const topics: HelpTopic[] = [
  {
    id: "start",
    title: "Primeiros passos",
    description: "Conheça a navegação",
    icon: "sparkles",
  },
  {
    id: "commercial",
    title: "Comercial",
    description: "Campanhas e oportunidades",
    icon: "barChart",
  },
  {
    id: "billing",
    title: "Cobrança",
    description: "Plano e faturas",
    icon: "creditCard",
  },
  {
    id: "product",
    title: "Produto e canais",
    description: "App e WhatsApp",
    icon: "message",
  },
  {
    id: "integrations",
    title: "Integrações",
    description: "Contas e sincronização",
    icon: "link",
  },
  {
    id: "account",
    title: "Conta e equipe",
    description: "Pessoas e preferências",
    icon: "settings",
  },
];
const articles: HelpArticle[] = topics.map((topic) => ({
  id: `article-${topic.id}`,
  topicId: topic.id,
  title: `Entenda ${topic.title.toLocaleLowerCase()}`,
  summary: topic.description,
  durationLabel: "3 min · amostra",
  updatedLabel: "Conteúdo sintético de demonstração",
  body: (
    <>
      <p>
        Este artigo exemplifica a composição de ajuda. No produto, o conteúdo é
        preparado e aprovado pelo responsável da operação.
      </p>
      <p>
        Consulte o estado informado pela fonte e os recibos disponíveis antes de
        considerar uma ação concluída.
      </p>
    </>
  ),
  steps: [
    {
      title: "Abra a área correspondente",
      description:
        "Use a navegação e selecione o contexto que deseja consultar.",
    },
    {
      title: "Confira os dados e o estado",
      description:
        "Verifique o período, as permissões e a disponibilidade da fonte.",
    },
    {
      title: "Acompanhe o resultado",
      description:
        "Consulte o recibo da ação ou a indicação de indisponibilidade.",
    },
  ],
}));
function Example({ state }: { state: CatalogState }) {
  const [query, setQuery] = useState(""),
    [topicId, setTopicId] = useState<string>(),
    [articleId, setArticleId] = useState<string>(),
    [votes, setVotes] = useState<Record<string, boolean>>({}),
    [contact, setContact] = useState(false);
  return (
    <CrmProductShell
      appearance="corbel"
      navItems={[{ id: "search", label: "Central de ajuda", active: true }]}
      sidebarItems={[
        { id: "search", label: "Buscar na ajuda", icon: "search" },
      ]}
      utilityItems={[]}
      onSidebarSelect={() =>
        document
          .querySelector<HTMLInputElement>('[aria-label="Buscar na ajuda"]')
          ?.focus()
      }
      title="Central de ajuda"
      regions={{
        browserChrome: false,
        backButton: false,
        globalActions: false,
      }}
      pageHeaderActions={<span>Conteúdo e saúde sintéticos</span>}
    >
      <HelpCenter
        state={state}
        topics={topics}
        articles={articles}
        answers={[
          {
            id: "answer-1",
            question: "Como identificar um resultado desconhecido?",
            answer:
              "O painel preserva o rascunho e orienta consultar a execução. Não presume sucesso nem repete a operação.",
          },
          {
            id: "answer-2",
            question: "A leitura de uma conversa envia mensagens?",
            answer:
              "Consultar a conversa é uma ação de leitura. O envio depende de uma ação explícita e do serviço autorizado.",
          },
        ]}
        query={query}
        onQueryChange={setQuery}
        topicId={topicId}
        onTopicChange={setTopicId}
        articleId={articleId}
        onArticleChange={setArticleId}
        articleVote={articleId ? votes[articleId] : undefined}
        onArticleVote={(id, useful) =>
          setVotes((current) => ({ ...current, [id]: useful }))
        }
        support={{
          description:
            "Os canais e horários reais serão informados pela operação. Esta amostra abre somente um aviso local.",
          actionLabel: "Ver contato da amostra",
          onContact: () => setContact(true),
        }}
        services={[
          {
            id: "app",
            label: "Aplicativo · amostra",
            availabilityLabel: "Períodos informados · dados sintéticos",
            periods: [
              "up",
              "up",
              "up",
              "unknown",
              "up",
              "up",
              "degraded",
              "up",
              "up",
              "up",
              "unknown",
              "up",
            ],
          },
          {
            id: "whatsapp",
            label: "WhatsApp · amostra",
            availabilityLabel: "Saúde real não verificada",
            periods: [
              "unknown",
              "unknown",
              "unknown",
              "unknown",
              "unknown",
              "unknown",
              "unknown",
              "unknown",
              "unknown",
              "unknown",
              "unknown",
              "unknown",
            ],
          },
        ]}
      />
      <Modal
        open={contact}
        onOpenChange={setContact}
        title="Contato da amostra"
      >
        <InlineAlert title="Nenhuma mensagem enviada" tone="info">
          O consumidor deverá fornecer os canais aprovados de atendimento.
        </InlineAlert>
      </Modal>
    </CrmProductShell>
  );
}
export const Center: StoryObj<{ state: CatalogState }> = {
  args: { state: "ready" },
  argTypes: {
    state: {
      control: "select",
      options: ["ready", "loading", "empty", "blocked", "unavailable"],
    },
  },
  render: (args) => <Example key={args.state} {...args} />,
};
