// Tokens visuais do app (cores, raios e espaçamentos).

export const theme = {
  colors: {
    background: "#FFFFFF",
    card: "#FFFFFF",
    primary: "#3366FF",
    text: "#111827",
    secondary: "#6B7280",
    border: "#DCE3F0",
    alert: "#F59E0B",
  },
  radius: {
    input: 12,
    card: 16,
    button: 6,
  },
  spacing: {
    screen: 32,
    gap: 12,
  },
} as const;

export type Theme = typeof theme;

// Uma cor por nível da água, do mais raso ao mais fundo
export const CORES_NIVEL = {
  tornozelo: "#CA8A04",
  joelho: "#EA580C",
  cintura: "#DC2626",
} as const;

export const CORES_SITUACAO = {
  alagado: "#2563EB",
  escoou: "#16A34A",
} as const;
