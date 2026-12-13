"use client";

import { useState } from "react";
import { ChecklistItem, Trip } from "@/app/types/travel";

interface PackingChecklistProps {
  trip: Trip | null;
  onUpdateTrip: (trip: Trip) => void;
}

const GROUPS: Array<ChecklistItem["group"]> = [
  "Documentos",
  "Bagagem",
  "Eletrônicos",
];

export function PackingChecklist({ trip, onUpdateTrip }: PackingChecklistProps) {
  const [newLabel, setNewLabel] = useState("");
  const [newGroup, setNewGroup] = useState<ChecklistItem["group"]>("Bagagem");

  if (!trip) {
    return (
      <div className="rounded-2xl border border-dashed border-[#d6ccb9] bg-white p-10 text-center dark:border-[#253542] dark:bg-[#141e26]">
        <p className="font-display text-lg font-semibold">Nenhum roteiro selecionado</p>
        <p className="mt-1 text-sm text-[#667584]">
          Crie ou selecione uma viagem na aba Meu Roteiro para gerenciar sua bagagem.
        </p>
      </div>
    );
  }

  const total = trip.checklist.length;
  const done = trip.checklist.filter((i) => i.checked).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  function toggleItem(id: string) {
    if (!trip) return;
    onUpdateTrip({
      ...trip,
      checklist: trip.checklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    });
  }

  function removeItem(id: string) {
    if (!trip) return;
    onUpdateTrip({
      ...trip,
      checklist: trip.checklist.filter((item) => item.id !== id),
    });
  }

  function addItem(e: React.FormEvent) {
    e.preventDefault();
    if (!trip || !newLabel.trim()) return;
    onUpdateTrip({
      ...trip,
      checklist: [
        ...trip.checklist,
        {
          id: `chk-${Date.now()}`,
          label: newLabel.trim(),
          group: newGroup,
          checked: false,
        },
      ],
    });
    setNewLabel("");
  }

  function uncheckAll() {
    if (!trip) return;
    onUpdateTrip({
      ...trip,
      checklist: trip.checklist.map((item) => ({ ...item, checked: false })),
    });
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-[#e5ddd0] bg-white p-5 shadow-xs dark:border-[#253542] dark:bg-[#141e26]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0f5c5c] dark:text-teal-400">
              Checklist para {trip.title}
            </p>
            <h2 className="font-display text-2xl font-bold">
              {done} de {total} itens prontos ({pct}%)
            </h2>
          </div>

          <button
            type="button"
            onClick={uncheckAll}
            className="rounded-xl border border-[#e5ddd0] px-3.5 py-2 text-xs font-semibold text-[#3d4b58] transition hover:bg-[#f2ede4] dark:border-[#253542] dark:text-[#cbd5e1] dark:hover:bg-[#1b2832]"
          >
            Desmarcar tudo
          </button>
        </div>

        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#f2ede4] dark:bg-[#1b2832]">
          <div
            className="h-full rounded-full bg-[#0f5c5c] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        <form onSubmit={addItem} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            required
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Adicionar item à mala ou documentos..."
            className="flex-1 rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3.5 py-2 text-xs outline-none focus:border-[#0f5c5c] dark:border-[#253542] dark:bg-[#0d1419]"
          />
          <select
            value={newGroup}
            onChange={(e) => setNewGroup(e.target.value as ChecklistItem["group"])}
            aria-label="Categoria do item"
            className="rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2 text-xs font-semibold outline-none dark:border-[#253542] dark:bg-[#0d1419]"
          >
            {GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-[#0f5c5c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0c4a4a]"
          >
            + Adicionar item
          </button>
        </form>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {GROUPS.map((group) => {
          const groupItems = trip.checklist.filter((i) => i.group === group);
          return (
            <div
              key={group}
              className="rounded-2xl border border-[#e5ddd0] bg-white p-5 shadow-xs dark:border-[#253542] dark:bg-[#141e26]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">{group}</h3>
                <span className="rounded-full bg-[#f2ede4] px-2.5 py-0.5 text-[11px] font-semibold text-[#3d4b58] dark:bg-[#1b2832] dark:text-[#cbd5e1]">
                  {groupItems.filter((i) => i.checked).length}/{groupItems.length}
                </span>
              </div>

              <div className="mt-4 space-y-2">
                {groupItems.length === 0 ? (
                  <p className="text-xs text-[#667584]">Nenhum item nesta categoria.</p>
                ) : (
                  groupItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-2 rounded-xl border border-[#e5ddd0]/80 p-2.5 dark:border-[#253542]"
                    >
                      <label className="flex cursor-pointer items-start gap-2.5 text-xs">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => toggleItem(item.id)}
                          className="mt-0.5 h-4 w-4 rounded accent-[#0f5c5c]"
                        />
                        <span className={item.checked ? "text-[#667584] line-through" : ""}>
                          {item.label}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remover ${item.label}`}
                        className="text-xs text-[#667584] hover:text-rose-600"
                      >
                        ✕
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
