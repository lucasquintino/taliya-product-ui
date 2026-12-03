import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CommandSearch } from "./patterns/global-tools";

afterEach(cleanup);

it("does not expose results or an expanded combobox when search access is blocked", () => {
  render(<CommandSearch open onOpenChange={vi.fn()} query="" onQueryChange={vi.fn()} results={[{ id: "private", label: "Registro protegido", group: "Registros" }]} onSelect={vi.fn()} state="blocked" />);
  expect(screen.queryByText("Registro protegido")).not.toBeInTheDocument();
  expect(screen.getByRole("combobox")).toBeDisabled();
  expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "false");
});
