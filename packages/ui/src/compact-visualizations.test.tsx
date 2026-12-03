import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ActivityHeatmap, DistributionChart, ProgressRing, ScoreGauge } from "./components/compact-visualizations";
afterEach(cleanup);

it("keeps the heatmap scale inside its visible axes and supports keyboard inspection of missing cells without a drilldown request",()=>{
  const select=vi.fn();
  render(<ActivityHeatmap label="Atividade" rows={[{id:"morning",label:"Manhã"}]} columns={[{id:"mon",label:"Seg"},{id:"tue",label:"Ter"}]} cells={[{rowId:"morning",columnId:"mon",value:5},{rowId:"outside",columnId:"mon",value:1000}]} onCellSelect={select}/>);
  expect(screen.getByLabelText("Escala de intensidade")).toHaveTextContent("5");
  expect(screen.getByLabelText("Escala de intensidade")).not.toHaveTextContent("1000");
  const first=screen.getByRole("button",{name:"Manhã · Seg: 5"});
  act(()=>first.focus());
  fireEvent.keyDown(first,{key:"ArrowRight"});
  const missing=screen.getByRole("button",{name:"Manhã · Ter: Indisponível"});
  expect(missing).toHaveFocus();
  fireEvent.click(missing);
  expect(select).not.toHaveBeenCalled();
  fireEvent.click(first);
  expect(select).toHaveBeenCalledExactlyOnceWith({rowId:"morning",columnId:"mon",value:5});
});

it("distinguishes a real zero from an undefined target and retains the actual value beyond the target",()=>{
  const {rerender}=render(<ProgressRing label="Meta" value={0} target={100}/>);
  expect(screen.getByRole("img")).toHaveAccessibleName("Meta: 0 de 100 (0%)");
  rerender(<ProgressRing label="Meta" value={0} target={0}/>);
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  expect(screen.getByText("Dados indisponíveis")).toBeInTheDocument();
  rerender(<ScoreGauge label="Meta" value={120} target={100}/>);
  expect(screen.getByRole("img")).toHaveAccessibleName("Meta: 120 de 100 pontos");
});

it("does not turn a partial category population into a full percentage or manufacture an all-missing zero",()=>{
  const data=[{id:"app",label:"App",value:60},{id:"whatsapp",label:"WhatsApp",value:null}];
  const {rerender}=render(<DistributionChart label="Canais" data={data}/>);
  expect(screen.queryByText("100%")).not.toBeInTheDocument();
  expect(screen.getByText("Total parcial")).toBeInTheDocument();
  rerender(<DistributionChart label="Canais" data={data} total={100}/>);
  expect(screen.getByText("60%")).toBeInTheDocument();
  rerender(<DistributionChart label="Canais" data={[{id:"app",label:"App",value:null}]}/>);
  expect(screen.getByText("Dados indisponíveis")).toBeInTheDocument();
  expect(screen.getByText("—")).toBeInTheDocument();
  expect(screen.queryByText("0")).not.toBeInTheDocument();
});
