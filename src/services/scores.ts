import { DATA_BASE_SCORES, SCORES_BAIRROS } from "@/data/scores-bairros";
import { normalizarBairroOficial } from "@/lib/bairros";
import type { NivelRisco } from "@/lib/risco";

export type ScoreBairro = {
  bairro: string;
  ocorrencias: number;
  lat: number | null;
  lon: number | null;
  elevacaoM: number | null;
  scoreRisco: number;
  nivel: NivelRisco;
  temHistorico: boolean;
  atualizadoEm: Date;
};

const SCORES = new Map<string, ScoreBairro>(
  SCORES_BAIRROS.map(
    ([bairro, ocorrencias, lat, lon, elevacaoM, scoreRisco, nivel, temHistorico]) => [
      bairro,
      {
        bairro,
        ocorrencias,
        lat,
        lon,
        elevacaoM,
        scoreRisco,
        nivel,
        temHistorico,
        atualizadoEm: DATA_BASE_SCORES,
      },
    ],
  ),
);

// O risco histórico vem junto com o app, então não depende do banco
export function scoreDoBairro(nome: string): ScoreBairro | null {
  const bairro = normalizarBairroOficial(nome);
  return bairro ? (SCORES.get(bairro) ?? null) : null;
}
