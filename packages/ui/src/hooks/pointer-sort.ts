import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { motionTokens } from "@taliya/tokens";

export interface PointerSortMove {
  itemId: string;
  fromListId: string;
  toListId: string;
  beforeId: string | null;
}

const seconds = (key: keyof typeof motionTokens) => parseFloat(motionTokens[key]) / 1000;
const itemSelector = "[data-sort-item]";
const listSelector = "[data-sort-list]";

/** Corbel workspace pointer mechanics, adapted without moving React-owned nodes.
 * Lists/items expose stable data-sort-list/item IDs. Only the ephemeral ghost and
 * placeholder move. The consumer confirms the intent and supplies canonical order.
 */
export function usePointerSort(ref: RefObject<HTMLElement | null>, onMove?: (move: PointerSortMove) => void) {
  // quality: external-sync — pointer capture, transient DOM and tweens have one scoped lifecycle.
  useEffect(() => {
    const root = ref.current;
    if (!root || !onMove) return;
    let candidate: { item: HTMLElement; x: number; y: number; touch: boolean } | null = null;
    let drag: { item: HTMLElement; ghost: HTMLElement; layer: HTMLElement; placeholder: HTMLElement; home: HTMLElement; nextId: string | null; display: string; rect: DOMRect; x: number; y: number; ox: number; oy: number; velocity: number; mx: (value: number) => void; my: (value: number) => void; rotate: (value: number) => void; context: gsap.Context } | null = null;
    let timer = 0;
    let frame = 0;
    let settling = false;
    let suppressClick = false;
    let suppressionTimer = 0;
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const reduced = () => media?.matches ?? true;
    const directItems = (list: HTMLElement) => [...list.querySelectorAll<HTMLElement>(itemSelector)].filter(item => item.closest(listSelector) === list && item !== drag?.item && !item.hidden);
    const clearListeners = () => {
      clearTimeout(timer);
      candidate = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", cancel);
    };
    const clearTargets = () => root.querySelectorAll("[data-sort-over]").forEach(list => list.removeAttribute("data-sort-over"));
    const focusItem = (id: string) => {
      const item = [...root.querySelectorAll<HTMLElement>(itemSelector)].find(item => item.dataset.sortItem === id);
      (item?.matches("button") ? item : item?.querySelector<HTMLElement>("button:not(:disabled)"))?.focus({ preventScroll: true });
    };
    const cleanDrag = () => {
      const current = drag;
      if (!current) return;
      cancelAnimationFrame(frame);
      drag = null;
      current.context.revert();
      current.layer.remove();
      current.placeholder.remove();
      current.item.style.display = current.display;
      root.removeAttribute("data-sorting");
      clearTargets();
    };
    const finish = (cancelled: boolean, immediate = false) => {
      clearListeners();
      if (!drag || settling) return;
      const current = drag;
      settling = true;
      cancelAnimationFrame(frame);
      clearTargets();
      const destination = current.placeholder.closest<HTMLElement>(listSelector);
      const next = current.placeholder.nextElementSibling;
      const nextId = next instanceof HTMLElement ? next.dataset.sortItem ?? null : null;
      const intention = { itemId: current.item.dataset.sortItem!, fromListId: current.home.dataset.sortList!, toListId: destination?.dataset.sortList ?? current.home.dataset.sortList!, beforeId: nextId };
      const changed = intention.fromListId !== intention.toListId || current.nextId !== intention.beforeId;
      const target = cancelled ? current.item.getBoundingClientRect() : current.placeholder.getBoundingClientRect();
      // The hidden original has no rect; a cancelled drag settles at its home placeholder.
      const homeRect = current.home.getBoundingClientRect();
      const end = cancelled ? { left: current.rect.left, top: Math.max(homeRect.top, current.rect.top) } : target;
      const done = () => {
        const id = intention.itemId;
        cleanDrag();
        settling = false;
        if (!cancelled && changed && root.isConnected && current.item.isConnected) onMove(intention);
        requestAnimationFrame(() => { if (root.isConnected) focusItem(id); });
      };
      gsap.killTweensOf(current.ghost);
      if (immediate || reduced()) done();
      else current.context.add(() => gsap.to(current.ghost, { x: end.left - current.rect.left, y: end.top - current.rect.top, scale: 1, rotation: 0, duration: seconds("motion.duration.drag-drop"), ease: motionTokens["motion.ease.page"], onComplete: done }));
    };
    const place = () => {
      if (!drag) return;
      const current = drag;
      const lists = [...root.querySelectorAll<HTMLElement>(listSelector)].filter(list => list.dataset.sortDisabled !== "true");
      const list = lists.sort((a, b) => {
        const distance = (element: HTMLElement) => { const rect = element.getBoundingClientRect(); return Math.max(rect.left - current.x, 0, current.x - rect.right); };
        return distance(a) - distance(b);
      })[0];
      if (!list) return;
      clearTargets();
      list.setAttribute("data-sort-over", "true");
      const before = directItems(list).find(item => { const rect = item.getBoundingClientRect(); return current.y < rect.top + rect.height / 2; }) ?? null;
      if (current.placeholder.parentElement !== list || current.placeholder.nextElementSibling !== before) {
        const items = [...root.querySelectorAll<HTMLElement>(itemSelector)].filter(item => item !== current.item && !item.hidden);
        const rectangles = new Map(items.map(item => [item, item.getBoundingClientRect()]));
        list.insertBefore(current.placeholder, before);
        if (!reduced()) current.context.add(() => {
          items.forEach(item => { gsap.killTweensOf(item, "x,y"); gsap.set(item, { x: 0, y: 0 }); });
          items.forEach(item => { const old = rectangles.get(item)!; const next = item.getBoundingClientRect(); const x = old.left - next.left; const y = old.top - next.top; if (Math.abs(x) >= 0.5 || Math.abs(y) >= 0.5) gsap.fromTo(item, { x, y }, { x: 0, y: 0, duration: seconds("motion.duration.drag-reflow"), ease: motionTokens["motion.ease.page"], clearProps: "transform" }); });
        });
      }
    };
    const tick = () => {
      if (!drag || settling) return;
      drag.velocity *= 0.82;
      drag.rotate(reduced() ? 0 : Math.max(-6, Math.min(8, 1.6 + drag.velocity * 0.5)));
      const scroll = root.querySelector<HTMLElement>("[data-sort-scroll]");
      if (scroll) { const rect = scroll.getBoundingClientRect(); const direction = drag.x < rect.left + 64 ? -1 : +(drag.x > rect.right - 64); scroll.scrollLeft += direction * 12; }
      const direction = drag.y < 90 ? -1 : +(drag.y > innerHeight - 50);
      if (direction) window.scrollBy(0, direction * 12);
      place();
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!candidate || drag || settling) return;
      const { item, x, y } = candidate;
      const home = item.closest<HTMLElement>(listSelector);
      if (!home || home.dataset.sortDisabled === "true") { clearListeners(); return; }
      const rect = item.getBoundingClientRect();
      const placeholder = document.createElement("div");
      placeholder.className = "tl-sort-placeholder";
      placeholder.setAttribute("aria-hidden", "true");
      placeholder.style.height = `${rect.height}px`;
      item.before(placeholder);
      const layer = document.createElement("div");
      layer.className = "tl-sort-layer";
      const theme = root.closest<HTMLElement>("[data-taliya-theme]");
      for (const attribute of ["data-taliya-theme", "data-palette", "data-color-mode"]) { const value = theme?.getAttribute(attribute); if (value) layer.setAttribute(attribute, value); }
      layer.setAttribute("aria-hidden", "true");
      layer.inert = true;
      const ghost = item.cloneNode(true) as HTMLElement;
      ghost.removeAttribute("id");
      ghost.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
      ghost.classList.add("tl-sort-ghost");
      Object.assign(ghost.style, { position: "fixed", left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, margin: "0" });
      layer.append(ghost);
      document.body.append(layer);
      const context = gsap.context(() => {}, layer);
      let mx: (value: number) => void = () => {};
      let my: (value: number) => void = () => {};
      let rotate: (value: number) => void = () => {};
      context.add(() => {
        const follow = (property: "x" | "y" | "rotation", duration: number) => reduced() ? (value: number) => { gsap.set(ghost, { [property]: value }); } : gsap.quickTo(ghost, property, { duration, ease: motionTokens["motion.ease.row"] });
        mx = follow("x", seconds("motion.duration.drag-follow"));
        my = follow("y", seconds("motion.duration.drag-follow"));
        rotate = follow("rotation", seconds("motion.duration.drag-lift"));
      });
      drag = { item, ghost, layer, placeholder, home, nextId: item.nextElementSibling instanceof HTMLElement ? item.nextElementSibling.dataset.sortItem ?? null : null, display: item.style.display, rect, x, y, ox: x - rect.left, oy: y - rect.top, velocity: 0, mx, my, rotate, context };
      item.style.display = "none";
      root.setAttribute("data-sorting", "true");
      suppressClick = true;
      context.add(() => gsap.to(ghost, { scale: parseFloat(motionTokens["motion.scale.drag-lift"]), duration: reduced() ? 0 : seconds("motion.duration.drag-lift"), ease: motionTokens["motion.ease.drag-lift"] }));
      tick();
    };
    function move(event: PointerEvent) {
      if (!candidate || settling) return;
      if (!drag) {
        const distance = Math.hypot(event.clientX - candidate.x, event.clientY - candidate.y);
        if (candidate.touch) { if (distance > 8) clearListeners(); return; }
        if (distance < 5) return;
        start();
      }
      if (!drag) return;
      event.preventDefault();
      const current = drag;
      current.velocity = current.velocity * 0.6 + (event.clientX - current.x) * 0.4;
      current.x = event.clientX; current.y = event.clientY;
      current.mx(current.x - current.ox - current.rect.left);
      current.my(current.y - current.oy - current.rect.top);
      place();
    }
    function release() { finish(false); suppressionTimer = window.setTimeout(() => { suppressClick = false; }, 0); }
    function cancel() { finish(true); suppressClick = false; }
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || drag || settling || !(event.target instanceof Element) || event.target.closest("[data-sort-ignore], input, textarea, select, a")) return;
      const item = event.target.closest<HTMLElement>(itemSelector);
      if (!item || !root.contains(item) || item.dataset.sortDisabled === "true" || item.matches(":disabled, [aria-disabled='true']")) return;
      candidate = { item, x: event.clientX, y: event.clientY, touch: event.pointerType === "touch" };
      if (candidate.touch) timer = window.setTimeout(start, 260);
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", release);
      window.addEventListener("pointercancel", cancel);
    };
    const click = (event: MouseEvent) => { if (suppressClick) { event.preventDefault(); event.stopPropagation(); suppressClick = false; } };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape" && candidate) { event.preventDefault(); event.stopPropagation(); cancel(); } };
    const touch = (event: TouchEvent) => { if (drag) event.preventDefault(); };
    const preference = () => finish(true, true);
    const mutation = new MutationObserver(() => { if (drag && !root.contains(drag.item)) finish(true, true); });
    mutation.observe(root, { childList: true, subtree: true });
    root.addEventListener("pointerdown", down);
    root.addEventListener("click", click, true);
    document.addEventListener("keydown", key, true);
    document.addEventListener("touchmove", touch, { passive: false });
    window.addEventListener("blur", cancel);
    media?.addEventListener("change", preference);
    return () => {
      clearListeners(); clearTimeout(suppressionTimer); cleanDrag();
      mutation.disconnect(); root.removeEventListener("pointerdown", down); root.removeEventListener("click", click, true);
      document.removeEventListener("keydown", key, true); document.removeEventListener("touchmove", touch); window.removeEventListener("blur", cancel);
      media?.removeEventListener("change", preference);
    };
  }, [ref, onMove]);
}
