import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ChartPanelPrimitive } from "./components/calendar-flow-chart";
afterEach(cleanup);

it("inspects stable point identity across focus return and does not dispatch a tooltip button twice on Enter",()=>{
  const select=vi.fn();
  const data=[{id:"a",label:"Primeiro",value:10},{id:"b",label:"Último",value:20}];
  render(<><button>Outro painel</button><ChartPanelPrimitive title="Volume" data={data} onDatumSelect={select}/></>);
  const plot=screen.getByRole("group",{name:/Volume\. Use as setas/});
  act(()=>plot.focus());
  fireEvent.keyDown(plot,{key:"End"});
  expect(screen.getByRole("tooltip")).toHaveTextContent("Último");
  const inspect=screen.getByRole("button",{name:"Inspecionar este ponto"});
  act(()=>inspect.focus());
  fireEvent.keyDown(inspect,{key:"Enter"});
  fireEvent.click(inspect);
  expect(select).toHaveBeenCalledExactlyOnceWith(data[1]);
  act(()=>screen.getByRole("button",{name:"Outro painel"}).focus());
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  act(()=>plot.focus());
  expect(screen.getByRole("tooltip")).toHaveTextContent("Último");
});

it("does not supply demo values and distinguishes zero from missing values in the equivalent table", () => {
  const {rerender}=render(<ChartPanelPrimitive title="Métrica"/>);
  expect(screen.getByText("Sem dados")).toBeInTheDocument();
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
  rerender(<ChartPanelPrimitive title="Métrica" data={[{id:"a",label:"Ausente",value:null},{id:"b",label:"Zero",value:0}]}/>);
  fireEvent.click(screen.getByText("Ver dados",{exact:true}));
  expect(screen.getByRole("rowheader",{name:"Ausente"}).closest("tr")).toHaveTextContent("Indisponível");
  expect(screen.getByRole("rowheader",{name:"Zero"}).closest("tr")).toHaveTextContent("0");
});

it("withholds prepared titles, values and actions after access is blocked", () => {
  render(<ChartPanelPrimitive state="blocked" title="Private account" subtitle="Private period" data={[{label:"Private bucket",value:123}]} action={<button>Private action</button>}/>);
  expect(screen.getByText("Gráfico bloqueado")).toBeInTheDocument();
  expect(screen.queryByText(/Private/)).not.toBeInTheDocument();
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
});
