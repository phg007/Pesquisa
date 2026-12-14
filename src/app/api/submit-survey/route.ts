import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { errorResponse, HttpError, readJsonBody } from "@/lib/http";
import { verifySurveyToken } from "@/lib/survey-token";
import { parseSurveyAnswers } from "@/lib/survey-validation";

export async function POST(request: Request) {
  try {
    const body = await readJsonBody(request, 32 * 1024);

    const surveyId = verifySurveyToken(body.token);
    if (surveyId === null) {
      throw new HttpError(
        401,
        "Link da pesquisa inválido ou expirado. Acesse novamente pelo email ou QR code."
      );
    }

    const answers = parseSurveyAnswers(body);

    await query<void>(
      `UPDATE surveys SET
        aspect_ratings = ?,
        other_supermarket = ?,
        other_supermarket_specify = ?,
        price_comparison = ?,
        feedback = ?
      WHERE id = ?`,
      [
        JSON.stringify(answers.aspectRatings),
        answers.selectedStore,
        answers.selectedCompetitor,
        answers.priceComparison,
        answers.feedback,
        surveyId,
      ]
    );

    return NextResponse.json(
      { message: "Survey submitted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(error, "submit-survey");
  }
}
