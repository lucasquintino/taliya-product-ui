import { useCallback, useRef } from "react";
import { gsap } from "gsap";
import { motionTokens } from "@taliya/tokens";

const duration = (token: keyof typeof motionTokens) => parseFloat(motionTokens[token]) / 1000;

/** Corbel overlay tweens. Radix still owns presence, focus, dismissal and layering. */
export function useOverlayMotion(kind: "modal" | "drawer" | "popover" | "toast" | "selection") {
  const cleanup = useRef<(() => void) | undefined>(undefined);
  return useCallback((node: HTMLElement | null) => {
    cleanup.current?.();
    cleanup.current = undefined;
    if (!node?.closest('[data-taliya-theme="corbel"]') || typeof window.matchMedia !== "function") return;
    const media = gsap.matchMedia();
    media.add({ always: "all", narrow: "(max-width: 560px)", reduce: "(prefers-reduced-motion: reduce)" }, context => {
      const reduced = Boolean(context.conditions?.reduce);
      const mobileModal = kind === "modal" && context.conditions?.narrow && node.dataset.overlayMotion !== "finder";
      const finder = kind === "modal" && node.dataset.overlayMotion === "finder";
      const centered = kind === "modal" && !mobileModal;
      const origin = { xPercent: centered ? -50 : 0, yPercent: centered && !finder ? -50 : 0, x: 0, y: 0, scale: 1, opacity: 1 };
      let entrance: gsap.TweenVars;
      let exit: gsap.TweenVars;
      let enterDuration: number;
      let exitDuration: number;
      let enterEase: string;
      let exitEase: string = motionTokens["motion.ease.page-exit"];
      if (kind === "selection") {
        entrance = exit = { yPercent: parseFloat(motionTokens["motion.offset.selection-y-percent"]), opacity: 0 };
        enterDuration = duration("motion.duration.sheet-enter"); exitDuration = duration("motion.duration.selection-exit");
        enterEase = motionTokens["motion.ease.page"]; exitEase = motionTokens["motion.ease.sheet-exit"];
      } else if (kind === "drawer") {
        entrance = exit = { xPercent: 100 };
        enterDuration = duration("motion.duration.sheet-enter"); exitDuration = duration("motion.duration.sheet-exit");
        enterEase = motionTokens["motion.ease.page"]; exitEase = motionTokens["motion.ease.sheet-exit"];
      } else if (mobileModal) {
        entrance = exit = { yPercent: 100 };
        enterDuration = duration("motion.duration.mobile-modal-enter"); exitDuration = duration("motion.duration.mobile-modal-exit");
        enterEase = motionTokens["motion.ease.page"]; exitEase = motionTokens["motion.ease.sheet-exit"];
      } else if (finder || kind === "popover") {
        entrance = { opacity: 0, y: parseFloat(motionTokens[finder ? "motion.offset.finder-enter-y" : "motion.offset.popover-enter-y"]), scale: parseFloat(motionTokens["motion.scale.finder-enter"]) };
        exit = { opacity: 0, y: parseFloat(motionTokens[finder ? "motion.offset.finder-exit-y" : "motion.offset.popover-exit-y"]), scale: finder ? parseFloat(motionTokens["motion.scale.finder-exit"]) : 1 };
        enterDuration = duration(finder ? "motion.duration.finder-enter" : "motion.duration.popover-enter");
        exitDuration = duration(finder ? "motion.duration.finder-exit" : "motion.duration.popover-exit");
        enterEase = motionTokens["motion.ease.popover-enter"];
      } else if (kind === "toast") {
        entrance = { opacity: 0, y: parseFloat(motionTokens["motion.offset.product-modal-y"]), scale: parseFloat(motionTokens["motion.scale.modal-enter"]) };
        exit = { opacity: 0, y: parseFloat(motionTokens["motion.offset.toast-exit-y"]), scale: parseFloat(motionTokens["motion.scale.product-modal-exit"]) };
        enterDuration = duration("motion.duration.toast-enter"); exitDuration = duration("motion.duration.toast-exit");
        enterEase = motionTokens["motion.ease.toast-enter"];
      } else {
        entrance = { opacity: 0, y: parseFloat(motionTokens["motion.offset.product-modal-y"]), scale: parseFloat(motionTokens["motion.scale.modal-enter"]) };
        exit = { opacity: 0, y: parseFloat(motionTokens["motion.offset.product-modal-exit-y"]), scale: parseFloat(motionTokens["motion.scale.product-modal-exit"]) };
        enterDuration = duration("motion.duration.modal-enter");
        exitDuration = duration("motion.duration.modal-exit");
        enterEase = motionTokens["motion.ease.modal-enter"];
      }
      const animate = (opening: boolean) => context.add(() => {
        gsap.killTweensOf(node);
        if (reduced) {
          gsap.set(node, opening ? { clearProps: "transform,opacity" } : { ...origin, ...exit });
        } else if (opening) gsap.fromTo(node, { ...origin, ...entrance }, { ...origin, duration: enterDuration, ease: enterEase, clearProps: "transform,opacity" });
        else gsap.to(node, { ...origin, ...exit, duration: exitDuration, ease: exitEase });
      });
      if (node.dataset.state === "closed") gsap.set(node, { ...origin, ...exit });
      else animate(true);
      const observer = new MutationObserver(() => animate(node.dataset.state !== "closed"));
      observer.observe(node, { attributes: true, attributeFilter: ["data-state"] });
      return () => observer.disconnect();
    });
    cleanup.current = () => media.revert();
  }, [kind]);
}
