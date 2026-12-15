import { NextResponse } from "next/server";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/**
 * Lê o corpo JSON com limite de tamanho (evita estourar memória com corpos
 * gigantes) e exige Content-Type application/json (um formulário de outro
 * site não consegue enviar esse tipo sem preflight de CORS, o que bloqueia
 * envios forjados entre sites).
 */
export async function readJsonBody(
  req: Request,
  maxBytes = 16 * 1024
): Promise<Record<string, unknown>> {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    throw new HttpError(415, "Content-Type deve ser application/json.");
  }

  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > maxBytes) throw new HttpError(413, "Requisição muito grande.");
  if (!req.body) throw new HttpError(400, "Corpo da requisição vazio.");

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new HttpError(413, "Requisição muito grande.");
    }
    chunks.push(value);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "JSON inválido.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new HttpError(400, "Corpo da requisição inválido.");
  }
  return parsed as Record<string, unknown>;
}

/** Converte erros em resposta sem vazar detalhes internos para o cliente. */
export function errorResponse(error: unknown, context: string) {
  if (error instanceof HttpError) {
    return NextResponse.json({ message: error.message }, { status: error.status });
  }
  console.error(`[${context}]`, error instanceof Error ? error.message : error);
  return NextResponse.json(
    { message: "Erro ao processar a pesquisa. Tente novamente." },
    { status: 500 }
  );
}
