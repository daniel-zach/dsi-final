import Constants from "expo-constants";
import { Platform } from "react-native";

import type { NivelChuva } from "@/lib/risco";

/** Probabilidades das 4 classes do modelo (chuva acumulada nas próximas 3 h). */
export type ProbabilidadesChuva = {
  semChuva: number; // < 0,2 mm
  fraca: number; // 0,2 a 2,5 mm
  moderada: number; // 2,5 a 10 mm
  forte: number; // >= 10 mm
};

// Previsão das próximas 3 h vinda da API do projeto em grupo.
// prob* decidem os alertas; chance* são os números que aparecem para a pessoa.
export type PrevisaoChuva = {
  nivelChuva: NivelChuva;
  /** Alerta de chuva forte ativo (P(Forte) >= limiarForte). */
  alerta: boolean;
  /** Alerta de chuva moderada ou forte ativo (ou alerta forte). */
  monitoramento: boolean;
  mensagem: string;
  recomendacao: string;
  classeMaisProvavel: string;
  probabilidades: ProbabilidadesChuva;
  probChuva: number;
  probModeradaOuForte: number;
  probForte: number;
  limiarForte: number;
  limiarModeradaOuForte: number;
  chanceChuva: number;
  chanceModeradaOuForte: number;
  chanceForte: number;
  /** false quando a API não tinha calibração: as chances caem para os scores brutos. */
  chancesCalibradas: boolean;
  chuva1hMm: number;
  chuva3hMm: number;
  observacaoLocal: string;
  fonteObservacao: string;
  modeloVersao: string;
  geradoEm: Date | null;
};

const LIMIAR_FORTE_PADRAO = 0.28;
const LIMIAR_MODERADA_OU_FORTE_PADRAO = 0.49;
const RECOMENDACAO_PADRAO =
  "Sem indicativo de chuva relevante nas próximas 3 horas.";

function lerDataApi(valor: unknown): Date | null {
  if (typeof valor === "string" && valor.trim()) {
    const dt = new Date(valor);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  return null;
}

function numero(valor: unknown, padrao = 0): number {
  const n = Number(valor);
  return valor !== null && valor !== undefined && Number.isFinite(n)
    ? n
    : padrao;
}

let cenarioSimuladoMemoria: CenarioSimulacao = "real";

function obterBaseUrlApiLocal(): string {
  const envUrl = process.env.EXPO_PUBLIC_ML_API_URL?.trim();
  const hostLan = Constants.expoConfig?.hostUri?.split(":")[0];
  return (
    envUrl ||
    (Platform.OS === "web"
      ? "http://localhost:8000"
      : hostLan
        ? `http://${hostLan}:8000`
        : "")
  ).replace(/\/$/, "");
}

// Mesmos cenários da API do grupo, para simular sem ela
const CENARIOS_LOCAIS: Record<
  Exclude<CenarioSimulacao, "real">,
  {
    probabilidades: ProbabilidadesChuva;
    chances: { chuva: number; moderadaOuForte: number; forte: number };
    chuva1hMm: number;
    chuva3hMm: number;
  }
> = {
  monitoramento: {
    probabilidades: { semChuva: 0.1, fraca: 0.36, moderada: 0.4, forte: 0.14 },
    chances: { chuva: 0.536, moderadaOuForte: 0.1083, forte: 0.0035 },
    chuva1hMm: 1.8,
    chuva3hMm: 3.6,
  },
  chuva_forte: {
    probabilidades: { semChuva: 0.03, fraca: 0.12, moderada: 0.3, forte: 0.55 },
    chances: { chuva: 0.6749, moderadaOuForte: 0.3134, forte: 0.0723 },
    chuva1hMm: 12.4,
    chuva3hMm: 24.6,
  },
};

const ROTULOS_CLASSE: Record<keyof ProbabilidadesChuva, string> = {
  semChuva: "Sem chuva",
  fraca: "Fraca",
  moderada: "Moderada",
  forte: "Forte",
};

function montarPrevisao(base: {
  probabilidades: ProbabilidadesChuva;
  probChuva?: number;
  probModeradaOuForte?: number;
  probForte?: number;
  limiarForte?: number;
  limiarModeradaOuForte?: number;
  alertaForte?: boolean;
  alertaModeradaOuForte?: boolean;
  chances?: { chuva: number; moderadaOuForte: number; forte: number } | null;
  classeMaisProvavel?: string;
  mensagem?: string;
  recomendacao?: string;
  chuva1hMm: number;
  chuva3hMm: number;
  observacaoLocal: string;
  fonteObservacao: string;
  modeloVersao: string;
  geradoEm: Date | null;
}): PrevisaoChuva {
  const p = base.probabilidades;
  const probForte = base.probForte ?? p.forte;
  const probModeradaOuForte = base.probModeradaOuForte ?? p.moderada + p.forte;
  const probChuva = base.probChuva ?? 1 - p.semChuva;
  const limiarForte = base.limiarForte ?? LIMIAR_FORTE_PADRAO;
  const limiarModeradaOuForte =
    base.limiarModeradaOuForte ?? LIMIAR_MODERADA_OU_FORTE_PADRAO;
  const alerta = base.alertaForte ?? probForte >= limiarForte;
  const moderadaOuForte =
    base.alertaModeradaOuForte ?? probModeradaOuForte >= limiarModeradaOuForte;
  const monitoramento = alerta || moderadaOuForte;
  const nivel: NivelChuva = alerta
    ? "alerta"
    : monitoramento
      ? "monitoramento"
      : "sem_alerta";
  const classe =
    base.classeMaisProvavel ||
    ROTULOS_CLASSE[
      (Object.keys(p) as (keyof ProbabilidadesChuva)[]).reduce((a, b) =>
        p[b] > p[a] ? b : a,
      )
    ];
  const chances = base.chances ?? null;

  return {
    nivelChuva: nivel,
    alerta,
    monitoramento,
    mensagem: base.mensagem ?? "",
    recomendacao: base.recomendacao || RECOMENDACAO_PADRAO,
    classeMaisProvavel: classe,
    probabilidades: p,
    probChuva,
    probModeradaOuForte,
    probForte,
    limiarForte,
    limiarModeradaOuForte,
    chanceChuva: chances ? chances.chuva : probChuva,
    chanceModeradaOuForte: chances ? chances.moderadaOuForte : probModeradaOuForte,
    chanceForte: chances ? chances.forte : probForte,
    chancesCalibradas: Boolean(chances),
    chuva1hMm: base.chuva1hMm,
    chuva3hMm: base.chuva3hMm,
    observacaoLocal: base.observacaoLocal,
    fonteObservacao: base.fonteObservacao,
    modeloVersao: base.modeloVersao,
    geradoEm: base.geradoEm,
  };
}

function construirPrevisaoSimuladaLocal(
  cenario: Exclude<CenarioSimulacao, "real">,
): PrevisaoChuva {
  const agora = new Date();
  const cfg = CENARIOS_LOCAIS[cenario];
  return montarPrevisao({
    probabilidades: cfg.probabilidades,
    chances: cfg.chances,
    recomendacao:
      cenario === "chuva_forte"
        ? "Risco de chuva forte nas próximas 3 horas (simulação). Evite áreas de alagamento."
        : "Atenção: chance de chuva moderada ou forte nas próximas 3 horas (simulação).",
    chuva1hMm: cfg.chuva1hMm,
    chuva3hMm: cfg.chuva3hMm,
    observacaoLocal: agora.toISOString().replace("T", " ").slice(0, 19),
    fonteObservacao: `SIMULACAO (${cenario.toUpperCase()})`,
    modeloVersao: "1.0.0",
    geradoEm: agora,
  });
}

/** Converte a resposta de GET /prever/atual ou POST /prever/simular. */
export function mapearRespostaApi(dados: Record<string, any>): PrevisaoChuva {
  const probs = dados.probabilidades ?? {};
  const alertas = dados.alertas ?? {};
  const chances = dados.chances_estimadas;
  const obs = dados.observacao ?? {};
  const geradoEm = lerDataApi(dados.gerado_em);

  return montarPrevisao({
    probabilidades: {
      semChuva: numero(probs.sem_chuva, 1),
      fraca: numero(probs.fraca),
      moderada: numero(probs.moderada),
      forte: numero(probs.forte),
    },
    probChuva: numero(dados.prob_chuva),
    probModeradaOuForte: numero(dados.prob_moderada_ou_forte),
    probForte: numero(dados.prob_forte),
    limiarForte: numero(alertas.chuva_forte?.limiar, LIMIAR_FORTE_PADRAO),
    limiarModeradaOuForte: numero(
      alertas.chuva_moderada_ou_forte?.limiar,
      LIMIAR_MODERADA_OU_FORTE_PADRAO,
    ),
    alertaForte: Boolean(alertas.chuva_forte?.ativo),
    alertaModeradaOuForte: Boolean(alertas.chuva_moderada_ou_forte?.ativo),
    chances: chances
      ? {
          chuva: numero(chances.chuva),
          moderadaOuForte: numero(chances.moderada_ou_forte),
          forte: numero(chances.forte),
        }
      : null,
    classeMaisProvavel: String(dados.classe_mais_provavel ?? ""),
    mensagem: typeof dados.mensagem === "string" ? dados.mensagem : "",
    recomendacao:
      typeof dados.recomendacao === "string" ? dados.recomendacao : "",
    chuva1hMm: numero(obs.chuva_1h_mm),
    chuva3hMm: numero(obs.chuva_3h_mm),
    observacaoLocal: String(obs.datetime_local ?? ""),
    fonteObservacao: String(obs.fonte ?? "INMET A301"),
    modeloVersao: String(dados.modelo?.versao ?? "1.0.0"),
    geradoEm,
  });
}

async function tentarApiLocal(): Promise<PrevisaoChuva | null> {
  const baseUrl = obterBaseUrlApiLocal();
  if (!baseUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    const resp = await fetch(`${baseUrl}/prever/atual`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!resp.ok) return null;

    const dados = await resp.json();
    return mapearRespostaApi(dados);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export type CenarioSimulacao = "real" | "monitoramento" | "chuva_forte";

export async function simularCenarioPrevisao(
  cenario: CenarioSimulacao,
): Promise<PrevisaoChuva | null> {
  cenarioSimuladoMemoria = cenario;
  const baseUrl = obterBaseUrlApiLocal();

  if (baseUrl) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);

    try {
      const resp = await fetch(`${baseUrl}/prever/simular`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ cenario }),
      });
      if (resp.ok) {
        const dados = await resp.json();
        return mapearRespostaApi(dados);
      }
    } catch {
      // Fallback imediato para simulação em memória caso a API não esteja acessível na rede
    } finally {
      clearTimeout(timer);
    }
  }

  if (cenario === "real") {
    return buscarPrevisaoAtual();
  }

  return construirPrevisaoSimuladaLocal(cenario);
}

// Sem a API rodando, a previsão real fica indisponível (só a simulação funciona)
export async function buscarPrevisaoAtual(): Promise<PrevisaoChuva | null> {
  if (cenarioSimuladoMemoria !== "real") {
    return construirPrevisaoSimuladaLocal(cenarioSimuladoMemoria);
  }
  return tentarApiLocal();
}
