import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { errorResponse, readJsonBody } from "@/lib/http";
import { createSurveyToken } from "@/lib/survey-token";
import { parseLojaFromLink, parseNps, parseSource } from "@/lib/survey-validation";

export async function POST(req: Request) {
  try {
    const body = await readJsonBody(req, 2 * 1024);

    const nps = parseNps(body.nps);
    const otherSupermarket = parseLojaFromLink(body.loja);
    const source = parseSource(body.source);

    const result = await query<{ insertId: number }>(
      "INSERT INTO surveys (nps, other_supermarket, created_at, tipo) VALUES (?, ?, NOW(), ?)",
      [nps, otherSupermarket, source]
    );

    // O cliente recebe um token assinado em vez do ID puro: só quem passou
    // por aqui consegue completar esta pesquisa.
    return NextResponse.json({ token: createSurveyToken(result.insertId) });
  } catch (error) {
    return errorResponse(error, "save-nps");
  }
}
