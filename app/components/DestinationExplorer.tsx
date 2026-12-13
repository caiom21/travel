"use client";

import { useMemo, useState } from "react";
import { Destination, DestinationCategory } from "@/app/types/travel";

interface DestinationExplorerProps {
  destinations: Destination[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onCreateTripFromDestination: (destination: Destination) => void;
}

const CATEGORIES: Array<"Todos" | DestinationCategory> = [
  "Todos",
  "Praia",
  "Cultura",
  "Aventura",
  "Gastronomia",
];

type SortOption = "rating" | "budget-asc" | "days-asc";

function formatBrl(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

function DestinationArtwork({ category }: { category: DestinationCategory }) {
  if (category === "Praia") {
    return (
      <svg
        viewBox="0 0 240 120"
        className="h-full w-full opacity-25"
        aria-hidden="true"
      >
        <circle cx="190" cy="34" r="22" fill="white" />
        <path
          d="M0 84 Q40 68 80 84 T160 84 T240 84 L240 120 L0 120 Z"
          fill="white"
        />
        <path
          d="M0 98 Q45 86 90 98 T180 98 T240 98 L240 120 L0 120 Z"
          fill="white"
          opacity="0.6"
        />
      </svg>
    );
  }
  if (category === "Aventura") {
    return (
      <svg
        viewBox="0 0 240 120"
        className="h-full w-full opacity-25"
        aria-hidden="true"
      >
        <path d="M10 120 L74 36 L132 120 Z" fill="white" />
        <path d="M88 120 L158 24 L232 120 Z" fill="white" opacity="0.75" />
        <circle cx="42" cy="30" r="12" fill="white" />
      </svg>
    );
  }
  if (category === "Cultura") {
    return (
      <svg
        viewBox="0 0 240 120"
        className="h-full w-full opacity-25"
        aria-hidden="true"
      >
        <rect x="30" y="56" width="36" height="64" rx="4" fill="white" />
        <path d="M26 56 L48 30 L70 56 Z" fill="white" />
        <rect x="86" y="42" width="52" height="78" rx="4" fill="white" opacity="0.8" />
        <circle cx="112" cy="28" r="14" fill="white" />
        <rect x="156" y="64" width="44" height="56" rx="4" fill="white" opacity="0.7" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 240 120"
      className="h-full w-full opacity-25"
      aria-hidden="true"
    >
      <circle cx="120" cy="70" r="36" fill="white" />
      <circle cx="120" cy="70" r="24" fill="none" stroke="white" strokeWidth="4" />
      <path d="M52 34 L52 104 M44 34 L44 58 M60 34 L60 58" stroke="white" strokeWidth="5" strokeLinecap="round" />
      <path d="M188 34 L188 104" stroke="white" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function DestinationExplorer({
  destinations,
  favorites,
  onToggleFavorite,
  onCreateTripFromDestination,
}: DestinationExplorerProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"Todos" | DestinationCategory>("Todos");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("rating");
  const [activeDestination, setActiveDestination] = useState<Destination | null>(null);

  const filteredDestinations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations
      .filter((d) => {
        if (selectedCategory !== "Todos" && d.category !== selectedCategory) return false;
        if (onlyFavorites && !favorites.includes(d.id)) return false;
        if (!q) return true;
        return (
          d.name.toLowerCase().includes(q) ||
          d.country.toLowerCase().includes(q) ||
          d.region.toLowerCase().includes(q) ||
          d.tagline.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "budget-asc") return a.dailyBudgetBrl - b.dailyBudgetBrl;
        if (sortBy === "days-asc") return a.recommendedDays - b.recommendedDays;
        return b.rating - a.rating;
      });
  }, [destinations, favorites, onlyFavorites, query, selectedCategory, sortBy]);

  return (
    <section className="space-y-6">
      {/* Search & Filters */}
      <div className="rounded-2xl border border-[#e5ddd0] bg-white p-4 shadow-xs dark:border-[#253542] dark:bg-[#141e26] sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#667584]">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z" />
              </svg>
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar destino, país, região ou estilo..."
              className="w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#0f5c5c] focus:ring-2 focus:ring-[#0f5c5c]/15 dark:border-[#253542] dark:bg-[#0d1419]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOnlyFavorites((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                onlyFavorites
                  ? "border-[#e05a47] bg-[#e05a47]/10 text-[#e05a47]"
                  : "border-[#e5ddd0] bg-[#faf8f5] text-[#3d4b58] hover:border-[#d5cbbd] dark:border-[#253542] dark:bg-[#0d1419] dark:text-[#cbd5e1]"
              }`}
            >
              <span>{onlyFavorites ? "♥" : "♡"}</span>
              Favoritos ({favorites.length})
            </button>

            <select
              aria-label="Ordenar destinos"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 text-xs font-semibold text-[#3d4b58] outline-none focus:border-[#0f5c5c] dark:border-[#253542] dark:bg-[#0d1419] dark:text-[#cbd5e1]"
            >
              <option value="rating">Melhor avaliação</option>
              <option value="budget-asc">Menor custo diário</option>
              <option value="days-asc">Menor duração</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#0f5c5c] text-white shadow-xs"
                    : "bg-[#f2ede4] text-[#3d4b58] hover:bg-[#e5ddd0] dark:bg-[#1b2832] dark:text-[#cbd5e1] dark:hover:bg-[#253542]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      {filteredDestinations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d6ccb9] bg-white/70 p-12 text-center dark:border-[#253542] dark:bg-[#141e26]/60">
          <p className="font-display text-lg font-semibold">Nenhum destino encontrado</p>
          <p className="mt-1 text-sm text-[#667584]">
            Tente limpar os filtros ou buscar por outro país ou estilo de viagem.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("Todos");
              setOnlyFavorites(false);
            }}
            className="mt-4 rounded-xl bg-[#0f5c5c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0c4a4a]"
          >
            Restaurar filtros
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDestinations.map((dest) => {
            const isFav = favorites.includes(dest.id);
            return (
              <article
                key={dest.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5ddd0] bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-[#253542] dark:bg-[#141e26]"
              >
                <div className={`relative h-36 bg-gradient-to-br ${dest.gradient} p-4 text-white`}>
                  <div className="pointer-events-none absolute inset-0">
                    <DestinationArtwork category={dest.category} />
                  </div>
                  <div className="relative flex items-start justify-between">
                    <span className="rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-xs">
                      {dest.category} · {dest.region}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(dest.id)}
                      aria-label={isFav ? `Remover ${dest.name} dos favoritos` : `Favoritar ${dest.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-sm transition hover:bg-black/40"
                    >
                      {isFav ? "♥" : "♡"}
                    </button>
                  </div>
                  <div className="relative mt-6">
                    <p className="text-xs font-medium text-white/90">{dest.country}</p>
                    <h3 className="font-display text-xl font-bold leading-tight">{dest.name}</h3>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="text-sm leading-relaxed text-[#3d4b58] dark:text-[#cbd5e1]">
                      {dest.tagline}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#faf8f5] p-2.5 text-center dark:bg-[#0d1419]">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#667584]">Duração</p>
                        <p className="text-xs font-bold">{dest.recommendedDays} dias</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#667584]">Média/dia</p>
                        <p className="text-xs font-bold">{formatBrl(dest.dailyBudgetBrl)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#667584]">Nota</p>
                        <p className="text-xs font-bold">★ {dest.rating.toFixed(1)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveDestination(dest)}
                      className="flex-1 rounded-xl border border-[#e5ddd0] px-3 py-2 text-xs font-semibold transition hover:bg-[#f2ede4] dark:border-[#253542] dark:hover:bg-[#1b2832]"
                    >
                      Ver guia
                    </button>
                    <button
                      type="button"
                      onClick={() => onCreateTripFromDestination(dest)}
                      className="flex-1 rounded-xl bg-[#0f5c5c] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#0c4a4a]"
                    >
                      + Criar roteiro
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Destination Detail Modal */}
      {activeDestination && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dest-modal-title"
          onClick={() => setActiveDestination(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e5ddd0] bg-white shadow-xl dark:border-[#253542] dark:bg-[#141e26]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`relative bg-gradient-to-r ${activeDestination.gradient} p-6 text-white`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/85">
                    {activeDestination.country} · {activeDestination.category}
                  </p>
                  <h2 id="dest-modal-title" className="font-display mt-1 text-2xl font-bold">
                    {activeDestination.name}
                  </h2>
                  <p className="mt-1 text-sm text-white/90">{activeDestination.climate}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveDestination(null)}
                  className="rounded-full bg-black/25 px-3 py-1 text-xs font-semibold hover:bg-black/40"
                >
                  Fechar ✕
                </button>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <p className="text-sm leading-relaxed text-[#3d4b58] dark:text-[#cbd5e1]">
                {activeDestination.description}
              </p>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-[#faf8f5] p-3 dark:bg-[#0d1419]">
                  <p className="text-[11px] text-[#667584]">Melhor época</p>
                  <p className="mt-0.5 text-xs font-semibold">{activeDestination.bestSeason}</p>
                </div>
                <div className="rounded-xl bg-[#faf8f5] p-3 dark:bg-[#0d1419]">
                  <p className="text-[11px] text-[#667584]">Estadia ideal</p>
                  <p className="mt-0.5 text-xs font-semibold">
                    {activeDestination.recommendedDays} dias
                  </p>
                </div>
                <div className="rounded-xl bg-[#faf8f5] p-3 dark:bg-[#0d1419]">
                  <p className="text-[11px] text-[#667584]">Orçamento base</p>
                  <p className="mt-0.5 text-xs font-semibold">
                    {formatBrl(activeDestination.dailyBudgetBrl)} / dia
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#667584]">
                  Imperdíveis do destino
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {activeDestination.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e05a47]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#667584]">
                  Sugestão inicial de roteiro
                </h3>
                <div className="mt-2 space-y-2">
                  {activeDestination.sampleItinerary.map((step, idx) => (
                    <div
                      key={`${step.title}-${idx}`}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#e5ddd0] p-3 dark:border-[#253542]"
                    >
                      <div>
                        <p className="text-[11px] font-semibold text-[#0f5c5c] dark:text-teal-400">
                          Dia {step.day} · {step.time} · {step.category}
                        </p>
                        <p className="text-sm font-semibold">{step.title}</p>
                        <p className="text-xs text-[#667584]">{step.description}</p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold">
                        {formatBrl(step.estimatedCost)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#667584]">
                  Dicas de mala
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#3d4b58] dark:text-[#cbd5e1]">
                  {activeDestination.packingTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-[#e5ddd0] pt-4 dark:border-[#253542]">
                <button
                  type="button"
                  onClick={() => setActiveDestination(null)}
                  className="rounded-xl border border-[#e5ddd0] px-4 py-2 text-xs font-semibold dark:border-[#253542]"
                >
                  Voltar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCreateTripFromDestination(activeDestination);
                    setActiveDestination(null);
                  }}
                  className="rounded-xl bg-[#0f5c5c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0c4a4a]"
                >
                  Criar roteiro com este destino →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
