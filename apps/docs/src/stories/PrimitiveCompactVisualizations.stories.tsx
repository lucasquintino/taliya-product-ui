import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActivityHeatmap, Card, DistributionChart, ProductThemeProvider, ProgressRing, ScoreGauge, Sparkline, Stack } from "@taliya/ui";
import type { ChartPanelPrimitiveProps } from "@taliya/ui";

const meta={title:"Primitives / Corbel / Visualizations",parameters:{layout:"padded",docs:{description:{component:"Corbel db-spark/db-ring/db-gauge/db-donut. Dados sintéticos preparados; sem pontuação de negócio, projeções, serviços ou contadores automáticos."}}}} satisfies Meta;
export default meta;
type State=NonNullable<ChartPanelPrimitiveProps["state"]>;
const states={control:"select" as const,options:["ready","loading","empty","blocked","unavailable"]};
const series=[9,12,11,17,16,21].map((value,index)=>({label:`Dia ${index+1}`,value}));
function Frame({children,inverse=false}:{children:ReactNode;inverse?:boolean}){return <ProductThemeProvider theme="corbel" palette="mono" colorMode="light"><div data-taliya-theme="corbel" data-palette="mono" data-color-mode="light" style={{fontFamily:"var(--taliya-type-font-primary)"}}><Card tone={inverse?"inverse":"default"}><Stack>{children}</Stack></Card></div></ProductThemeProvider>;}

export const Trend:StoryObj<{state:State;missing:boolean}>={args:{state:"ready",missing:false},argTypes:{state:states},render:args=><Frame><strong>Tendência da amostra</strong><Sparkline label="Volume diário da amostra" state={args.state} data={series.map((item,index)=>({...item,value:args.missing&&index===3?null:item.value}))}/></Frame>};
export const Ring:StoryObj<{state:State;value:number;target:number}>={args:{state:"ready",value:77,target:100},argTypes:{state:states},render:args=><Frame><strong>Progresso da amostra</strong><ProgressRing label="Progresso da amostra" {...args}/></Frame>};
export const Gauge:StoryObj<{state:State;value:number;target:number}>={args:{state:"ready",value:86,target:100},argTypes:{state:states},render:args=><Frame inverse><strong>Pontuação preparada pelo consumidor</strong><ScoreGauge label="Pontuação da amostra" variant="inverse" {...args}/></Frame>};
export const Distribution:StoryObj<{state:State;partial:boolean;withTotal:boolean}>={args:{state:"ready",partial:false,withTotal:false},argTypes:{state:states},render:args=><Frame><strong>Distribuição da amostra</strong><DistributionChart label="Origem das conversas da amostra" state={args.state} total={args.withTotal?100:undefined} data={[{id:"app",label:"App",value:60},{id:"whatsapp",label:"WhatsApp",value:args.partial?null:30},{id:"other",label:"Outros",value:10}]}/></Frame>};
export const Heatmap:StoryObj<{state:State;missing:boolean}>={args:{state:"ready",missing:false},argTypes:{state:states},render:args=>{const columns=["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"].map((label,index)=>({id:`day-${index}`,label}));const rows=["0h–8h","8h–12h","12h–16h","16h–0h"].map((label,index)=>({id:`hour-${index}`,label}));const values=[[0,0,0,1,1,0,0],[3,4,5,4,5,8,9],[5,5,7,6,9,12,12],[4,4,6,5,8,6,4]];return <Frame><ActivityHeatmap label="Atividade por dia e horário · amostra" state={args.state} columns={columns} rows={rows} cells={rows.flatMap((row,rowIndex)=>columns.map((column,columnIndex)=>({rowId:row.id,columnId:column.id,value:args.missing&&rowIndex===1&&columnIndex===2?null:values[rowIndex]![columnIndex]!})))}/></Frame>;}};
