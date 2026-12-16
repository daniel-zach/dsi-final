import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  Timestamp,
  updateDoc,
  writeBatch,
  type DocumentSnapshot,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import {
  ErroValidacao,
  prepararRelato,
  validarRelato,
  type DadosRelato,
  type Relato,
} from "@/lib/relatos";

export function refRelatos(uid: string) {
  return collection(db, "users", uid, "relatos");
}

export function refRelato(uid: string, relatoId: string) {
  return doc(db, "users", uid, "relatos", relatoId);
}

export function paraData(valor: unknown): Date {
  return valor instanceof Timestamp ? valor.toDate() : new Date(0);
}

export function converterRelato(snap: DocumentSnapshot): Relato {
  const d = snap.data() ?? {};
  return {
    id: snap.id,
    titulo: d.titulo ?? "",
    bairro: d.bairro ?? "",
    descricao: d.descricao ?? "",
    data: paraData(d.data),
    criadoEm: paraData(d.criadoEm),
    atualizadoEm: paraData(d.atualizadoEm),
  };
}

function conferir(dados: DadosRelato) {
  const limpo = prepararRelato(dados);
  const erro = validarRelato(limpo);
  if (erro) throw new ErroValidacao(erro);
  return {
    titulo: limpo.titulo,
    bairro: limpo.bairro,
    data: Timestamp.fromDate(limpo.data),
    descricao: limpo.descricao,
  };
}

export async function criarRelato(uid: string, dados: DadosRelato) {
  const agora = Timestamp.now();
  const ref = await addDoc(refRelatos(uid), {
    ...conferir(dados),
    criadoEm: agora,
    atualizadoEm: agora,
  });
  return ref.id;
}

export async function buscarRelato(uid: string, relatoId: string) {
  const snap = await getDoc(refRelato(uid, relatoId));
  return snap.exists() ? converterRelato(snap) : null;
}

export async function atualizarRelato(
  uid: string,
  relatoId: string,
  dados: DadosRelato,
) {
  await updateDoc(refRelato(uid, relatoId), {
    ...conferir(dados),
    atualizadoEm: Timestamp.now(),
  });
}

// O Firestore não apaga subcoleções sozinho, então os pontos saem junto
// com o relato no mesmo lote: ou apaga tudo, ou nada.
export async function excluirRelato(uid: string, relatoId: string) {
  const pontos = await getDocs(
    collection(db, "users", uid, "relatos", relatoId, "pontos"),
  );
  const lote = writeBatch(db);
  pontos.forEach((ponto) => lote.delete(ponto.ref));
  lote.delete(refRelato(uid, relatoId));
  await lote.commit();
}
