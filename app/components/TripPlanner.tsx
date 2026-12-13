"use client";

import { useMemo, useState } from "react";
import { ActivityCategory, ItineraryItem, Trip } from "@/app/types/travel";

interface TripPlannerProps {
  trips: Trip[];
  activeTripId: string;
  onSelectTrip: (tripId: string) => void;
  onCreateBlankTrip: (payload: {
    title: string;
    destinationName: string;
    startDate: string;
    days: number;
    travelers: number;
    budgetTotal: number;
  }) => void;
  onDeleteTrip: (tripId: string) => void;
  onUpdateTrip: (trip: Trip) => void;
}

const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  "Passeio",
  "Hospedagem",
  "Transporte",
  "Gastronomia",
];

const CATEGORY_COLORS: Record<ActivityCategory, string> = {
  Hospedagem: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300",
  Transporte: "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
  Passeio: "bg-teal-100 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300",
  Gastronomia: "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300",
};

function formatBrl(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

export function TripPlanner({
  trips,
  activeTripId,
  onSelectTrip,
  onCreateBlankTrip,
  onDeleteTrip,
  onUpdateTrip,
}: TripPlannerProps) {
  const activeTrip = trips.find((t) => t.id === activeTripId) ?? trips[0] ?? null;

  const [selectedDay, setSelectedDay] = useState<number | "all">("all");
  const [showNewTripModal, setShowNewTripModal] = useState(false);

  // New activity form state
  const [actDay, setActDay] = useState(1);
  const [actTime, setActTime] = useState("09:00");
  const [actTitle, setActTitle] = useState("");
  const [actLocation, setActLocation] = useState("");
  const [actCategory, setActCategory] = useState<ActivityCategory>("Passeio");
  const [actCost, setActCost] = useState("");

  // New trip form state
  const [newTitle, setNewTitle] = useState("");
  const [newDest, setNewDest] = useState("");
  const [newStartDate, setNewStartDate] = useState("2027-06-15");
  const [newDays, setNewDays] = useState(5);
  const [newTravelers, setNewTravelers] = useState(2);
  const [newBudget, setNewBudget] = useState(6000);

  const budgetSummary = useMemo(() => {
    if (!activeTrip) {
      return {
        spent: 0,
        remaining: 0,
        pct: 0,
        byCategory: {} as Record<ActivityCategory, number>,
      };
    }

    const byCategory: Record<ActivityCategory, number> = {
      Hospedagem: 0,
      Transporte: 0,
      Passeio: 0,
      Gastronomia: 0,
    };

    let spent = 0;
    for (const item of activeTrip.items) {
      spent += item.cost;
      byCategory[item.category] += item.cost;
    }

    const remaining = activeTrip.budgetTotal - spent;
    const pct =
      activeTrip.budgetTotal > 0
        ? Math.min(100, Math.round((spent / activeTrip.budgetTotal) * 100))
        : 0;

    return { spent, remaining, pct, byCategory };
  }, [activeTrip]);

  const visibleItems = useMemo(() => {
    if (!activeTrip) return [];
    const list =
      selectedDay === "all"
        ? activeTrip.items
        : activeTrip.items.filter((i) => i.day === selectedDay);

    return [...list].sort((a, b) => {
      if (a.day !== b.day) return a.day - b.day;
      return a.time.localeCompare(b.time);
    });
  }, [activeTrip, selectedDay]);

  function handleAddActivity(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTrip || !actTitle.trim()) return;

    const newItem: ItineraryItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      day: Math.min(Math.max(1, actDay), activeTrip.days),
      time: actTime || "09:00",
      title: actTitle.trim(),
      location: actLocation.trim() || activeTrip.destinationName,
      category: actCategory,
      cost: Math.max(0, Number(actCost) || 0),
      completed: false,
    };

    onUpdateTrip({
      ...activeTrip,
      items: [...activeTrip.items, newItem],
    });

    setActTitle("");
    setActLocation("");
    setActCost("");
  }

  function handleToggleItem(itemId: string) {
    if (!activeTrip) return;
    onUpdateTrip({
      ...activeTrip,
      items: activeTrip.items.map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      ),
    });
  }

  function handleDeleteItem(itemId: string) {
    if (!activeTrip) return;
    onUpdateTrip({
      ...activeTrip,
      items: activeTrip.items.filter((item) => item.id !== itemId),
    });
  }

  function handleCreateTripSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newDest.trim()) return;

    onCreateBlankTrip({
      title: newTitle.trim(),
      destinationName: newDest.trim(),
      startDate: newStartDate,
      days: Math.max(1, newDays),
      travelers: Math.max(1, newTravelers),
      budgetTotal: Math.max(0, newBudget),
    });

    setNewTitle("");
    setNewDest("");
    setShowNewTripModal(false);
    setSelectedDay("all");
  }

  if (!activeTrip) {
    return (
      <div className="rounded-2xl border border-dashed border-[#d6ccb9] bg-white p-10 text-center dark:border-[#253542] dark:bg-[#141e26]">
        <h2 className="font-display text-xl font-bold">Você ainda não tem roteiros</h2>
        <p className="mt-1 text-sm text-[#667584]">
          Crie sua primeira viagem ou escolha um destino na aba Explorar.
        </p>
        <button
          type="button"
          onClick={() => setShowNewTripModal(true)}
          className="mt-4 rounded-xl bg-[#0f5c5c] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0c4a4a]"
        >
          + Nova viagem
        </button>
      </div>
    );
  }

  const dayTabs = Array.from({ length: activeTrip.days }, (_, idx) => idx + 1);
  const completedCount = activeTrip.items.filter((i) => i.completed).length;

  return (
    <section className="space-y-6">
      {/* Trip Selector Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e5ddd0] bg-white p-4 shadow-xs dark:border-[#253542] dark:bg-[#141e26] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {trips.map((trip) => {
            const isActive = trip.id === activeTrip.id;
            return (
              <button
                key={trip.id}
                type="button"
                onClick={() => {
                  onSelectTrip(trip.id);
                  setSelectedDay("all");
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "bg-[#0f5c5c] text-white shadow-xs"
                    : "bg-[#f2ede4] text-[#3d4b58] hover:bg-[#e5ddd0] dark:bg-[#1b2832] dark:text-[#cbd5e1]"
                }`}
              >
                {trip.title}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNewTripModal(true)}
            className="rounded-xl bg-[#e05a47] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#cc4b39]"
          >
            + Nova viagem
          </button>
          {trips.length > 1 && (
            <button
              type="button"
              onClick={() => onDeleteTrip(activeTrip.id)}
              className="rounded-xl border border-[#e5ddd0] px-3 py-2 text-xs font-semibold text-[#667584] transition hover:border-rose-300 hover:text-rose-600 dark:border-[#253542]"
            >
              Excluir
            </button>
          )}
        </div>
      </div>

      {/* Trip Overview + Budget Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 columns: Itinerary */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-2xl border border-[#e5ddd0] bg-white p-5 shadow-xs dark:border-[#253542] dark:bg-[#141e26]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0f5c5c] dark:text-teal-400">
                  {activeTrip.destinationName}
                </p>
                <h2 className="font-display mt-0.5 text-2xl font-bold">{activeTrip.title}</h2>
                <p className="mt-1 text-xs text-[#667584]">
                  Início em {new Date(`${activeTrip.startDate}T12:00:00`).toLocaleDateString("pt-BR")} ·{" "}
                  {activeTrip.days} dias · {activeTrip.travelers}{" "}
                  {activeTrip.travelers === 1 ? "viajante" : "viajantes"} ·{" "}
                  {completedCount}/{activeTrip.items.length} atividades concluídas
                </p>
              </div>
            </div>

            {/* Day filter pills */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedDay("all")}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  selectedDay === "all"
                    ? "bg-[#141c24] text-white dark:bg-white dark:text-[#141c24]"
                    : "bg-[#f2ede4] text-[#3d4b58] dark:bg-[#1b2832] dark:text-[#cbd5e1]"
                }`}
              >
                Todos os dias
              </button>
              {dayTabs.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    setSelectedDay(day);
                    setActDay(day);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    selectedDay === day
                      ? "bg-[#141c24] text-white dark:bg-white dark:text-[#141c24]"
                      : "bg-[#f2ede4] text-[#3d4b58] dark:bg-[#1b2832] dark:text-[#cbd5e1]"
                  }`}
                >
                  Dia {day}
                </button>
              ))}
            </div>

            {/* Activity list */}
            <div className="mt-5 space-y-2.5">
              {visibleItems.length === 0 ? (
                <p className="rounded-xl bg-[#faf8f5] p-6 text-center text-sm text-[#667584] dark:bg-[#0d1419]">
                  Nenhuma atividade planejada para este filtro ainda. Adicione uma abaixo!
                </p>
              ) : (
                visibleItems.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition ${
                      item.completed
                        ? "border-[#e5ddd0]/70 bg-[#faf8f5]/70 opacity-75 dark:border-[#253542]/70 dark:bg-[#0d1419]/60"
                        : "border-[#e5ddd0] bg-white dark:border-[#253542] dark:bg-[#141e26]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => handleToggleItem(item.id)}
                        aria-label={`Marcar ${item.title} como concluída`}
                        className="mt-1 h-4 w-4 rounded border-[#d6ccb9] accent-[#0f5c5c]"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#0f5c5c] dark:text-teal-400">
                            Dia {item.day} · {item.time}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${CATEGORY_COLORS[item.category]}`}
                          >
                            {item.category}
                          </span>
                        </div>
                        <p
                          className={`mt-1 text-sm font-semibold ${
                            item.completed ? "line-through" : ""
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="text-xs text-[#667584]">{item.location}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold">
                        {formatBrl(item.cost)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        aria-label={`Remover ${item.title}`}
                        className="text-xs text-[#667584] hover:text-rose-600"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Add Activity Form */}
          <form
            onSubmit={handleAddActivity}
            className="rounded-2xl border border-[#e5ddd0] bg-white p-5 shadow-xs dark:border-[#253542] dark:bg-[#141e26]"
          >
            <h3 className="font-display text-base font-bold">Adicionar atividade ao roteiro</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-6">
              <div className="sm:col-span-1">
                <label className="block text-[11px] font-semibold text-[#667584]">Dia</label>
                <select
                  value={actDay}
                  onChange={(e) => setActDay(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-2.5 py-2 text-xs outline-none dark:border-[#253542] dark:bg-[#0d1419]"
                >
                  {dayTabs.map((d) => (
                    <option key={d} value={d}>
                      Dia {d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-1">
                <label className="block text-[11px] font-semibold text-[#667584]">Hora</label>
                <input
                  type="time"
                  value={actTime}
                  onChange={(e) => setActTime(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-2.5 py-2 text-xs outline-none dark:border-[#253542] dark:bg-[#0d1419]"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-semibold text-[#667584]">Atividade</label>
                <input
                  type="text"
                  required
                  value={actTitle}
                  onChange={(e) => setActTitle(e.target.value)}
                  placeholder="Ex: Passeio de barco ao entardecer"
                  className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 text-xs outline-none focus:border-[#0f5c5c] dark:border-[#253542] dark:bg-[#0d1419]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#667584]">Local</label>
                <input
                  type="text"
                  value={actLocation}
                  onChange={(e) => setActLocation(e.target.value)}
                  placeholder="Bairro, praia ou endereço"
                  className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 text-xs outline-none focus:border-[#0f5c5c] dark:border-[#253542] dark:bg-[#0d1419]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#667584]">Categoria</label>
                <select
                  value={actCategory}
                  onChange={(e) => setActCategory(e.target.value as ActivityCategory)}
                  className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-2.5 py-2 text-xs outline-none dark:border-[#253542] dark:bg-[#0d1419]"
                >
                  {ACTIVITY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#667584]">
                  Custo est. (R$)
                </label>
                <input
                  type="number"
                  min={0}
                  value={actCost}
                  onChange={(e) => setActCost(e.target.value)}
                  placeholder="0"
                  className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 text-xs outline-none focus:border-[#0f5c5c] dark:border-[#253542] dark:bg-[#0d1419]"
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-[#0f5c5c] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0c4a4a]"
              >
                + Adicionar ao Dia {actDay}
              </button>
            </div>
          </form>
        </div>

        {/* Right column: Budget & Notes */}
        <aside className="space-y-5">
          <div className="rounded-2xl border border-[#e5ddd0] bg-white p-5 shadow-xs dark:border-[#253542] dark:bg-[#141e26]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Orçamento</h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  budgetSummary.remaining >= 0
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                    : "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300"
                }`}
              >
                {budgetSummary.pct}% alocado
              </span>
            </div>

            <div className="mt-4 space-y-1">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-[#667584]">Total planejado</span>
                <span className="font-mono text-lg font-bold">
                  {formatBrl(budgetSummary.spent)}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#f2ede4] dark:bg-[#1b2832]">
                <div
                  className={`h-full rounded-full transition-all ${
                    budgetSummary.remaining >= 0 ? "bg-[#0f5c5c]" : "bg-[#e05a47]"
                  }`}
                  style={{ width: `${budgetSummary.pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-[#667584]">
                  Teto: {formatBrl(activeTrip.budgetTotal)}
                </span>
                <span
                  className={`font-semibold ${
                    budgetSummary.remaining >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600"
                  }`}
                >
                  {budgetSummary.remaining >= 0
                    ? `Folga: ${formatBrl(budgetSummary.remaining)}`
                    : `Excedido em ${formatBrl(Math.abs(budgetSummary.remaining))}`}
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#faf8f5] p-3 text-center dark:bg-[#0d1419]">
              <div>
                <p className="text-[10px] uppercase text-[#667584]">Por viajante</p>
                <p className="font-mono text-xs font-bold">
                  {formatBrl(Math.round(budgetSummary.spent / activeTrip.travelers))}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-[#667584]">Média por dia</p>
                <p className="font-mono text-xs font-bold">
                  {formatBrl(Math.round(budgetSummary.spent / activeTrip.days))}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-[#e5ddd0] pt-4 dark:border-[#253542]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#667584]">
                Por categoria
              </p>
              {ACTIVITY_CATEGORIES.map((cat) => (
                <div key={cat} className="flex items-center justify-between text-xs">
                  <span className="text-[#3d4b58] dark:text-[#cbd5e1]">{cat}</span>
                  <span className="font-mono font-semibold">
                    {formatBrl(budgetSummary.byCategory[cat] ?? 0)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-[#e5ddd0] pt-4 dark:border-[#253542]">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#667584]">
                Ajustar teto (R$)
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={activeTrip.budgetTotal}
                onChange={(e) =>
                  onUpdateTrip({
                    ...activeTrip,
                    budgetTotal: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 font-mono text-xs outline-none focus:border-[#0f5c5c] dark:border-[#253542] dark:bg-[#0d1419]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e5ddd0] bg-white p-5 shadow-xs dark:border-[#253542] dark:bg-[#141e26]">
            <label
              htmlFor="trip-notes"
              className="font-display block text-base font-bold"
            >
              Notas da viagem
            </label>
            <textarea
              id="trip-notes"
              rows={4}
              value={activeTrip.notes}
              onChange={(e) =>
                onUpdateTrip({
                  ...activeTrip,
                  notes: e.target.value,
                })
              }
              placeholder="Códigos de reserva, voos, contatos de guia..."
              className="mt-2 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] p-3 text-xs leading-relaxed outline-none focus:border-[#0f5c5c] dark:border-[#253542] dark:bg-[#0d1419]"
            />
          </div>
        </aside>
      </div>

      {/* Create Blank Trip Modal */}
      {showNewTripModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowNewTripModal(false)}
        >
          <form
            onSubmit={handleCreateTripSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#e5ddd0] bg-white p-6 shadow-xl dark:border-[#253542] dark:bg-[#141e26]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">Nova viagem</h3>
              <button
                type="button"
                onClick={() => setShowNewTripModal(false)}
                className="text-xs text-[#667584] hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#667584]">
                Nome do roteiro
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ex: Férias no Atacama"
                className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 text-sm outline-none focus:border-[#0f5c5c] dark:border-[#253542] dark:bg-[#0d1419]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#667584]">Destino</label>
              <input
                type="text"
                required
                value={newDest}
                onChange={(e) => setNewDest(e.target.value)}
                placeholder="Ex: San Pedro de Atacama, Chile"
                className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 text-sm outline-none focus:border-[#0f5c5c] dark:border-[#253542] dark:bg-[#0d1419]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#667584]">
                  Data de ida
                </label>
                <input
                  type="date"
                  value={newStartDate}
                  onChange={(e) => setNewStartDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 text-sm outline-none dark:border-[#253542] dark:bg-[#0d1419]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#667584]">
                  Orçamento (R$)
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={newBudget}
                  onChange={(e) => setNewBudget(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 text-sm outline-none dark:border-[#253542] dark:bg-[#0d1419]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#667584]">Dias</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={newDays}
                  onChange={(e) => setNewDays(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 text-sm outline-none dark:border-[#253542] dark:bg-[#0d1419]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#667584]">
                  Viajantes
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={newTravelers}
                  onChange={(e) => setNewTravelers(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 text-sm outline-none dark:border-[#253542] dark:bg-[#0d1419]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewTripModal(false)}
                className="rounded-xl border border-[#e5ddd0] px-4 py-2 text-xs font-semibold dark:border-[#253542]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#0f5c5c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0c4a4a]"
              >
                Criar roteiro
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
