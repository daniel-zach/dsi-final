import { useMemo } from "react";

import { scoreDoBairro } from "@/services/scores";

export function useScoreBairro(bairro: string) {
  return useMemo(() => scoreDoBairro(bairro), [bairro]);
}
