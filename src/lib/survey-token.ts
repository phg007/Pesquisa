import { createHmac, timingSafeEqual } from "node:crypto";

// Token assinado (HMAC-SHA256) que autoriza completar UMA pesquisa específica.
// Antes, o formulário enviava só o ID sequencial, e qualquer pessoa podia
// sobrescrever a pesquisa de outra trocando o número (IDOR).
// Formato: "<surveyId>.<expiraEmUnix>.<assinatura base64url>"

const TOKEN_TTL_SECONDS = 60 * 60 * 24; // 24 horas para responder

function getSecret(): string {
  const secret = process.env.SURVEY_TOKEN_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SURVEY_TOKEN_SECRET ausente ou curto demais (mínimo 32 caracteres)."
    );
  }
  return secret;
}

function sign(payload: string): Buffer {
  return createHmac("sha256", getSecret()).update(payload).digest();
}

export function createSurveyToken(surveyId: number): string {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  const payload = `${surveyId}.${exp}`;
  return `${payload}.${sign(payload).toString("base64url")}`;
}

/** Retorna o ID da pesquisa se o token for válido e não expirado; senão null. */
export function verifySurveyToken(token: unknown): number | null {
  if (typeof token !== "string" || token.length > 200) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [idStr, expStr, sig] = parts;
  if (!/^\d{1,15}$/.test(idStr) || !/^\d{1,15}$/.test(expStr)) return null;
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(sig)) return null;

  const expected = sign(`${idStr}.${expStr}`);
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return null;
  }
  if (Number(expStr) < Math.floor(Date.now() / 1000)) return null;

  const id = Number(idStr);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
