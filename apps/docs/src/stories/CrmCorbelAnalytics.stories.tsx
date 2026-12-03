import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AnalyticsDashboard, CommandSearch, CrmProductShell } from "@taliya/crm";
import type { AnalyticsMetric, CommandSearchResult } from "@taliya/crm";
import { Button, InlineAlert, Modal, SegmentedControl, Stack, Toggle, Toolbar } from "@taliya/ui";
import type { ChartPanelDatum, ChartPanelPrimitiveProps } from "@taliya/ui";

const meta={title:"CRM / Corbel / Analytics",parameters:{layout:"fullscreen",docs:{description:{component:"Dashboard e Analytics recuperados do Corbel com dados preparados. Somente fixtures sintéticas: filtros, projeções fornecidas, inspeção, tabelas e CSV da mesma amostra. Nenhuma consulta externa ou pontuação de negócio na biblioteca."}}}} satisfies Meta;
export default meta;
type State=NonNullable<ChartPanelPrimitiveProps["state"]>;
type Point={id:string;label:string;app:number|null;whatsapp:number|null;previousApp:number;previousWhatsapp:number;forecast?:boolean;emphasized?:boolean};
const number=new Intl.NumberFormat("pt-BR");
const pageResults:CommandSearchResult[]=[{id:"overview",label:"Visão geral",group:"Páginas",icon:"home"},{id:"analytics",label:"Análises",group:"Páginas",icon:"barChart"}];
const daily:Point[]=[
  {id:"d1",label:"1 out",app:12,whatsapp:8,previousApp:10,previousWhatsapp:6},
  {id:"d2",label:"5 out",app:18,whatsapp:12,previousApp:15,previousWhatsapp:10},
  {id:"d3",label:"10 out",app:15,whatsapp:11,previousApp:14,previousWhatsapp:8},
  {id:"d4",label:"15 out",app:25,whatsapp:14,previousApp:21,previousWhatsapp:12},
  {id:"d5",label:"20 out",app:20,whatsapp:15,previousApp:17,previousWhatsapp:12},
  {id:"d6",label:"25 out",app:24,whatsapp:16,previousApp:20,previousWhatsapp:14}
];
const months=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const monthlyApp=[80,90,100,94,112,136,128,140,148,185,200,220];
const monthlyWa=[60,65,70,68,80,95,88,94,100,130,140,150];
const previousApp=[62,69,80,76,89,108,100,112,116,144,150,167];
const previousWa=[46,51,57,52,63,72,66,75,79,99,105,116];
const monthly:Point[]=months.map((label,index)=>({id:`m${index+1}`,label,app:monthlyApp[index]!,whatsapp:monthlyWa[index]!,previousApp:previousApp[index]!,previousWhatsapp:previousWa[index]!,forecast:index>=10,emphasized:index===9}));
const aggregate=(values:Array<number|null>)=>values.some(value=>value===null)?null:values.reduce<number>((sum,value)=>sum+value!,0);
const display=(value:number|null)=>value===null?"Indisponível":number.format(value);

function AnalyticsExample({state,missing}:{state:State;missing:boolean}){
  const [mode,setMode]=useState<"analytics"|"overview">("analytics");
  const [period,setPeriod]=useState("30D");
  const [scope,setScope]=useState("all");
  const [year,setYear]=useState("2026");
  const [compare,setCompare]=useState(true);
  const [inspection,setInspection]=useState<{point:ChartPanelDatum;context:string}>();
  const [searchOpen,setSearchOpen]=useState(false);
  const [searchQuery,setSearchQuery]=useState("");
  const activeYear=mode==="overview"?year:"2026";
  const prepared=mode==="overview"?(year==="2026"?monthly:monthly.map(point=>({...point,app:point.previousApp,whatsapp:point.previousWhatsapp,forecast:false}))):period==="7D"?daily.slice(-3):period==="90D"?monthly.slice(7,10):period==="12M"?monthly.slice(0,10):daily;
  const selected=prepared.map((point,index)=>missing&&index===2?{...point,app:null,whatsapp:null}:point);
  const current=(point:Point)=>scope==="app"?point.app:scope==="whatsapp"?point.whatsapp:point.app===null||point.whatsapp===null?null:point.app+point.whatsapp;
  const previous=(point:Point)=>scope==="app"?point.previousApp:scope==="whatsapp"?point.previousWhatsapp:point.previousApp+point.previousWhatsapp;
  const data:ChartPanelDatum[]=selected.map(point=>({id:point.id,label:point.label,value:current(point),comparison:mode==="analytics"&&compare?previous(point):undefined,forecast:point.forecast,emphasized:point.emphasized}));
  const observed=selected.filter(point=>!point.forecast),observedData=data.filter(point=>!point.forecast);
  const total=aggregate(observed.map(current));
  const app=aggregate(observed.map(point=>scope==="whatsapp"?0:point.app)),whatsapp=aggregate(observed.map(point=>scope==="app"?0:point.whatsapp));
  const detail=missing?"Amostra parcial":"Na mesma amostra filtrada";
  const metrics:AnalyticsMetric[]=[
    {id:"total",label:"Interações observadas",value:total ?? "—",formatValue:value=>number.format(value),detail,highlighted:true,visual:{type:mode==="overview"?"bars":"line",data:observedData.slice(mode==="overview"?-3:0)}},
    {id:"app",label:"App",value:app ?? "—",formatValue:value=>number.format(value),detail,visual:{type:"line",data:observed.map(point=>({id:point.id,label:point.label,value:scope==="whatsapp"?0:point.app}))}},
    {id:"whatsapp",label:"WhatsApp",value:whatsapp ?? "—",formatValue:value=>number.format(value),detail,visual:mode==="overview"?{type:"progress",value:whatsapp,target:total}:{type:"line",data:observed.map(point=>({id:point.id,label:point.label,value:scope==="app"?0:point.whatsapp}))}},
    {id:"periods",label:"Períodos disponíveis",value:observedData.filter(point=>point.value!==null).length,detail:"Períodos com informação",visual:{type:mode==="overview"?"equalizer":"line",data:observedData}}
  ];
  if(mode==="analytics")metrics.push({id:"last",label:"Último período",value:observedData[observedData.length-1]?.value ?? "—",formatValue:value=>number.format(value),detail,visual:{type:"line",data:observedData}});
  const scopeOptions=[{value:"all",label:mode==="overview"?"Visão geral":"Todos"},{value:"app",label:"App"},{value:"whatsapp",label:"WhatsApp"}];
  const changeScope=(value:string)=>{setScope(value);setInspection(undefined);};
  const changePeriod=(value:string)=>{setPeriod(value);setInspection(undefined);};
  const changeYear=(value:string)=>{setYear(value);setInspection(undefined);};
  const exportSample=()=>{
    const rows=[["Canal","Janela","Ano","Período","Interações",...(mode==="analytics"&&compare?["Comparação"]:[]),"Tipo"],...data.map(point=>[scope,mode==="overview"?"Ano":period,activeYear,point.label,point.value===null?"Indisponível":String(point.value),...(mode==="analytics"&&compare?[point.comparison==null?"Indisponível":String(point.comparison)]:[]),point.forecast?"Projeção":"Observado"])];
    const csv=rows.map(row=>row.map(cell=>`"${cell.replaceAll('"','""')}"`).join(",")).join("\r\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download=`taliya-analytics-amostra-${scope}-${activeYear}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),0);
  };
  const channels=[{id:"app",label:"App",value:app,detail:"Interações observadas"},{id:"whatsapp",label:"WhatsApp",value:whatsapp,detail:"Interações observadas"}];
  const columns=["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"].map((label,index)=>({id:`day-${index}`,label}));
  const hours=["0h–8h","8h–12h","12h–16h","16h–0h"].map((label,index)=>({id:`hour-${index}`,label}));
  const heat=[[0,0,0,1,1,0,0],[3,4,5,4,5,8,9],[5,5,7,6,9,12,12],[4,4,6,5,8,6,4]];
  return <CrmProductShell appearance="corbel" title={mode==="analytics"?"Análises":"Visão geral"} navItems={[{id:"overview",label:"Visão geral",active:mode==="overview"},{id:"analytics",label:"Análises",active:mode==="analytics"}]} onNavChange={id=>{setMode(id as typeof mode);setInspection(undefined);}} sidebarItems={[{id:"search",label:"Buscar",icon:"search"}]} utilityItems={[{id:"overview",label:"Visão geral",icon:"home"}]} onSidebarSelect={()=>setSearchOpen(true)} onSidebarUtilitySelect={()=>{setMode("overview");setInspection(undefined);}} regions={{browserChrome:false,backButton:false,globalActions:false}} pageHeaderActions={<span>Amostra sintética · nenhuma fonte real conectada</span>}>
    {missing&&state==="ready"?<InlineAlert title="Amostra parcial" tone="warning">Há dados indisponíveis nesta amostra.</InlineAlert>:null}
    <AnalyticsDashboard variant={mode} state={state} metrics={metrics} toolbar={<>
      {mode==="analytics"?<SegmentedControl label="Período" value={period} onChange={changePeriod} options={["7D","30D","90D","12M"].map(value=>({value,label:value}))}/>:null}
      <SegmentedControl label="Canal" value={scope} onChange={changeScope} options={scopeOptions}/>
      {mode==="overview"?<span>{year==="2026"?"Até outubro de 2026":"Ano de 2025"} · amostra</span>:null}
      <Toolbar justify="end" wrap>{mode==="analytics"?<Toggle label="Comparar período" pressed={compare} onPressedChange={value=>{setCompare(value);setInspection(undefined);}}/>:null}<Button variant={mode==="overview"?"primary":"secondary"} leadingIcon="download" disabled={state!=="ready"} onClick={exportSample}>Exportar amostra</Button></Toolbar>
    </>} primary={{title:"Interações no período",value:display(total),subtitle:`${scopeOptions.find(option=>option.value===scope)?.label} · ${mode==="overview"?year:period} · ${data.some(point=>point.forecast)?"projeções identificadas":"observações da amostra"}`,data,variant:mode==="overview"?"bar":"line",formatValue:value=>number.format(value),formatAxisValue:value=>number.format(value),onDatumSelect:point=>setInspection({point,context:`${scope} · ${mode==="overview"?"Ano":period} · ${activeYear}`}),action:mode==="overview"?<SegmentedControl compact label="Ano" value={year} onChange={changeYear} options={[{value:"2025",label:"2025"},{value:"2026",label:"2026"}]}/>:undefined,seriesLabels:mode==="analytics"?{current:"Período atual",comparison:compare?"Período anterior":undefined}:undefined}}
      score={mode==="overview"?{label:"Pontuação fornecida · demonstração",value:86,target:100}:undefined}
      scoreNote={mode==="overview"?{title:"Leitura da amostra",description:"Pontuação recebida do consumidor, sem cálculo de regras na biblioteca."}:undefined}
      scoreAction={mode==="overview"?<Button variant="ghost" size="sm" onClick={()=>{setMode("analytics");setInspection(undefined);}}>Ver análises da amostra</Button>:undefined}
      breakdown={mode==="analytics"?{label:"Participação por canal",data:channels,total,formatValue:value=>number.format(value)}:undefined}
      distribution={{label:"Distribuição por canal",data:channels,total,formatValue:value=>number.format(value)}}
      funnel={mode==="analytics"?{title:"Etapas observadas · amostra separada",subtitle:"Snapshot sintético de etapas, com denominador explícito",data:[{id:"received",label:"Recebidas",value:60},{id:"review",label:"Em análise",value:42},{id:"responded",label:"Respondidas",value:28},{id:"closed",label:"Concluídas",value:12}],onDatumSelect:point=>setInspection({point,context:"Snapshot de 60 conversas de demonstração"})}:undefined}
      ranking={mode==="analytics"?{title:"Interações observadas por canal",data:channels,onDatumSelect:point=>setInspection({point,context:`Canais · ${period} · ${activeYear}`})}:undefined}
      activity={{label:"Atividade por dia e horário · amostra separada",rows:hours,columns,cells:hours.flatMap((row,rowIndex)=>columns.map((column,columnIndex)=>({rowId:row.id,columnId:column.id,value:missing&&rowIndex===1&&columnIndex===2?null:heat[rowIndex]![columnIndex]!})))}}/>
    <Modal open={Boolean(inspection)} onOpenChange={open=>{if(!open)setInspection(undefined);}} title="Inspeção da amostra"><Stack><strong>{inspection?.point.label}</strong><span>Valor: {display(inspection?.point.value??null)}</span><span>{inspection?.point.forecast?"Projeção da amostra":"Observação sintética"}</span><span>{inspection?.context}</span></Stack></Modal>
    <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} query={searchQuery} onQueryChange={setSearchQuery} results={pageResults.filter(item=>item.label.toLocaleLowerCase().includes(searchQuery.toLocaleLowerCase()))} onSelect={item=>{setMode(item.id as typeof mode);setInspection(undefined);}} state={state==="empty"?"ready":state} enableShortcut/>
  </CrmProductShell>;
}
export const Dashboard:StoryObj<{state:State;missing:boolean}>={args:{state:"ready",missing:false},argTypes:{state:{control:"select",options:["ready","loading","empty","blocked","unavailable"]},missing:{control:"boolean"}},render:args=><AnalyticsExample key={args.state} {...args}/>};
