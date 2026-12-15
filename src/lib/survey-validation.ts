import { competitorsByLocation } from "@/data/competitors";
import {
  aspectRatingValues,
  aspects,
  priceComparisonValues,
} from "@/data/aspects";
import { HttpError } from "@/lib/http";

const MAX_FEEDBACK_LENGTH = 5000;

export function isKnownStore(value: unknown): value is string {
  return typeof value === "string" && Object.hasOwn(competitorsByLocation, value);
}

export function competitorsFor(store: string): string[] {
  return isKnownStore(store) ? competitorsByLocation[store] : [];
}

export function parseNps(value: unknown): number {
  const n = typeof value === "string" && /^\d{1,2}$/.test(value) ? Number(value) : value;
  if (typeof n !== "number" || !Number.isInteger(n) || n < 0 || n > 10) {
    throw new HttpError(400, "Nota NPS inválida (0 a 10).");
  }
  return n;
}

/** Loja vinda do link do email/QR code. "loja" é o marcador de "sem loja". */
export function parseLojaFromLink(value: unknown): string {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value !== "string") throw new HttpError(400, "Loja inválida.");
  if (value.toLowerCase() === "loja") return "";
  if (isKnownStore(value)) return value;
  // Loja ainda não cadastrada em competitors.ts: aceita só um identificador simples.
  if (/^[a-z0-9-]{1,80}$/i.test(value)) return value;
  throw new HttpError(400, "Loja inválida.");
}

export function parseSource(value: unknown): string {
  if (value === undefined || value === null || value === "") return "email";
  if (typeof value === "string" && /^[a-z0-9_-]{1,20}$/i.test(value)) return value;
  throw new HttpError(400, "Origem inválida.");
}

export interface SurveyAnswers {
  aspectRatings: Record<string, string>;
  selectedStore: string;
  selectedCompetitor: string;
  priceComparison: string;
  feedback: string;
}

export function parseSurveyAnswers(body: Record<string, unknown>): SurveyAnswers {
  const { aspectRatings, selectedStore, selectedCompetitor, priceComparison, feedback } = body;

  if (!isKnownStore(selectedStore)) {
    throw new HttpError(400, "Selecione uma unidade válida.");
  }

  const ratings: Record<string, string> = {};
  if (aspectRatings !== undefined && aspectRatings !== null) {
    if (typeof aspectRatings !== "object" || Array.isArray(aspectRatings)) {
      throw new HttpError(400, "Avaliações inválidas.");
    }
    for (const aspect of aspects) {
      const v = (aspectRatings as Record<string, unknown>)[aspect];
      if (v === undefined) continue;
      if (!(aspectRatingValues as readonly unknown[]).includes(v)) {
        throw new HttpError(400, "Avaliações inválidas.");
      }
      ratings[aspect] = v as string;
    }
  }

  let competitor = "";
  if (selectedCompetitor !== undefined && selectedCompetitor !== null && selectedCompetitor !== "") {
    if (
      typeof selectedCompetitor !== "string" ||
      !competitorsFor(selectedStore).includes(selectedCompetitor)
    ) {
      throw new HttpError(400, "Supermercado concorrente inválido.");
    }
    competitor = selectedCompetitor;
  }

  let price = "";
  if (priceComparison !== undefined && priceComparison !== null && priceComparison !== "") {
    if (!(priceComparisonValues as readonly unknown[]).includes(priceComparison)) {
      throw new HttpError(400, "Comparação de preço inválida.");
    }
    price = priceComparison as string;
  }

  let text = "";
  if (feedback !== undefined && feedback !== null) {
    if (typeof feedback !== "string") throw new HttpError(400, "Comentário inválido.");
    text = feedback.trim();
    if (text.length > MAX_FEEDBACK_LENGTH) {
      throw new HttpError(400, `Comentário muito longo (máximo ${MAX_FEEDBACK_LENGTH} caracteres).`);
    }
  }

  return {
    aspectRatings: ratings,
    selectedStore,
    selectedCompetitor: competitor,
    priceComparison: price,
    feedback: text,
  };
}

export { MAX_FEEDBACK_LENGTH };
