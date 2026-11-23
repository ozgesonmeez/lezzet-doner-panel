"use client";

import { usePublicLocale } from "@/components/public-site/Locale";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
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

export function WhatsAppOrderTab() {
  const { locale } = usePublicLocale();
  const english = locale === "en";
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const tab = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const title = english ? "WhatsApp Orders" : "WhatsApp Sipariş";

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

    function closeOnPageScroll() {
      setOpen(false);
    }

    window.addEventListener("scroll", closeOnPageScroll, { passive: true });
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("scroll", closeOnPageScroll);
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div
      ref={tab}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      className="pointer-events-none fixed bottom-[max(calc(env(safe-area-inset-bottom)+5.25rem),35dvh)] left-0 z-[55] flex w-fit max-w-[calc(100vw-1rem)] items-end gap-2 md:bottom-40"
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
        id={panelId}
        hidden={!open}
        className={`${styles.whatsAppPanel} pointer-events-auto w-52 max-w-full rounded-xl border border-[#eadfd2] bg-[#fffaf4] p-3 text-[#2b1d19] shadow-lg`}
      >
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-0.5 text-sm tabular-nums text-[#635047]">0542 394 16 16</p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-[#92182e] underline underline-offset-4 hover:bg-[#f7efe7] focus-visible:outline-2 focus-visible:outline-[#92182e]"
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
