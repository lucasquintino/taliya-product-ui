import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { KanbanBoard, KanbanColumn, KanbanCard } from "./patterns/shell-kanban";
import { ProductThemeProvider } from "@taliya/ui";

afterEach(cleanup);

it("requests a keyboard-accessible move without changing the caller-owned population", () => {
  const move = vi.fn();
  render(<ProductThemeProvider theme="corbel" palette="sage" colorMode="dark"><KanbanBoard><KanbanColumn columnId="open" title="Aberta"><KanbanCard cardId="a" title="Registro A" onSelect={vi.fn()} onMove={move} moveTargets={[{ id: "open", label: "Aberta", disabled: true }, { id: "review", label: "Revisão" }]} /></KanbanColumn><KanbanColumn columnId="review" title="Revisão" /></KanbanBoard></ProductThemeProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Mover Registro A" }));
  expect(screen.getByRole("menu").closest("[data-palette]")).toHaveAttribute("data-palette", "sage");
  expect(screen.getByRole("menu").closest("[data-component='KanbanBoard']")).toBeNull();
  expect(screen.getByRole("menuitem", { name: "Mover para Aberta" })).toBeDisabled();
  fireEvent.click(screen.getByRole("menuitem", { name: "Mover para Revisão" }));
  expect(move).toHaveBeenCalledExactlyOnceWith("review");
  expect(screen.getByRole("button", { name: "Registro A" }).closest("[data-sort-list]")).toHaveAttribute("data-sort-list", "open");
});

it("does not activate a move or open a disabled record", () => {
  const move = vi.fn();
  const open = vi.fn();
  render(<KanbanCard cardId="a" title="Registro restrito" disabled onSelect={open} onMove={move} moveTargets={[{ id: "review", label: "Revisão" }]} />);
  fireEvent.click(screen.getByRole("button", { name: "Registro restrito" }));
  fireEvent.click(screen.getByRole("button", { name: "Mover Registro restrito" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Mover para Revisão" }));
  expect(move).not.toHaveBeenCalled();
  expect(open).not.toHaveBeenCalled();
});
