import { onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";

import { useSession } from "@/contexts/sessionContext";
import { mensagemErroBanco } from "@/lib/firebase-errors";
import type { Ponto } from "@/lib/relatos";
import { converterPonto, refPontos } from "@/services/pontos";

// Pontos de um relato, na ordem em que foram adicionados, em tempo real
export function usePontos(relatoId: string | undefined) {
  const { user } = useSession();
  const uid = user?.uid;
  const [pontos, setPontos] = useState<Ponto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!uid || !relatoId) {
      setPontos([]);
      setCarregando(false);
      return;
    }

    setCarregando(true);
    return onSnapshot(
      query(refPontos(uid, relatoId), orderBy("criadoEm", "asc")),
      (snap) => {
        setPontos(snap.docs.map((d) => converterPonto(d)));
        setErro("");
        setCarregando(false);
      },
      (e) => {
        setErro(mensagemErroBanco(e));
        setCarregando(false);
      },
    );
  }, [uid, relatoId]);

  return { pontos, carregando, erro };
}
