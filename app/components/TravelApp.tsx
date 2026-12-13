"use client";

import { useEffect, useState } from "react";
import { DEFAULT_CHECKLIST, DESTINATIONS, INITIAL_TRIPS } from "@/app/data/destinations";
import { Destination, Trip } from "@/app/types/travel";
import { useStoredState } from "@/app/hooks/useStoredState";
import { DestinationExplorer } from "@/app/components/DestinationExplorer";
import { TripPlanner } from "@/app/components/TripPlanner";
import { PackingChecklist } from "@/app/components/PackingChecklist";

type TabId = "explore" | "planner" | "checklist";

const TRIPS_STORAGE_KEY = "horizonte_trips_v1";
const FAVS_STORAGE_KEY = "horizonte_favorites_v1";
const DEFAULT_FAVORITES = ["lisboa-porto", "fernando-de-noronha"];

export function TravelApp() {
  const [activeTab, setActiveTab] = useState<TabId>("explore");
  const [trips, setTrips] = useStoredState<Trip[]>(TRIPS_STORAGE_KEY, INITIAL_TRIPS);
  const [activeTripId, setActiveTripId] = useState<string>(INITIAL_TRIPS[0].id);
  const [favorites, setFavorites] = useStoredState<string[]>(FAVS_STORAGE_KEY, DEFAULT_FAVORITES);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  function handleToggleFavorite(destId: string) {
    setFavorites((prev) =>
      prev.includes(destId) ? prev.filter((id) => id !== destId) : [...prev, destId]
    );
  }

  function handleCreateTripFromDestination(dest: Destination) {
    const newId = `trip-${dest.id}-${Date.now()}`;
    const newTrip: Trip = {
      id: newId,
      title: `Roteiro ${dest.name}`,
      destinationId: dest.id,
      destinationName: `${dest.name}, ${dest.country}`,
      startDate: "2027-09-10",
      days: dest.recommendedDays,
      travelers: 2,
      budgetTotal: dest.dailyBudgetBrl * dest.recommendedDays * 2,
      notes: `Melhor época: ${dest.bestSeason}. Clima esperado: ${dest.climate}.`,
      items: dest.sampleItinerary.map((step, index) => ({
        id: `${newId}-it-${index}`,
        day: step.day,
        time: step.time,
        title: step.title,
        location: dest.name,
        category: step.category,
        cost: step.estimatedCost,
        completed: false,
      })),
      checklist: [
        ...DEFAULT_CHECKLIST.map((c) => ({ ...c, checked: false })),
        ...dest.packingTips.map((tip, index) => ({
          id: `${newId}-tip-${index}`,
          label: tip,
          group: "Bagagem" as const,
          checked: false,
        })),
      ],
    };

    setTrips((prev) => [newTrip, ...prev]);
    setActiveTripId(newId);
    setActiveTab("planner");
    setToast(`Roteiro "${newTrip.title}" criado com atividades e dicas de mala!`);
  }

  function handleCreateBlankTrip(payload: {
    title: string;
    destinationName: string;
    startDate: string;
    days: number;
    travelers: number;
    budgetTotal: number;
  }) {
    const newId = `trip-custom-${Date.now()}`;
    const newTrip: Trip = {
      id: newId,
      title: payload.title,
      destinationName: payload.destinationName,
      startDate: payload.startDate,
      days: payload.days,
      travelers: payload.travelers,
      budgetTotal: payload.budgetTotal,
      notes: "",
      items: [],
      checklist: DEFAULT_CHECKLIST.map((c) => ({ ...c, checked: false })),
    };
    setTrips((prev) => [newTrip, ...prev]);
    setActiveTripId(newId);
    setToast(`Viagem "${payload.title}" criada!`);
  }

  function handleUpdateTrip(updated: Trip) {
    setTrips((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  function handleDeleteTrip(tripId: string) {
    setTrips((prev) => {
      const next = prev.filter((t) => t.id !== tripId);
      if (activeTripId === tripId && next[0]) {
        setActiveTripId(next[0].id);
      }
      return next;
    });
    setToast("Roteiro removido.");
  }

  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0] ?? null;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Header */}
      <header className="border-b border-[#e5ddd0] bg-gradient-to-br from-[#0f5c5c] via-[#134e5e] to-[#1a3344] text-white dark:border-[#253542]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                <span aria-hidden="true">✈</span>
                <span>Horizonte Viagens</span>
              </div>
              <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Planeje sua próxima jornada sem planilhas
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85">
                Explore destinos curados, monte roteiros dia a dia com estimativa de custos e
                acompanhe seu checklist de documentos e bagagem em um só lugar.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-2xl bg-white/10 p-3.5 text-center backdrop-blur-xs">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/75">Destinos</p>
                <p className="font-display text-xl font-bold">{DESTINATIONS.length}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/75">Roteiros</p>
                <p className="font-display text-xl font-bold">{trips.length}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/75">Favoritos</p>
                <p className="font-display text-xl font-bold">{favorites.length}</p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="mt-7 flex flex-wrap gap-2" aria-label="Seções do aplicativo">
            <button
              type="button"
              onClick={() => setActiveTab("explore")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === "explore"
                  ? "bg-white text-[#0f5c5c] shadow-sm"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              Explorar Destinos
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("planner")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === "planner"
                  ? "bg-white text-[#0f5c5c] shadow-sm"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              Meu Roteiro & Orçamento ({trips.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("checklist")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === "checklist"
                  ? "bg-white text-[#0f5c5c] shadow-sm"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              Checklist de Bagagem
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
        {toast && (
          <div
            role="status"
            className="mb-5 flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-semibold text-teal-900 dark:border-teal-900 dark:bg-teal-950/60 dark:text-teal-200"
          >
            <span>{toast}</span>
            <button type="button" onClick={() => setToast(null)} className="ml-4 opacity-70">
              ✕
            </button>
          </div>
        )}

        {activeTab === "explore" && (
          <DestinationExplorer
            destinations={DESTINATIONS}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onCreateTripFromDestination={handleCreateTripFromDestination}
          />
        )}

        {activeTab === "planner" && (
          <TripPlanner
            trips={trips}
            activeTripId={activeTripId}
            onSelectTrip={setActiveTripId}
            onCreateBlankTrip={handleCreateBlankTrip}
            onDeleteTrip={handleDeleteTrip}
            onUpdateTrip={handleUpdateTrip}
          />
        )}

        {activeTab === "checklist" && (
          <PackingChecklist trip={activeTrip} onUpdateTrip={handleUpdateTrip} />
        )}
      </main>

      <footer className="border-t border-[#e5ddd0] py-5 text-center text-xs text-[#667584] dark:border-[#253542]">
        Horizonte · Planejador de Viagens · Seus roteiros são salvos automaticamente neste navegador.
      </footer>
    </div>
  );
}
