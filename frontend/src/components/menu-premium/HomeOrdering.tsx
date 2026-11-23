"use client";

import { usePublicLocale } from "@/components/public-site/Locale";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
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

export function WhatsAppOrderLink({ iconOnly = false }: { iconOnly?: boolean }) {
  const { locale } = usePublicLocale();
  const label = locale === "en" ? "Order on WhatsApp" : "WhatsApp'tan Sipariş Ver";

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={iconOnly ? label : undefined}
      className={`inline-flex items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#92182e] ${
        iconOnly
          ? "size-12 self-center border border-[#eadfd2] bg-white"
          : "min-h-11 gap-2 bg-[#92182e] px-4 py-2 text-center text-sm font-semibold text-white hover:bg-[#761426]"
      }`}
    >
      {iconOnly ? (
        <Image src="/siparis/whatsapp.svg" alt="" width={26} height={26} unoptimized />
      ) : (
        <>
          {label}
          <ArrowUpRight aria-hidden="true" size={16} className="shrink-0" />
        </>
      )}
    </a>
  );
}

export function HomeMealCards() {
  const { locale } = usePublicLocale();
  const english = locale === "en";

  return (
    <section
      aria-labelledby="yemek-kartlari-baslik"
      className="col-span-full row-start-2 min-w-0 rounded-2xl border border-[#eadfd2] bg-[#fffaf4] p-4 text-[#2c1d18] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div>
          <h3 id="yemek-kartlari-baslik" className="font-serif text-xl font-semibold sm:text-2xl">
            {english ? "Meal Cards Accepted" : "Yemek Kartları Geçerlidir"}
          </h3>
          <p className="mt-1 text-sm leading-5 text-[#635047]">
            {english
              ? "You can pay with any of our partner meal cards."
              : "Ödemenizi anlaşmalı yemek kartlarıyla kolayca yapabilirsiniz."}
          </p>
        </div>
        <WhatsAppOrderLink />
      </div>

      <div
        role="region"
        aria-label={english ? "Accepted meal card logos" : "Geçerli yemek kartı logoları"}
        tabIndex={0}
        className={`${styles.marquee} mt-4 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#92182e]`}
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
        <li key={name} className="flex h-14 min-w-0 items-center justify-center rounded-xl border border-[#eadfd2] bg-white px-3">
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
