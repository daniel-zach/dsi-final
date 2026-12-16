import { normalizarBairroOficial } from "@/lib/bairros";

export const NIVEIS = ["tornozelo", "joelho", "cintura"] as const;
export type Nivel = (typeof NIVEIS)[number];

export const SITUACOES = ["alagado", "escoou"] as const;
export type Situacao = (typeof SITUACOES)[number];

export const NOME_NIVEL: Record<Nivel, string> = {
  tornozelo: "Tornozelo",
  joelho: "Joelho",
  cintura: "Cintura",
};

export const NOME_SITUACAO: Record<Situacao, string> = {
  alagado: "Alagado",
  escoou: "Escoou",
};

export const LIMITE_TITULO = 80;
export const LIMITE_DESCRICAO = 500;
export const LIMITE_LOCAL = 100;

export type DadosRelato = {
  titulo: string;
  bairro: string;
  data: Date;
  descricao: string;
};

export type Relato = DadosRelato & {
  id: string;
  criadoEm: Date;
  atualizadoEm: Date;
};

export type DadosPonto = {
  local: string;
  nivel: Nivel;
  situacao: Situacao;
};

export type Ponto = DadosPonto & {
  id: string;
  criadoEm: Date;
  atualizadoEm: Date;
};

export class ErroValidacao extends Error {}

export function prepararRelato(dados: DadosRelato): DadosRelato {
  return {
    titulo: dados.titulo.trim(),
    bairro: normalizarBairroOficial(dados.bairro),
    data: dados.data,
    descricao: dados.descricao.trim(),
  };
}

// Devolve a mensagem do primeiro problema encontrado, ou null se estiver tudo certo
export function validarRelato(dados: DadosRelato): string | null {
  if (!dados.titulo) return "Dê um título ao relato.";
  if (dados.titulo.length > LIMITE_TITULO) {
    return `O título pode ter até ${LIMITE_TITULO} caracteres.`;
  }
  if (!dados.bairro) return "Escolha um bairro do Recife.";
  if (!(dados.data instanceof Date) || isNaN(dados.data.getTime())) {
    return "Informe uma data válida.";
  }
  if (dados.data.getTime() > Date.now() + 60_000) {
    return "A data não pode estar no futuro.";
  }
  if (dados.descricao.length > LIMITE_DESCRICAO) {
    return `A descrição pode ter até ${LIMITE_DESCRICAO} caracteres.`;
  }
  return null;
}

export function prepararPonto(dados: DadosPonto): DadosPonto {
  return { ...dados, local: dados.local.trim() };
}

export function validarPonto(dados: DadosPonto): string | null {
  if (!dados.local) return "Diga onde fica o ponto alagado.";
  if (dados.local.length > LIMITE_LOCAL) {
    return `O local pode ter até ${LIMITE_LOCAL} caracteres.`;
  }
  if (!NIVEIS.includes(dados.nivel)) return "Escolha o nível da água.";
  if (!SITUACOES.includes(dados.situacao)) return "Escolha a situação do ponto.";
  return null;
}
