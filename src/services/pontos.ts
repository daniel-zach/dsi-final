import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  Timestamp,
  updateDoc,
  type DocumentSnapshot,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import {
  ErroValidacao,
  prepararPonto,
  validarPonto,
  type DadosPonto,
  type Ponto,
  type Situacao,
} from "@/lib/relatos";
import { paraData } from "@/services/relatos";

export function refPontos(uid: string, relatoId: string) {
  return collection(db, "users", uid, "relatos", relatoId, "pontos");
}

export function refPonto(uid: string, relatoId: string, pontoId: string) {
  return doc(db, "users", uid, "relatos", relatoId, "pontos", pontoId);
}

export function converterPonto(snap: DocumentSnapshot): Ponto {
  const d = snap.data() ?? {};
  return {
    id: snap.id,
    local: d.local ?? "",
    nivel: d.nivel ?? "tornozelo",
    situacao: d.situacao ?? "alagado",
    criadoEm: paraData(d.criadoEm),
    atualizadoEm: paraData(d.atualizadoEm),
  };
}

function conferir(dados: DadosPonto): DadosPonto {
  const limpo = prepararPonto(dados);
  const erro = validarPonto(limpo);
  if (erro) throw new ErroValidacao(erro);
  return { local: limpo.local, nivel: limpo.nivel, situacao: limpo.situacao };
}

export async function criarPonto(
  uid: string,
  relatoId: string,
  dados: DadosPonto,
) {
  const agora = Timestamp.now();
  const ref = await addDoc(refPontos(uid, relatoId), {
    ...conferir(dados),
    criadoEm: agora,
    atualizadoEm: agora,
  });
  return ref.id;
}

export async function atualizarPonto(
  uid: string,
  relatoId: string,
  pontoId: string,
  dados: DadosPonto,
) {
  await updateDoc(refPonto(uid, relatoId, pontoId), {
    ...conferir(dados),
    atualizadoEm: Timestamp.now(),
  });
}

export async function alterarSituacao(
  uid: string,
  relatoId: string,
  pontoId: string,
  situacao: Situacao,
) {
  await updateDoc(refPonto(uid, relatoId, pontoId), {
    situacao,
    atualizadoEm: Timestamp.now(),
  });
}

export async function excluirPonto(
  uid: string,
  relatoId: string,
  pontoId: string,
) {
  await deleteDoc(refPonto(uid, relatoId, pontoId));
}
