import type { Meta, StoryObj } from "@storybook/react-vite";

import { KeyValueRow, List, ProductThemeProvider, Stack, Tabs } from "@taliya/ui";

import { PrimitiveMatrix, PrimitivePage, PrimitiveState } from "./PrimitiveStoryUtils";

const meta = {
  title: "Primitives / UI / Tabs"
} satisfies Meta;

export default meta;

type Story = StoryObj;

const tabItems = [
  { value: "resumo", label: "Resumo", content: <p>Resumo operacional</p> },
  { value: "agenda", label: "Agenda", content: <p>Agenda do aluno</p> },
  { value: "historico", label: "Historico", content: <p>Historico recente</p> }
];

export const AllStates: Story = {
  render: () => (
    <PrimitivePage>
      <PrimitiveMatrix>
        <PrimitiveState label="default"><Tabs aria-label="Abas de exemplo" items={tabItems} /></PrimitiveState>
        <PrimitiveState label="selected"><Tabs aria-label="Abas de exemplo" defaultValue="agenda" items={tabItems} /></PrimitiveState>
        <PrimitiveState label="compact"><Tabs aria-label="Abas compactas" compact items={tabItems} /></PrimitiveState>
        <PrimitiveState label="disabled">
          <Tabs
            aria-label="Abas com item desabilitado"
            items={[
              { value: "resumo", label: "Resumo", content: <p>Resumo operacional</p> },
              { value: "agenda", label: "Agenda", content: <p>Agenda do aluno</p>, disabled: true },
              { value: "historico", label: "Historico", content: <p>Historico recente</p> }
            ]}
          />
        </PrimitiveState>
        <PrimitiveState label="external panel"><Tabs aria-label="Abas com painel externo" items={tabItems} showPanel={false} /></PrimitiveState>
      </PrimitiveMatrix>
    </PrimitivePage>
  )
};


/** Drawer-sized content; frame padding is the existing token, not component anatomy. */
export const CorbelNarrow: Story = {
  parameters: {layout:"fullscreen"},
  render:()=> <ProductThemeProvider theme="corbel" palette="mono" colorMode="light"><div data-taliya-theme="corbel" data-palette="mono" data-color-mode="light" style={{padding:"var(--taliya-space-6)"}}>
    <Tabs compact aria-label="Abas de investigação" items={["Resumo","Conversa","Diagnóstico","Qualidade","Auditoria"].map((label,index)=>({value:String(index),label,content:<Stack><p>Lead em acompanhamento; confira conversa, origem e próxima ação antes de continuar.</p><List><KeyValueRow label="Intenção" value="Humano"/><KeyValueRow label="Prazo" value="Sem prazo"/></List></Stack>}))}/>
  </div></ProductThemeProvider>
};
