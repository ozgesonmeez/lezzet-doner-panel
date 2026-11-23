"use client";

import { usePublicLocale } from "@/components/public-site/Locale";
import Image from "next/image";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import styles from "./HomeOrdering.module.css";

const whatsappUrl =
  "https://wa.me/905423941616?text=Merhaba%2C%20sipari%C5%9F%20vermek%20istiyorum";

const mealCards = [
  { name: "Setcard", file: "setcardLogoOriginal.png", width: 8000, height: 4500, size: "h-14" },
  { name: "Ticket Restaurant / Edenred", file: "ticket-restaurant-logo.png", width: 918, height: 267, size: "h-8" },
  { name: "MetropolCard", file: "metropol-logo-new.svg", width: 1454, height: 406, size: "h-8" },
  { name: "Pluxee", file: "plx-logo.svg", width: 112, height: 32, size: "h-8" },
  { name: "MultiNet", file: "multinet.png", width: 149, height: 50, size: "h-8" },
  { name: "TokenFlex", file: "tokenflex.png", width: 99, height: 34, size: "h-8" },
];

function positionOrderPanel(panel: HTMLDivElement) {
  const main = panel.closest("main");
  if (!main) return;
  const mobile = window.matchMedia("(width < 768px)").matches;

  const { top } = panel.getBoundingClientRect();
  const { offsetLeft: left, offsetWidth: width, offsetHeight: height } = panel;
  const spacing = 6;
  const minTop = spacing;
  const mobileBar = main.querySelector("nav.fixed")?.getBoundingClientRect();
  const bottom = mobileBar?.height ? mobileBar.top : window.innerHeight;
  const maxTop = Math.max(minTop, bottom - height - spacing);
  const fit = (y: number) => Math.max(minTop, Math.min(maxTop, y));

  // Only content that intersects the panel's horizontal footprint can be obscured.
  const obstacles = Array.from(
    main.querySelectorAll(mobile
      ? "h1, h2, h3, h4, p, button, a[href], input, select, textarea, [role=region], nav"
      : "footer a"),
  ).flatMap((element) => {
    if (element.closest("[data-whatsapp-order]")) return [];
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.right <= left || rect.left >= left + width ||
        rect.bottom <= minTop || rect.top >= bottom) return [];
    return [{ rect, priority: element.matches("h1, h2, h3, #lezzetler button") }];
  });

  const candidates = [fit(top), minTop, maxTop, ...obstacles.flatMap(({ rect }) => [
    fit(rect.top - height - spacing),
    fit(rect.bottom + spacing),
  ])];
  const overlap = (y: number) => obstacles.reduce((area, { rect, priority }) => {
    const vertical = Math.max(0, Math.min(y + height + spacing, rect.bottom) - Math.max(y - spacing, rect.top));
    const horizontal = Math.min(left + width, rect.right) - Math.max(left, rect.left);
    return area + vertical * horizontal * (priority ? 10 : 1);
  }, 0);

  let bestTop = candidates[0];
  let leastOverlap = overlap(bestTop);
  for (const candidate of candidates.slice(1)) {
    const covered = overlap(candidate);
    if (covered < leastOverlap || (covered === leastOverlap && Math.abs(candidate - top) < Math.abs(bestTop - top))) {
      bestTop = candidate;
      leastOverlap = covered;
    }
  }

  panel.style.setProperty("--whatsapp-panel-offset", `${bestTop - top}px`);
}

export function WhatsAppOrderTab() {
  const { locale } = usePublicLocale();
  const english = locale === "en";
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const tab = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const title = english ? "WhatsApp Orders" : "WhatsApp Sipariş";

  useEffect(() => {
    const tabElement = tab.current;
    const button = trigger.current;
    const footer = tabElement?.closest("main")?.querySelector("footer");
    if (!tabElement || !button || !footer) return;

    let frame = 0;
    let offset = 0;
    function positionTab() {
      frame = 0;
      if (!tabElement || !button || !footer) return;
      const rect = button.getBoundingClientRect();
      const top = rect.top - offset;
      const bottom = top + rect.height;
      const footerRect = footer.getBoundingClientRect();
      const links = footerRect.top < bottom && footerRect.bottom > top
        ? Array.from(footer.querySelectorAll("a"), (link) => link.getBoundingClientRect())
          .filter((link) => link.width && link.height && link.left < rect.right && link.right > rect.left)
        : [];
      const fits = (y: number) => y >= 0 && y + rect.height <= window.innerHeight
        && links.every((link) => y >= link.bottom || y + rect.height <= link.top);
      const candidates = links.flatMap((link) => [link.top - rect.height - 1, link.bottom + 1]);
      const nearest = fits(top) ? top : candidates.filter(fits)
        .sort((a, b) => Math.abs(a - top) - Math.abs(b - top))[0] ?? top;
      offset = nearest - top;
      tabElement.style.setProperty("--whatsapp-tab-offset", `${offset}px`);
    }

    function schedulePosition() {
      if (!frame) frame = requestAnimationFrame(positionTab);
    }

    schedulePosition();
    window.addEventListener("scroll", schedulePosition, { passive: true });
    window.addEventListener("resize", schedulePosition);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedulePosition);
      window.removeEventListener("resize", schedulePosition);
    };
  }, []);

  useLayoutEffect(() => {
    const element = panel.current;
    if (!open || !element) return;
    positionOrderPanel(element);
    return () => {
      element.style.removeProperty("--whatsapp-panel-offset");
    };
  }, [open, locale]);

  useEffect(() => {
    if (!open) return;

    function closeOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !tab.current?.contains(event.target)) setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setOpen(false);
      if (tab.current?.contains(document.activeElement)) {
        trigger.current?.focus({ preventScroll: true });
      }
    }

    function closeOnViewportChange() {
      setOpen(false);
    }

    window.addEventListener("scroll", closeOnViewportChange, { passive: true });
    window.addEventListener("resize", closeOnViewportChange);
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("scroll", closeOnViewportChange);
      window.removeEventListener("resize", closeOnViewportChange);
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div
      ref={tab}
      data-whatsapp-order
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      className={`${styles.whatsAppTab} pointer-events-none fixed bottom-[max(calc(env(safe-area-inset-bottom)+5.25rem),calc(62.5dvh-1.375rem))] left-0 z-[55] flex w-fit max-w-[calc(100vw-1rem)] items-end gap-2`}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={title}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="pointer-events-auto grid h-11 w-6 shrink-0 place-items-center rounded-e-xl border border-l-0 border-[#eadfd2] bg-[#fffaf4] shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#92182e] md:w-10"
      >
        <Image src="/siparis/whatsapp.svg" alt="" width={22} height={22} unoptimized className="size-[18px] md:size-[22px]" />
      </button>

      <div
        ref={panel}
        id={panelId}
        hidden={!open}
        className={`${styles.whatsAppPanel} pointer-events-auto flex w-64 [&[hidden]]:hidden max-w-full items-center justify-between gap-2 rounded-xl border border-[#eadfd2] bg-[#fffaf4] p-2 text-[#2b1d19] shadow-lg md:block md:w-52 md:p-3`}
      >
        <div className="min-w-0 pl-1 md:pl-0">
          <p className="text-xs font-semibold md:text-sm">{title}</p>
          <p className="mt-0.5 text-xs tabular-nums text-[#635047] md:text-sm">0542 394 16 16</p>
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center rounded-md px-2 text-xs md:mt-2 md:text-sm font-semibold text-[#92182e] underline underline-offset-4 hover:bg-[#f7efe7] focus-visible:outline-2 focus-visible:outline-[#92182e]"
        >
          {english ? "Open Chat" : "Sohbeti Aç"}
        </a>
      </div>
    </div>
  );
}

export function HomeMealCards() {
  const { locale } = usePublicLocale();
  const english = locale === "en";

  return (
    <section
      aria-labelledby="yemek-kartlari-baslik"
      className="mt-6 min-w-0 text-center text-[#2c1d18]"
    >
      <h2 id="yemek-kartlari-baslik" className="font-serif text-xl font-semibold sm:text-2xl">
        {english ? "Meal Cards Accepted" : "Yemek Kartları Geçerlidir"}
      </h2>
      <p className="mt-1 text-sm leading-5 text-[#635047]">
        {english
          ? "You can pay with any of our partner meal cards."
          : "Ödemenizi anlaşmalı yemek kartlarıyla kolayca yapabilirsiniz."}
      </p>

      <div
        role="region"
        aria-label={english ? "Accepted meal card logos" : "Geçerli yemek kartı logoları"}
        tabIndex={0}
        className={`${styles.marquee} mt-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#92182e]`}
      >
        <div className={styles.track}>
          <MealCardLogos />
          <MealCardLogos copy />
        </div>
      </div>
    </section>
  );
}

function MealCardLogos({ copy = false }: { copy?: boolean }) {
  return (
    <ul
      aria-hidden={copy || undefined}
      className={copy ? `${styles.group} ${styles.copy}` : styles.group}
    >
      {mealCards.map(({ name, file, width, height, size }) => (
        <li key={name} className="flex h-14 min-w-0 items-center justify-center px-3">
          <Image
            src={`/yemek-kartlari/${file}`}
            alt={copy ? "" : name}
            width={width}
            height={height}
            unoptimized
            loading="eager"
            className={`w-auto max-w-full object-contain ${size}`}
          />
        </li>
      ))}
    </ul>
  );
}
