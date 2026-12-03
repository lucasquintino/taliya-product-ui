import { useState } from "react";
import type { Meta } from "@storybook/react-vite";

import { Button, MetricTile, ProductThemeProvider, Stack } from "@taliya/ui";

import { batch8SourceDescription, PrimitivePage, SourcePanel } from "./PrimitiveStoryUtils";

import { playFirstInteractiveControl } from "./story-play";
const meta: Meta<typeof MetricTile> = {
  title: "Primitives / UI / MetricTile",
  component: MetricTile,
  parameters: { layout: "fullscreen", docs: { description: { component: batch8SourceDescription } } },
  play: playFirstInteractiveControl
};

export default meta;

export function AllStates() {
  const [selected, setSelected] = useState("open");
  return (
    <PrimitivePage>
      <main className="sb-source-page">
        <SourcePanel className="sb-source-panel--batch8-source sb-source-panel--batch8-metrics" number="7" title="Cards de resumo operacional">
          <div className="sb-batch8-metric-grid">
            <MetricTile compact delta="+12 hoje" icon="folder" label="Casos abertos" onSelect={() => setSelected("open")} selected={selected === "open"} tone="positive" value="128" />
            <MetricTile compact delta="+5 hoje" icon="clock" label="Em atraso" tone="negative" value="23" />
            <MetricTile compact delta="+8 vs ontem" icon="calendar" label="Hoje" tone="positive" value="36" />
            <MetricTile compact delta="-3 vs ontem" icon="user" label="Aguardando cliente" tone="warning" value="18" />
            <MetricTile compact delta="+2 vs ontem" icon="shieldCheck" label="SLA em risco" tone="negative" value="7" />
            <MetricTile compact delta="+11 hoje" icon="checkCircle" label="Resolvidas" tone="positive" value="54" />
          </div>
        </SourcePanel>
        <SourcePanel className="sb-source-panel--batch8-source sb-source-panel--batch8-states" number="28" title="Estado operacional">
          <div className="sb-batch8-metric-grid sb-batch8-metric-grid--operational">
            <MetricTile helperText="80% de presenca" label="Presenca recente" progressValue={80} tone="positive" value="8 de 10 aulas" variant="operational" />
            <MetricTile helperText="Situacao estavel" icon="shieldCheck" label="Risco" tone="positive" value="baixo" variant="operational" />
            <MetricTile helperText="07:00" icon="calendar" label="Proxima aula" tone="neutral" value="Qui, 15/05" variant="operational" />
            <MetricTile helperText="Plano Mensal" icon="creditCard" label="Plano" tone="neutral" value="ativo" variant="operational" />
            <MetricTile icon="clipboard" label="Financeiro" tone="warning" value="pagamento pendente" variant="operational" />
          </div>
        </SourcePanel>
      </main>
    </PrimitivePage>
  );
}


export function CorbelCounter() {
  const [value, setValue] = useState<number | null>(24);
  return <ProductThemeProvider theme="corbel"><div data-taliya-theme="corbel" style={{padding:"var(--taliya-space-6)"}}><Stack>
    <MetricTile label="Observações sintéticas" value={value ?? "Indisponível"} helperText="Somente valores fornecidos; sem contador live ou fonte conectada." />
    <Button onClick={() => setValue(48)}>Fornecer48</Button>
    <Button onClick={() => setValue(72)}>Fornecer72</Button>
    <Button onClick={() => setValue(null)}>Fonte indisponível</Button>
    <Button onClick={() => setValue(24)}>Fornecer24</Button>
  </Stack></div></ProductThemeProvider>;
}

// This variant is driven explicitly; the legacy automatic first click would change its initial observation.
CorbelCounter.play = async () => {};
