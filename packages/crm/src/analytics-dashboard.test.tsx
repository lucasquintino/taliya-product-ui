import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { AnalyticsDashboard } from "./patterns/analytics-dashboard";
afterEach(cleanup);

it("withholds every prepared analytics region and toolbar when the caller revokes access",()=>{
  const props={toolbar:<button>Private export</button>,metrics:[{id:"a",label:"Private KPI",value:"123"}],primary:{title:"Private series",data:[{label:"Private date",value:123}]},score:{label:"Private score",value:86,target:100},distribution:{label:"Private distribution",data:[{id:"a",label:"Private category",value:10}]}};
  const {rerender}=render(<AnalyticsDashboard {...props}/>);
  expect(screen.getByRole("button",{name:"Private export"})).toBeInTheDocument();
  rerender(<AnalyticsDashboard {...props} state="blocked"/>);
  expect(screen.getByText("Indicadores bloqueados")).toBeInTheDocument();
  expect(screen.queryByText(/Private/)).not.toBeInTheDocument();
  expect(screen.queryByText("123")).not.toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
