export type DestinationCategory = "Praia" | "Cultura" | "Aventura" | "Gastronomia";

export type ActivityCategory =
  | "Transporte"
  | "Hospedagem"
  | "Passeio"
  | "Gastronomia";

export interface DestinationHighlight {
  day: number;
  title: string;
  description: string;
  category: ActivityCategory;
  estimatedCost: number;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  region: string;
  category: DestinationCategory;
  tagline: string;
  description: string;
  bestSeason: string;
  recommendedDays: number;
  dailyBudgetBrl: number;
  rating: number;
  climate: string;
  gradient: string;
  accentHex: string;
  highlights: string[];
  sampleItinerary: DestinationHighlight[];
  packingTips: string[];
}

export interface ItineraryItem {
  id: string;
  day: number;
  time: string;
  title: string;
  location: string;
  category: ActivityCategory;
  cost: number;
  completed: boolean;
}

export interface ChecklistItem {
  id: string;
  label: string;
  group: "Documentos" | "Bagagem" | "Eletrônicos";
  checked: boolean;
}

export interface Trip {
  id: string;
  title: string;
  destinationId?: string;
  destinationName: string;
  startDate: string;
  days: number;
  travelers: number;
  budgetTotal: number;
  notes: string;
  items: ItineraryItem[];
  checklist: ChecklistItem[];
}
