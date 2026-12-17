import { useMemo } from "react";

import { scoreDoBairro, type ScoreBairro } from "@/services/scores";

// Risco de vários bairros de uma vez (ex.: favoritos). Bairro sem dado fica de fora.
export function useScoresBairros(bairros: string[]): ScoreBairro[] {
  // Chave estável: um array novo a cada render não deve refazer a lista
  const chave = bairros.join("|");

  return useMemo(
    () =>
      (chave ? chave.split("|") : [])
        .map(scoreDoBairro)
        .filter((item): item is ScoreBairro => item !== null),
    [chave],
  );
}
