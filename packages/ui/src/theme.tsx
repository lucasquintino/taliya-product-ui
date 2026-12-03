import React, { createContext, useContext, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

type ProductTheme = "light" | "corbel";
export interface ProductAppearance {
  theme: ProductTheme;
  palette?: "mono" | "pastel" | "ocean" | "sage";
  colorMode?: "light" | "dark";
}
const ThemeContext = createContext<ProductAppearance | undefined>(undefined);
export const useProductAppearance = () => useContext(ThemeContext);

/** Keep independently mounted product shells and their portals in the same token scope. */
export function ProductThemeProvider({ children, ...appearance }: ProductAppearance & { children: React.ReactNode }) {
  return <ThemeContext.Provider value={appearance}>{children}</ThemeContext.Provider>;
}

/** Private portal boundary: no document mutation or copied computed styles. */
export function PortalTheme({ children }: { children: React.ReactNode }) {
  const appearance = useContext(ThemeContext);
  return appearance ? <div className="tl-portal-theme" data-taliya-theme={appearance.theme} data-palette={appearance.palette} data-color-mode={appearance.colorMode}>{children}</div> : <>{children}</>;
}

const subscribeToClient = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

/** Internal, hydration-safe body portal; appearance remains scoped to its provider. */
export function ProductPortal({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(subscribeToClient, clientReady, serverReady);
  return mounted ? createPortal(<PortalTheme>{children}</PortalTheme>, document.body) : null;
}
