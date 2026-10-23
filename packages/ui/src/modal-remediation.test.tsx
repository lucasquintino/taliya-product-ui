import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Modal } from "./primitives/modal";
import { TablePagination } from "./components/data-table";

afterEach(cleanup);
describe("Internal exploratory regressions", () => {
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
