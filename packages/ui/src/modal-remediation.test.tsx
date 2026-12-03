import { useState } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Modal } from "./primitives/modal";
import { Drawer } from "./primitives/overlays";
import { TablePagination } from "./components/data-table";
import { renderToString } from "react-dom/server";
import { ProductThemeProvider } from "./theme";
import { SelectionBar, Toast } from "./primitives/feedback";

afterEach(cleanup);
describe("Internal exploratory regressions", () => {
  it("runs an optional feedback timer once and cancels it when unmounted", () => {
    vi.useFakeTimers();
    try {
      const close = vi.fn();
      const updatedClose = vi.fn();
      const { rerender, unmount } = render(<Toast title="Aviso temporário" autoDismissMs={100} onClose={close} />);
      act(() => vi.advanceTimersByTime(40));
      rerender(<Toast title="Aviso temporário" autoDismissMs={100} onClose={updatedClose} />);
      act(() => vi.advanceTimersByTime(60));
      expect(updatedClose).toHaveBeenCalledTimes(1);
      expect(close).not.toHaveBeenCalled();
      rerender(<Toast title="Outro aviso" autoDismissMs={200} onClose={updatedClose} />);
      unmount();
      act(() => vi.advanceTimersByTime(300));
      expect(updatedClose).toHaveBeenCalledTimes(1);
    } finally { vi.useRealTimers(); }
  });
  it("defers floating feedback on the server and scopes client portals to their own theme", () => {
    const content = <ProductThemeProvider theme="corbel" palette="sage" colorMode="dark"><Toast placement="floating" title="Aviso de demonstração" /><SelectionBar selectedCount={2} /></ProductThemeProvider>;
    expect(renderToString(content)).toBe("");
    render(content);
    expect(screen.getByText("Aviso de demonstração").closest("[data-color-mode]")).toHaveAttribute("data-color-mode", "dark");
    expect(screen.getByText("2 selecionado(s)").closest("[data-palette]")).toHaveAttribute("data-palette", "sage");
    expect(document.documentElement).not.toHaveAttribute("data-taliya-theme");
  });
  it("returns focus to the record opener when a controlled drawer closes without a Radix trigger", async () => {
    function Example() {
      const [open, setOpen] = useState(false);
      return <><button onClick={() => setOpen(true)}>Abrir registro</button><Drawer open={open} onOpenChange={setOpen} title="Registro sintético">Detalhes</Drawer></>;
    }
    render(<Example />);
    const opener = screen.getByRole("button", { name: "Abrir registro" });
    opener.focus();
    fireEvent.click(opener);
    await screen.findByRole("dialog", { name: "Registro sintético" });
    fireEvent.click(screen.getByRole("button", { name: "Fechar painel" }));
    await waitFor(() => expect(opener).toHaveFocus());
  });
  it("provides a correctly encoded accessible modal description", () => {
    render(<Modal open title="Revisar lead">Conteúdo</Modal>);
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription("Conteúdo de Revisar lead.");
  });
  it("renders fixed page size as text and preserves an actionable selector", () => {
    const { rerender } = render(<TablePagination itemsPerPageValue="10" label="10 nesta página" />);
    expect(screen.queryByRole("button", { name: "Alterar itens por pagina" })).toBeNull();
    rerender(<TablePagination itemsPerPageValue="10" label="10 nesta página" onItemsPerPageClick={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Alterar itens por pagina" })).toBeEnabled();
  });
});
