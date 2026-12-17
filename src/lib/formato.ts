const doisDigitos = (n: number) => String(n).padStart(2, "0");

export function formatarData(data: Date) {
  return `${doisDigitos(data.getDate())}/${doisDigitos(data.getMonth() + 1)}/${data.getFullYear()}`;
}

// Coloca as barras enquanto a pessoa digita: 16122026 vira 16/12/2026
export function mascaraData(texto: string) {
  const digitos = texto.replace(/\D/g, "").slice(0, 8);
  return [digitos.slice(0, 2), digitos.slice(2, 4), digitos.slice(4)]
    .filter(Boolean)
    .join("/");
}

// Lê "dd/mm/aaaa". Devolve null se a data não existir (ex.: 31/02).
export function lerData(texto: string): Date | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!partes) return null;
  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const ano = Number(partes[3]);
  if (ano < 1900) return null;
  const data = new Date(ano, mes - 1, dia, 12);
  if (data.getDate() !== dia || data.getMonth() !== mes - 1) return null;
  return data;
}

export function mesmoDia(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function contar(n: number, singular: string, plural: string) {
  return `${n} ${n === 1 ? singular : plural}`;
}
