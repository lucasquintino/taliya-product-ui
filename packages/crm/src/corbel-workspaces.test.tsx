import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AccountSettings } from "./patterns/account-settings";
import { ProviderCatalog } from "./patterns/provider-catalog";
import { BillingOverview } from "./patterns/billing-overview";
import { HelpCenter } from "./patterns/help-center";
import { FeedbackWorkspace } from "./patterns/feedback-workspace";
import { CampaignWorkspace } from "./patterns/campaign-workspace";
import { WorkflowWorkspace } from "./patterns/workflow-workspace";
import { SettingsTeamWorkspace } from "./domains/billing/billing-settings-studio";
afterEach(cleanup);

it("revokes an open team confirmation when the supplied member capability disappears",()=>{
  const action=vi.fn();
  const member={id:"member",name:"Prepared member",email:"member@example.invalid",role:"Staff",status:"active" as const,lastAccess:"Prepared snapshot",canRemove:true};
  const {rerender}=render(<SettingsTeamWorkspace layout="corbel" members={[member]} onMemberAction={action}/>);
  fireEvent.click(screen.getByRole("button",{name:"Desativar acesso de Prepared member"}));
  expect(screen.getByRole("dialog")).toHaveTextContent("Prepared member");
  rerender(<SettingsTeamWorkspace layout="corbel" members={[{...member,canRemove:false}]} onMemberAction={action}/>);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("button",{name:"Desativar acesso de Prepared member"})).toBeDisabled();
  expect(action).not.toHaveBeenCalled();
});
const account = {
  profile: {
    name: "Private actor",
    email: "actor@example.invalid",
    role: "Owner",
  },
  business: {
    name: "Private business",
    email: "biz@example.invalid",
    currency: "BRL",
    timezone: "UTC",
    locations: [],
  },
  notifications: [],
  tab: "profile" as const,
  palette: "mono" as const,
  colorMode: "light" as const,
  onTabChange: vi.fn(),
};

it("withholds supplied regions and actions in every new blocked workspace", () => {
  render(
    <>
      <AccountSettings
        {...account}
        state="blocked"
        team={<button>Private team action</button>}
      />
      <ProviderCatalog
        state="blocked"
        providers={[
          {
            id: "secret",
            name: "Private provider",
            categoryId: "p",
            description: "Private scope",
            status: "connected",
            actions: ["manage"],
          },
        ]}
        categories={[]}
        query=""
        category="all"
        onCategoryChange={vi.fn()}
        onQueryChange={vi.fn()}
      />
      <BillingOverview
        state="blocked"
        plans={[{ id: "p", name: "Private plan", features: [] }]}
        invoices={[]}
      />
      <HelpCenter
        state="blocked"
        topics={[]}
        articles={[
          {
            id: "a",
            topicId: "t",
            title: "Private article",
            summary: "Private summary",
            body: <span>Private body</span>,
          },
        ]}
        answers={[]}
        query=""
        onQueryChange={vi.fn()}
        onTopicChange={vi.fn()}
        onArticleChange={vi.fn()}
      />
      <FeedbackWorkspace
        state="blocked"
        draft={{ kind: "idea", rating: 5, area: "p", message: "Private draft" }}
        onDraftChange={vi.fn()}
        areas={[]}
        history={[]}
        requests={[]}
        order="top"
        onOrderChange={vi.fn()}
      />
      <CampaignWorkspace
        state="blocked"
        campaigns={[]}
        metrics={[{ id: "p", label: "Private campaign", value: 123 }]}
        filter="all"
        query=""
        onFilterChange={vi.fn()}
        onQueryChange={vi.fn()}
        onSelectionChange={vi.fn()}
      />
      <WorkflowWorkspace
        state="blocked"
        flows={[]}
        metrics={[{ id: "p", label: "Private flow", value: 123 }]}
        filter="all"
        onFilterChange={vi.fn()}
        onSelectionChange={vi.fn()}
      />
    </>
  );
  expect(screen.queryByText(/Private/)).not.toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

it("retains the controlled settings draft and prevents implicit retry after an unknown save", () => {
  const save = vi.fn(),
    edit = vi.fn();
  const { rerender } = render(
    <AccountSettings {...account} dirty onSave={save} onProfileChange={edit} />
  );
  fireEvent.change(screen.getByRole("textbox", { name: "Nome completo" }), {
    target: { value: "Edited actor" },
  });
  expect(edit).toHaveBeenCalledWith("name", "Edited actor");
  rerender(
    <AccountSettings
      {...account}
      profile={{ ...account.profile, name: "Edited actor" }}
      dirty
      saveState="unknown"
      onSave={save}
      onProfileChange={edit}
    />
  );
  expect(screen.getByRole("textbox", { name: "Nome completo" })).toHaveValue(
    "Edited actor"
  );
  expect(
    screen.getByRole("button", { name: "Salvar alterações" })
  ).toBeDisabled();
  fireEvent.submit(document.querySelector("form")!);
  expect(save).not.toHaveBeenCalled();
});

it("does not send incomplete feedback, fabricate votes, or retry an unknown result", () => {
  const send = vi.fn(),
    vote = vi.fn();
  const draft = {
    kind: "idea" as const,
    rating: 5,
    area: "product",
    message: "A useful prepared suggestion",
  };
  const props = {
    draft,
    areas: [{ value: "product", label: "Produto" }],
    onDraftChange: vi.fn(),
    history: [],
    requests: [
      {
        id: "r",
        title: "Prepared request",
        description: "Prepared status",
        votes: null,
        createdAt: 1,
      },
    ],
    order: "top" as const,
    onOrderChange: vi.fn(),
    onSend: send,
    onVote: vote,
  };
  const { rerender } = render(
    <FeedbackWorkspace {...props} draft={{ ...draft, rating: null }} />
  );
  expect(
    screen.getByRole("button", { name: "Enviar feedback" })
  ).toBeDisabled();
  fireEvent.click(
    screen.getByRole("button", { name: "Votar em Prepared request" })
  );
  expect(vote).toHaveBeenCalledExactlyOnceWith("r");
  expect(
    screen.getByRole("button", { name: "Votar em Prepared request" })
  ).toHaveTextContent("—");
  rerender(<FeedbackWorkspace {...props} sendState="unknown" />);
  expect(screen.getByRole("textbox", { name: "Sua mensagem" })).toHaveValue(
    draft.message
  );
  fireEvent.submit(document.querySelector("form")!);
  expect(send).not.toHaveBeenCalled();
});

it("separates workflow node selection from edit and honors supplied test capability", () => {
  const edit = vi.fn(),
    select = vi.fn(),
    action = vi.fn();
  render(
    <WorkflowWorkspace
      flows={[
        {
          id: "f",
          name: "Prepared flow",
          description: "Prepared description",
          enabled: false,
          nodes: [
            {
              id: "n",
              kind: "trigger",
              label: "Prepared trigger",
              editable: true,
            },
          ],
          facts: [],
          runs: [],
          canTest: false,
        },
      ]}
      metrics={[]}
      filter="all"
      onFilterChange={vi.fn()}
      selectedId="f"
      onSelectionChange={vi.fn()}
      onNodeSelect={select}
      onNodeEdit={edit}
      onFlowAction={action}
    />
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Editar etapa Prepared trigger" })
  );
  expect(edit).toHaveBeenCalledExactlyOnceWith("f", "n");
  expect(select).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Executar teste" })).toBeDisabled();
  expect(action).not.toHaveBeenCalled();
});

it("does not turn an unverified connection inventory into a connection count", () => {
  render(<ProviderCatalog providers={[{id:"app",name:"App canônico",categoryId:"product",description:"Leitor configurado; cobertura pendente",status:"unknown",actions:[]}]} categories={[{id:"product",label:"Produto"}]} query="" category="all" onQueryChange={vi.fn()} onCategoryChange={vi.fn()} showConnectionCounts={false} summaryLabel="Inventário da página autorizada" summaryDescription="Configuração não comprova conexão" />);
  expect(screen.getByRole("heading",{name:"Inventário da página autorizada"})).toBeInTheDocument();
  expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  expect(screen.queryByText(/integrações conectadas/)).not.toBeInTheDocument();
  expect(screen.getByText("Conexão não verificada")).toBeInTheDocument();
  expect(screen.getByRole("button",{name:"Gerenciar"})).toBeDisabled();
});
