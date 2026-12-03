import { useEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";
import { chartTokens, controlTokens, motionTokens } from "@taliya/tokens";

const seconds = (name: keyof typeof motionTokens) =>
  parseFloat(motionTokens[name]) / 1000;

/** Recovered Corbel SVG draw: presentation only; values and geometry stay caller-owned. */
export function useChartDrawing(
  ref: RefObject<Element | null>,
  signature: string,
  enabled = true,
  kind: "line" | "ring" | "gauge" = "line"
) {
  // quality: external-sync — animate mounted SVG strokes and revert every tween on data change/unmount.
  useEffect(() => {
    const root = ref.current;
    if (!enabled || !root || typeof window.matchMedia !== "function") return;
    const duration = seconds(
      kind === "gauge"
        ? "motion.duration.gauge-draw"
        : kind === "ring"
        ? "motion.duration.ring-draw"
        : "motion.duration.chart-draw"
    );
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const lines = root.querySelectorAll("[data-chart-line]");
        if (lines.length)
          gsap.fromTo(
            lines,
            { strokeDasharray: "100 100", strokeDashoffset: 100 },
            {
              strokeDashoffset: 0,
              duration,
              ease: motionTokens["motion.ease.pill-trail"],
              clearProps: "strokeDasharray,strokeDashoffset",
            }
          );
        for (const stroke of root.querySelectorAll<SVGElement>(
          "[data-chart-progress]"
        )) {
          const value = Number(stroke.dataset.chartProgress);
          if (Number.isFinite(value))
            gsap.fromTo(
              stroke,
              { strokeDasharray: "0 100" },
              {
                strokeDasharray: value + " 100",
                duration,
                ease: motionTokens["motion.ease.pill-trail"],
                clearProps: "strokeDasharray",
              }
            );
        }
        const knob = root.querySelector<SVGElement>("[data-chart-knob]");
        if (knob)
          gsap.fromTo(
            knob,
            {
              rotation: -Number(knob.dataset.chartKnob) * 1.8,
              svgOrigin: "120 125",
            },
            {
              rotation: 0,
              duration,
              ease: motionTokens["motion.ease.pill-trail"],
              clearProps: "transform,transformOrigin",
            }
          );
        const ticks = [
          ...root.querySelectorAll<SVGElement>(".tl-score-gauge__ticks line"),
        ];
        const before = ticks.map((tick) => tick.style.opacity);
        if (ticks.length && knob) {
          const gauge = { value: 0 };
          gsap.to(gauge, {
            value: Number(knob.dataset.chartKnob),
            duration,
            ease: motionTokens["motion.ease.pill-trail"],
            onUpdate: () =>
              ticks.forEach((tick, index) => {
                tick.style.opacity =
                  gauge.value > 0.5 &&
                  index <= Math.round((gauge.value / 100) * (ticks.length - 1))
                    ? chartTokens["chart.gauge.active-opacity"]
                    : chartTokens["chart.gauge.tick-opacity"];
              }),
          });
        }
        return () =>
          ticks.forEach((tick, index) => {
            tick.style.opacity = before[index] ?? "";
          });
      },
      root
    );
    return () => media.revert();
  }, [ref, signature, enabled, kind]);
}

/** Corbel po/fo: presentation follows the caller's ARIA selection, never owns it. */
export function useSelectionIndicator(
  ref: RefObject<HTMLElement | null>,
  enabled = true,
  clip = false,
  axis: "x" | "y" = "x"
) {
  // quality: external-sync — measure the selected DOM element and clean up observers/tweens.
  useEffect(() => {
    const root = ref.current;
    if (
      !enabled ||
      !root?.closest('[data-taliya-theme="corbel"]') ||
      typeof window.matchMedia !== "function"
    )
      return;
    const indicator = root.querySelector<HTMLElement>(
      "[data-selection-indicator]"
    );
    if (!indicator) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const context = gsap.context(() => {}, root);
    const bounds = { left: 0, right: 0 };
    let initialized = false;
    let alive = true;
    let frame = 0;
    const measure = (animate = false) => {
      const selected = root.querySelector<HTMLElement>(
        axis === "y"
          ? 'button[aria-current="true"]'
          : ':scope > button[aria-pressed="true"], :scope > button[aria-current="page"], :scope > button[aria-selected="true"]'
      );
      if (!selected?.offsetWidth) {
        if (axis === "y") initialized = false;
        root.removeAttribute("data-indicator-ready");
        return;
      }
      const duration =
        animate && initialized && !reduced.matches
          ? seconds("motion.duration.pill-trail")
          : 0;
      context.add(() => {
        if (axis === "y") {
          const selectedBounds = selected.getBoundingClientRect();
          const container = root.getBoundingClientRect();
          gsap.to(indicator, {
            y: selectedBounds.top - container.top + root.scrollTop,
            height: selectedBounds.height,
            width: selectedBounds.width,
            duration,
            ease: motionTokens["motion.ease.page"],
            overwrite: true,
          });
          if (!initialized)
            gsap.fromTo(
              indicator,
              { opacity: 0 },
              {
                opacity: 1,
                duration: reduced.matches
                  ? 0
                  : seconds("motion.duration.selection-row-fade"),
              }
            );
          else if (duration)
            gsap.fromTo(
              indicator,
              {
                scaleY: parseFloat(
                  motionTokens["motion.scale.selection-row-enter"]
                ),
              },
              {
                scaleY: 1,
                duration,
                ease: motionTokens["motion.ease.page"],
                overwrite: "auto",
              }
            );
        } else if (clip) {
          const left = selected.offsetLeft;
          const right = root.scrollWidth - left - selected.offsetWidth;
          const forward = left > bounds.left;
          const paint = () =>
            gsap.set(indicator, {
              clipPath: `inset(${selected.offsetTop}px ${bounds.right}px ${
                root.offsetHeight - selected.offsetTop - selected.offsetHeight
              }px ${bounds.left}px round 999px)`,
            });
          gsap.killTweensOf(bounds);
          if (!duration) {
            bounds.left = left;
            bounds.right = right;
            paint();
          } else {
            const lead = seconds("motion.duration.pill-lead");
            gsap.to(bounds, {
              left,
              duration: forward ? duration : lead,
              ease: forward
                ? motionTokens["motion.ease.pill-trail"]
                : motionTokens["motion.ease.row"],
              onUpdate: paint,
            });
            gsap.to(bounds, {
              right,
              duration: forward ? lead : duration,
              ease: forward
                ? motionTokens["motion.ease.row"]
                : motionTokens["motion.ease.pill-trail"],
              onUpdate: paint,
            });
          }
        } else {
          const inset = parseFloat(getComputedStyle(root).paddingLeft) || 0;
          gsap.to(indicator, {
            x: selected.offsetLeft - inset,
            width: selected.offsetWidth,
            duration,
            ease: motionTokens["motion.ease.page"],
            overwrite: true,
          });
        }
      });
      initialized = true;
      root.setAttribute("data-indicator-ready", "true");
    };
    const resize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => measure(false));
    };
    const selection = new MutationObserver(() => measure(true));
    selection.observe(root, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-current", "aria-pressed", "aria-selected"],
      childList: true,
    });
    const observer =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(resize)
        : undefined;
    observer?.observe(root);
    for (const child of root.querySelectorAll(":scope > button"))
      observer?.observe(child);
    reduced.addEventListener("change", resize);
    window.addEventListener("resize", resize);
    document.fonts?.ready.then(() => {
      if (alive) measure(false);
    });
    measure(false);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      selection.disconnect();
      reduced.removeEventListener("change", resize);
      window.removeEventListener("resize", resize);
      context.revert();
      root.removeAttribute("data-indicator-ready");
    };
  }, [ref, enabled, clip, axis]);
}

/** Corbel bi/xi/Si, scoped to the mounted composition with automatic reduced-motion cleanup. */
export function useProductEntrance(
  ref: RefObject<HTMLElement | null>,
  pageKey: string,
  enabled = true,
  onNavigate?: (id: string) => void
) {
  const outgoing = useRef<gsap.core.Tween | null>(null);
  useAppendedInboxMotion(ref, enabled);
  // quality: external-sync — synchronize visual entrance with the mounted page lifecycle.
  useEffect(() => {
    const root = ref.current;
    if (!enabled || !root || typeof window.matchMedia !== "function") return;
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const characters = root.querySelectorAll(
          ".tcrm-corbel-title__character"
        );
        const cards = root.querySelectorAll(
          ".tcrm-corbel-shell__content .tl-card, .tcrm-corbel-shell__content .tcrm-worklist-table, .tcrm-corbel-shell__content .tcrm-kanban-column, .tcrm-corbel-shell__content .tl-chart-panel"
        );
        const rows = root.querySelectorAll("tbody > tr");
        if (characters.length)
          gsap.fromTo(
            characters,
            { yPercent: 110, rotation: 5 },
            {
              yPercent: 0,
              rotation: 0,
              duration: seconds("motion.duration.title-enter"),
              stagger: seconds("motion.stagger.title"),
              ease: motionTokens["motion.ease.title"],
              clearProps: "transform",
            }
          );
        if (cards.length)
          gsap.fromTo(
            cards,
            {
              opacity: 0,
              y: parseFloat(motionTokens["motion.offset.page-y"]),
              scale: parseFloat(motionTokens["motion.scale.page-enter"]),
            },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: seconds("motion.duration.page-enter"),
              stagger: seconds("motion.stagger.card"),
              ease: motionTokens["motion.ease.page"],
              clearProps: "transform,opacity",
            }
          );
        if (rows.length)
          gsap.fromTo(
            rows,
            { opacity: 0, y: parseFloat(motionTokens["motion.offset.row-y"]) },
            {
              opacity: 1,
              y: 0,
              duration: seconds("motion.duration.row-enter"),
              stagger: seconds("motion.stagger.row"),
              ease: motionTokens["motion.ease.row"],
              clearProps: "transform,opacity",
            }
          );
      },
      root
    );
    return () => {
      outgoing.current?.kill();
      const content = root.querySelector(".tcrm-corbel-shell__content");
      if (content) gsap.set(content, { clearProps: "transform,opacity" });
      media.revert();
    };
  }, [ref, pageKey, enabled]);

  // quality: external-sync — decorative source mesh follows visibility and motion preferences.
  useEffect(() => {
    const root = ref.current;
    if (!enabled || !root || typeof window.matchMedia !== "function") return;
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const layers = root.querySelectorAll(".tcrm-corbel-shell__mesh i");
        const tweens = [...layers].map((layer, index) => {
          const key = (["a", "b", "c"] as const)[index];
          if (!key) return undefined;
          return gsap.to(layer, {
            x: motionTokens[`motion.mesh.${key}-x`],
            y: motionTokens[`motion.mesh.${key}-y`],
            scale: parseFloat(motionTokens[`motion.mesh.${key}-scale`]),
            duration: seconds(`motion.mesh.${key}-duration`),
            ease: motionTokens["motion.ease.ambient"],
            yoyo: true,
            repeat: -1,
          });
        });
        const visibility = () =>
          tweens.forEach((tween) => tween?.paused(document.hidden));
        visibility();
        document.addEventListener("visibilitychange", visibility);
        return () =>
          document.removeEventListener("visibilitychange", visibility);
      },
      root
    );
    return () => media.revert();
  }, [ref, enabled]);

  return (id: string) => {
    if (!onNavigate) return;
    const content = ref.current?.querySelector(".tcrm-corbel-shell__content");
    outgoing.current?.kill();
    if (
      !enabled ||
      !content ||
      typeof window.matchMedia !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      onNavigate(id);
      return;
    }
    outgoing.current = gsap.to(content, {
      opacity: 0,
      y: parseFloat(motionTokens["motion.offset.page-exit-y"]),
      duration: seconds("motion.duration.page-exit"),
      ease: motionTokens["motion.ease.page-exit"],
      onComplete: () => {
        onNavigate(id);
        gsap.set(content, { clearProps: "transform,opacity" });
      },
    });
  };
}

/** Internal presentation hook: unknown values break continuity; React owns the accessible final value. */
export function useKnownNumberMotion(
  ref: RefObject<HTMLElement | null>,
  value: number | undefined,
  format: (value: number) => string
) {
  const previous = useRef<number | undefined>(undefined);
  // quality: external-sync — only the decorative number is tweened; no source value is inferred.
  useEffect(() => {
    const node = ref.current;
    const from = previous.current;
    previous.current = value;
    if (
      !node ||
      value === undefined ||
      !node.closest('[data-taliya-theme="corbel"]') ||
      typeof window.matchMedia !== "function"
    )
      return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paint = (number: number) => {
      node.textContent = format(number);
    };
    if (from === undefined || from === value || media.matches) {
      paint(value);
      return;
    }
    const display = { value: from };
    const [mantissa, exponent = "0"] = String(value).split("e");
    const precision = Math.min(
      20,
      Math.max(0, (mantissa!.split(".")[1]?.length ?? 0) - Number(exponent))
    );
    const tween = gsap.to(display, {
      value,
      duration: seconds("motion.duration.counter"),
      ease: motionTokens["motion.ease.row"],
      onUpdate: () => {
        const shown = Number(display.value.toFixed(precision));
        previous.current = shown;
        paint(shown);
      },
      onComplete: () => {
        previous.current = value;
        paint(value);
      },
    });
    const reduce = () => {
      if (media.matches) {
        tween.kill();
        previous.current = value;
        paint(value);
      }
    };
    media.addEventListener("change", reduce);
    return () => {
      tween.kill();
      media.removeEventListener("change", reduce);
    };
  }, [ref, value, format]);
}

/** Append-only source motion. History/prepends/replaced streams never look like a new delivery. */
function useAppendedInboxMotion(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean
) {
  // quality: external-sync — observe only rendered message groups and dispose scoped tweens/listeners.
  useEffect(() => {
    const root = ref.current;
    if (!enabled || !root || typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const streams = new Map<
      HTMLElement,
      { ids: string[]; atBottom: boolean; scroll: () => void }
    >();
    const animated = new Set<HTMLElement>();
    const typing = new Map<HTMLElement, gsap.core.Timeline>();
    const clearTyping = (node: HTMLElement, loop: gsap.core.Timeline) => {
      loop.kill();
      const nodes = [node, ...node.querySelectorAll("i")];
      gsap.killTweensOf(nodes);
      gsap.set(nodes, { clearProps: "transform,transformOrigin,opacity" });
      typing.delete(node);
    };
    const sync = () => {
      for (const [node, loop] of typing)
        if (!root.contains(node) || media.matches) clearTyping(node, loop);
      if (!media.matches)
        for (const node of root.querySelectorAll<HTMLElement>(
          "[data-inbox-typing]"
        )) {
          if (typing.has(node)) continue;
          gsap.fromTo(
            node,
            {
              opacity: 0,
              scale: Number(motionTokens["motion.scale.typing-enter"]),
            },
            {
              opacity: 1,
              scale: 1,
              duration: seconds("motion.duration.typing-enter"),
              ease: motionTokens["motion.ease.typing-enter"],
              transformOrigin: "0% 100%",
              clearProps: "transform,transformOrigin,opacity",
            }
          );
          const loop = gsap.timeline({
            repeat: -1,
            repeatDelay: seconds("motion.delay.typing-cycle"),
          });
          node.querySelectorAll("i").forEach((dot, index) => {
            const start = index * seconds("motion.stagger.typing-dot");
            loop
              .to(
                dot,
                {
                  y: parseFloat(motionTokens["motion.offset.typing-dot-y"]),
                  opacity: 1,
                  duration: seconds("motion.duration.typing-rise"),
                  ease: motionTokens["motion.ease.typing-rise"],
                },
                start
              )
              .to(
                dot,
                {
                  y: 0,
                  opacity: Number(
                    controlTokens["control.inbox.typing-dot-opacity"]
                  ),
                  duration: seconds("motion.duration.typing-fall"),
                  ease: motionTokens["motion.ease.typing-fall"],
                },
                start + seconds("motion.duration.typing-rise")
              );
          });
          typing.set(node, loop);
        }
      for (const group of animated)
        if (!root.contains(group)) {
          gsap.killTweensOf(group);
          gsap.set(group, { clearProps: "transform,transformOrigin,opacity" });
          animated.delete(group);
        }
      for (const [stream, state] of streams)
        if (!root.contains(stream)) {
          stream.removeEventListener("scroll", state.scroll);
          gsap.killTweensOf(stream);
          streams.delete(stream);
        }
      for (const stream of root.querySelectorAll<HTMLElement>(
        ".tcrm-inbox-thread__stream"
      )) {
        if (stream.dataset.motionReady !== "true") {
          const prior = streams.get(stream);
          if (prior) {
            stream.removeEventListener("scroll", prior.scroll);
            streams.delete(stream);
          }
          continue;
        }
        const groups = [
          ...stream.querySelectorAll<HTMLElement>("[data-motion-message-id]"),
        ];
        const ids = groups.map((group) => group.dataset.motionMessageId!);
        const prior = streams.get(stream);
        if (!prior) {
          const state = {
            ids,
            atBottom:
              stream.scrollHeight - stream.clientHeight - stream.scrollTop <= 1,
            scroll: () => {},
          };
          state.scroll = () => {
            state.atBottom =
              stream.scrollHeight - stream.clientHeight - stream.scrollTop <= 1;
          };
          stream.addEventListener("scroll", state.scroll, { passive: true });
          streams.set(stream, state);
          continue;
        }
        const tail = prior.ids.length
          ? ids.indexOf(prior.ids[prior.ids.length - 1]!)
          : -1;
        const appended = !prior.ids.length
          ? groups
          : ids[0] === prior.ids[0] &&
            tail === prior.ids.length - 1 &&
            prior.ids.every((id, index) => ids[index] === id)
          ? groups.slice(tail + 1)
          : [];
        prior.ids = ids;
        if (!appended.length) continue;
        for (const group of appended) {
          if (media.matches) continue;
          const outgoing = group.dataset.motionMessageDirection === "outbound";
          const kind = outgoing ? "send" : "receive";
          animated.add(group);
          gsap.fromTo(
            group,
            {
              opacity: 0,
              scale: Number(motionTokens[`motion.scale.message-${kind}`]),
              x: parseFloat(motionTokens[`motion.offset.message-${kind}-x`]),
              y: parseFloat(motionTokens[`motion.offset.message-${kind}-y`]),
              transformOrigin: outgoing ? "100% 100%" : "0% 100%",
            },
            {
              opacity: 1,
              scale: 1,
              x: 0,
              y: 0,
              duration: seconds(`motion.duration.message-${kind}`),
              ease: motionTokens[`motion.ease.message-${kind}`],
              clearProps: "transform,transformOrigin,opacity",
              onComplete: () => {
                animated.delete(group);
              },
            }
          );
        }
        if (prior.atBottom) {
          gsap.killTweensOf(stream);
          const scrollTop = stream.scrollHeight - stream.clientHeight;
          if (media.matches) stream.scrollTop = scrollTop;
          else
            gsap.to(stream, {
              scrollTop,
              duration: seconds("motion.duration.message-scroll"),
              ease: motionTokens["motion.ease.row"],
              overwrite: true,
            });
        }
      }
    };
    const reduce = () => {
      if (media.matches) {
        for (const [node, loop] of typing) clearTyping(node, loop);
        for (const group of animated) {
          gsap.killTweensOf(group);
          gsap.set(group, { clearProps: "transform,transformOrigin,opacity" });
        }
        animated.clear();
        for (const stream of streams.keys()) gsap.killTweensOf(stream);
      } else sync();
    };
    const observer = new MutationObserver((records) => {
      if (
        records.some(
          (record) =>
            record.target instanceof Element &&
            (record.target.closest(".tcrm-inbox-thread__stream") ||
              [...record.addedNodes, ...record.removedNodes].some(
                (node) =>
                  node instanceof Element &&
                  (node.matches(".tcrm-inbox-thread__stream") ||
                    node.querySelector(".tcrm-inbox-thread__stream"))
              ))
        )
      )
        sync();
    });
    sync();
    observer.observe(root, { childList: true, subtree: true });
    media.addEventListener("change", reduce);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", reduce);
      for (const [node, loop] of typing) clearTyping(node, loop);
      for (const group of animated) {
        gsap.killTweensOf(group);
        gsap.set(group, { clearProps: "transform,transformOrigin,opacity" });
      }
      for (const [stream, state] of streams) {
        gsap.killTweensOf(stream);
        stream.removeEventListener("scroll", state.scroll);
      }
    };
  }, [ref, enabled]);
}
