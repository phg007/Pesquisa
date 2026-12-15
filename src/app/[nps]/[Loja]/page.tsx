"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";

export default function NPSPage() {
  const [nps, setNps] = useState<number | null>(null);
  const [loja, setLoja] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  // Evita registrar o mesmo NPS duas vezes se o efeito rodar novamente.
  const submitted = useRef(false);

  useEffect(() => {
    if (submitted.current) return;
    submitted.current = true;

    const handleNPS = async () => {
      try {
        const npsParam = params.nps as string;
        const lojaParam = (params.Loja as string) ?? "";
        const source = searchParams.get("source") ?? "email";

        if (!npsParam || !/^\d{1,2}$/.test(npsParam)) {
          throw new Error("Nota inválida.");
        }
        const parsedNps = Number.parseInt(npsParam, 10);
        if (parsedNps < 0 || parsedNps > 10) {
          throw new Error("Nota inválida.");
        }

        setNps(parsedNps);
        setLoja(lojaParam);

        const response = await fetch("/api/save-nps", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nps: parsedNps, loja: lojaParam, source }),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok || typeof data.token !== "string") {
          throw new Error(
            typeof data.message === "string"
              ? data.message
              : "Não foi possível registrar sua nota."
          );
        }

        router.replace(
          `/?t=${encodeURIComponent(data.token)}&store=${encodeURIComponent(lojaParam)}`
        );
      } catch (err) {
        console.error("Erro ao processar o NPS:", err);
        setError(err instanceof Error ? err.message : "Erro desconhecido.");
      }
    };

    handleNPS();
  }, [router, params, searchParams]);

  if (error) {
    return (
      <div>
        <h1>Erro</h1>
        <p>{error}</p>
        <button onClick={() => router.push("/")}>
          Voltar para a página inicial
        </button>
      </div>
    );
  }

  return (
    <div>
      {nps !== null && loja !== null ? (
        <p>
          NPS recebido: {nps} para a loja: {loja}
        </p>
      ) : (
        <p>Carregando...</p>
      )}
    </div>
  );
}
