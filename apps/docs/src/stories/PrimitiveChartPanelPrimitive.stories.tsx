import type { Meta } from "@storybook/react-vite";

import { ChartPanelPrimitive, Chip } from "@taliya/ui";

import { batch6SourceDescription, PrimitivePage, SourceGrid, SourceItem, SourcePanel } from "./PrimitiveStoryUtils";

const meta: Meta<typeof ChartPanelPrimitive> = {
  title: "Primitives / UI / ChartPanelPrimitive",
  component: ChartPanelPrimitive,
  parameters: { layout: "fullscreen", docs: { description: { component: batch6SourceDescription } } }
};

export default meta;

export function AllStates() {
  const series = [34,46,39,58,49,66].map((value,index)=>({label:`Dia ${index+1}`,value,comparison:[25,32,29,40,45,51][index]}));
  const heatmap = [0,2,5,3,8,1,3,0,6,2,8,1,5,3,1,0,7,2,2,4,6,9,0,1,2,4,6,2,1,0].map((value,index)=>({label:`Célula ${index+1}`,value}));
  const ranking = [
    { label: "Sam Frank", value: 92 },
    { label: "Nikki Olaw", value: 74 },
    { label: "Maria Lopes", value: 62 },
    { label: "Joao Silva", value: 48 }
  ];

  return (
    <PrimitivePage>
      <main className="sb-source-page">
        <SourcePanel className="sb-source-panel--batch6-chart" number="12" title="ChartPanelPrimitive">
          <SourceGrid className="sb-source-grid--3">
            <SourceItem label="Line">
              <ChartPanelPrimitive data={series} legend={<Chip tone="info">Conversas · amostra sintética</Chip>} subtitle="Conversas e conversoes" title="Grafico de linha" />
            </SourceItem>
            <SourceItem label="Bars">
              <ChartPanelPrimitive data={series} subtitle="Novos clientes" title="Grafico de barras" variant="bar" />
            </SourceItem>
            <SourceItem label="Funnel">
              <ChartPanelPrimitive data={ranking} subtitle="Visitantes ate clientes" title="Funil" variant="funnel" />
            </SourceItem>
            <SourceItem label="Ranking">
              <ChartPanelPrimitive data={ranking} subtitle="Performance por agente" title="Ranking de agentes" variant="ranking" />
            </SourceItem>
            <SourceItem label="Heatmap">
              <ChartPanelPrimitive data={heatmap} subtitle="Ocupacao por horario · amostra sintética" title="Heatmap de ocupacao" variant="heatmap" />
            </SourceItem>
            <SourceItem label="Loading / empty">
              <div className="sb-batch6-chart-stack">
                <ChartPanelPrimitive loading title="Carregando" />
                <ChartPanelPrimitive empty title="Sem dados" />
              </div>
            </SourceItem>
          </SourceGrid>
        </SourcePanel>
      </main>
    </PrimitivePage>
  );
}
