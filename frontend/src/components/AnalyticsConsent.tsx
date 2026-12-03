"use client";

import { useEffect, useState, type ReactNode } from "react";

const preferenceKey = "lezzet-analytics-consent-v1";
type Preference = "accepted" | "rejected" | null;
const maxAge = 180 * 24 * 60 * 60 * 1000;

function readPreference(): Preference {
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey) || "null");
    if (saved?.expiresAt > Date.now()) {
      if (saved.choice === "accepted" || saved.choice === "rejected") {
        return saved.choice;
      }
    }
  } catch {
    // Analytics stays disabled when browser storage is unavailable.
  }
  return null;
}

export default function AnalyticsConsent({
  gaId,
  children,
}: {
  gaId: string;
  children: ReactNode;
}) {
  const [preference, setPreference] = useState<Preference>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function restorePreference() {
      setPreference(readPreference());
      setReady(true);
    }
    function syncPreference(event: StorageEvent) {
      if (event.key === preferenceKey || event.key === null) {
        // A reload also removes any previously loaded Google scripts.
        window.location.reload();
      }
    }
    restorePreference();
    window.addEventListener("storage", syncPreference);
    return () => window.removeEventListener("storage", syncPreference);
  }, []);

  function choose(choice: Exclude<Preference, null>) {
    try {
      localStorage.setItem(
        preferenceKey,
        JSON.stringify({ choice, expiresAt: Date.now() + maxAge }),
      );
    } catch {
      // The choice applies only to this page when it cannot be saved.
    }
    if (choice === "rejected" && preference === "accepted") {
      Object.assign(window, { [`ga-disable-${gaId}`]: true });
      const hostParts = window.location.hostname.split(".");
      for (const cookie of document.cookie.split(";")) {
        const name = cookie.split("=")[0].trim();
        if (name === "_ga" || name.startsWith("_ga_")) {
          document.cookie = `${name}=; Max-Age=0; Path=/`;
          for (let index = 0; index < hostParts.length - 1; index++) {
            const domain = hostParts.slice(index).join(".");
            document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${domain}`;
          }
        }
      }
      window.location.reload();
      return;
    }
    setPreference(choice);
    setShowSettings(false);
  }

  if (!gaId || !ready) return null;

  return (
    <>
      {preference === "accepted" && children}
      {preference === null || showSettings ? (
        <section
          aria-label="Analitik çerez tercihleri"
          className="fixed inset-x-3 bottom-3 z-[10000] mx-auto max-w-lg rounded-xl border border-amber-200 bg-[#fffaf0] p-4 text-sm text-stone-900 shadow-xl"
        >
          <p className="font-semibold">Analitik çerez tercihleri</p>
          <p className="mt-2">
            Ziyaretleri ve sayfa görüntülemelerini ölçmek için izninizle Google
            Analytics kullanıyoruz. Kabul ederseniz kullanım verileriniz Google’a
            gönderilir ve analitik çerezleri kullanılabilir. Reddederek siteyi
            kullanmaya devam edebilirsiniz. Tercihiniz bu tarayıcıda 180 gün saklanır.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => choose("rejected")} className="rounded-lg border border-stone-600 px-4 py-2 font-semibold">
              Reddet
            </button>
            <button type="button" onClick={() => choose("accepted")} className="rounded-lg border border-stone-600 px-4 py-2 font-semibold">
              Kabul et
            </button>
            {preference !== null && (
              <button type="button" onClick={() => setShowSettings(false)} className="rounded-lg px-3 py-2 underline">
                Kapat
              </button>
            )}
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setShowSettings(true)}
          className="fixed bottom-2 left-2 z-[10000] rounded-md border border-stone-300 bg-[#fffaf0] px-2 py-1 text-xs text-stone-900 shadow"
        >
          Çerez tercihleri
        </button>
      )}
    </>
  );
}
