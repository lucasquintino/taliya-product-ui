import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ConversationList } from "./patterns/conversation-list";
import { ConversationThread } from "./patterns/conversation-thread";
import { ContextPanel } from "./patterns/shell-layout-a";

afterEach(cleanup);

it("has no demo fallback in inbox mode and withholds blocked prepared data", () => {
  const { rerender }=render(<><ConversationList layout="inbox"/><ConversationThread layout="inbox" state="empty"/><ContextPanel layout="inbox"/></>);
  expect(screen.queryByText(/Ana Silva/)).not.toBeInTheDocument();
  expect(screen.queryByText(/91234/)).not.toBeInTheDocument();
  rerender(<><ConversationList layout="inbox" state="blocked" rows={[{id:"a",name:"Private person",subject:"Secret",preview:"private message",time:"now",metaLabel:"",statusLabel:""}]}/><ConversationThread layout="inbox" state="blocked" contactName="Private person" messages={[{id:"m",sender:"Private person",body:"Secret",time:"now"}]}/><ContextPanel layout="inbox" state="blocked" title="Private person" facts={[{id:"phone",icon:"phone",label:"Phone",value:"private phone"}]}/></>);
  expect(screen.queryByText(/Private person|Secret|private message|private phone/)).not.toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

it("requests selection and star changes independently without mutating unread or caller selection", () => {
  const select=vi.fn(),star=vi.fn();
  render(<ConversationList layout="inbox" selectedId="a" onConversationSelect={select} onStarChange={star} rows={[{id:"a",name:"Sample",subject:"Subject",preview:"Preview",time:"now",metaLabel:"",statusLabel:"",unread:true}]}/>);
  const open=screen.getByRole("button",{name:"Abrir conversa de Sample"});
  fireEvent.click(open);
  expect(select).toHaveBeenCalledTimes(1);
  expect(open.closest("[data-unread]")).toHaveAttribute("data-unread","true");
  fireEvent.click(screen.getByRole("button",{name:"Favoritar conversa de Sample"}));
  expect(star).toHaveBeenCalledTimes(1);
  expect(select).toHaveBeenCalledTimes(1);
});

it("retains the controlled draft until confirmation, ignores IME and Shift+Enter, and blocks duplicate pending sends", () => {
  const send=vi.fn(),change=vi.fn();
  const props={layout:"inbox" as const,contactName:"Sample",draftValue:"Preserved draft",onDraftChange:change,onSend:send};
  const {rerender}=render(<ConversationThread {...props}/>);
  const field=screen.getByRole("textbox",{name:"Mensagem da conversa"});
  fireEvent.keyDown(field,{key:"Enter",shiftKey:true});
  fireEvent.keyDown(field,{key:"Enter",isComposing:true});
  expect(send).not.toHaveBeenCalled();
  fireEvent.keyDown(field,{key:"Enter"});
  expect(send).toHaveBeenCalledExactlyOnceWith("Preserved draft");
  expect(field).toHaveValue("Preserved draft");
  rerender(<ConversationThread {...props} sending composerError="Resultado desconhecido"/>);
  fireEvent.keyDown(field,{key:"Enter"});
  expect(send).toHaveBeenCalledTimes(1);
  expect(field).toHaveValue("Preserved draft");
  expect(screen.getByRole("button",{name:"Enviando"})).toBeDisabled();
});

it("presents a read-only investigation without composing or send instructions",()=>{
 render(<ConversationThread layout="inbox" contactName="Conta autorizada" showComposer={false}><p>Histórico sob demanda</p></ConversationThread>);
 expect(screen.getByText("Histórico sob demanda")).toBeInTheDocument();
 expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
 expect(screen.queryByText(/Enter para enviar/)).not.toBeInTheDocument();
});

it("keeps investigation controls with their message and hides them when access is blocked",()=>{
 const onInvestigate=vi.fn();
 const props={layout:"inbox" as const,showComposer:false,messagesLeading:<button>Atualizar histórico</button>,messagesTrailing:<span>Fonte autorizada</span>,messages:[{id:"m1",sender:"Prestador",body:"Mensagem privada",time:"10:21",accessibleLabel:"Mensagem 1",details:<button onClick={onInvestigate}>Investigar turno</button>}]};
 const {rerender}=render(<ConversationThread {...props}/>);
 const message=screen.getByRole("article",{name:"Mensagem 1"});
 expect(message).toHaveTextContent("Mensagem privada");
 fireEvent.click(screen.getByRole("button",{name:"Investigar turno"}));
 expect(onInvestigate).toHaveBeenCalledTimes(1);
 expect(screen.getByText("Fonte autorizada")).toBeInTheDocument();
 rerender(<ConversationThread {...props} state="blocked"/>);
 expect(screen.queryByText("Mensagem privada")).not.toBeInTheDocument();
 expect(screen.queryByRole("button",{name:"Investigar turno"})).not.toBeInTheDocument();
 expect(screen.queryByText("Fonte autorizada")).not.toBeInTheDocument();
});

it("presents typing only from supplied state and removes its label when access is blocked", () => {
  const send = vi.fn();
  const props = { layout: "inbox" as const, typing: true, typingLabel: "Contato da amostra digitando", draftValue: "Rascunho preservado", onSend: send };
  const { rerender } = render(<ConversationThread {...props} />);
  expect(screen.getByRole("status")).toHaveTextContent("Contato da amostra digitando");
  expect(screen.getByRole("textbox")).toHaveValue("Rascunho preservado");
  expect(send).not.toHaveBeenCalled();
  rerender(<ConversationThread {...props} state="blocked" />);
  expect(screen.queryByText("Contato da amostra digitando")).not.toBeInTheDocument();
  rerender(<ConversationThread {...props} typing={false} />);
  expect(screen.queryByText("Contato da amostra digitando")).not.toBeInTheDocument();
  expect(send).not.toHaveBeenCalled();
});
