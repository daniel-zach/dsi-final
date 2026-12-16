import { onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";

import { useSession } from "@/contexts/sessionContext";
import { mensagemErroBanco } from "@/lib/firebase-errors";
import type { Relato } from "@/lib/relatos";
import { converterRelato, refRelato, refRelatos } from "@/services/relatos";

// Lista dos relatos do usuário, mais recentes primeiro, atualizada em tempo real
export function useRelatos() {
  const { user } = useSession();
  const uid = user?.uid;
  const [relatos, setRelatos] = useState<Relato[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!uid) {
      setRelatos([]);
      setCarregando(false);
      return;
    }

    setCarregando(true);
    return onSnapshot(
      query(refRelatos(uid), orderBy("data", "desc")),
      (snap) => {
        setRelatos(snap.docs.map((d) => converterRelato(d)));
        setErro("");
        setCarregando(false);
      },
      (e) => {
        setErro(mensagemErroBanco(e));
        setCarregando(false);
      },
    );
  }, [uid]);

  return { relatos, carregando, erro };
}

// Um relato só (para as telas de detalhe e edição). null = não existe mais.
export function useRelato(relatoId: string | undefined) {
  const { user } = useSession();
  const uid = user?.uid;
  const [relato, setRelato] = useState<Relato | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!uid || !relatoId) {
      setRelato(null);
      setCarregando(false);
      return;
    }

    setCarregando(true);
    return onSnapshot(
      refRelato(uid, relatoId),
      (snap) => {
        setRelato(snap.exists() ? converterRelato(snap) : null);
        setErro("");
        setCarregando(false);
      },
      (e) => {
        setErro(mensagemErroBanco(e));
        setCarregando(false);
      },
    );
  }, [uid, relatoId]);

  return { relato, carregando, erro };
}
