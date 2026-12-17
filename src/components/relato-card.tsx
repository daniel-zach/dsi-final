import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { CardDeslizavel, MODO_MOBILE } from "@/components/card-deslizavel";
import { usePontos } from "@/hooks/usePontos";
import { contar, formatarData } from "@/lib/formato";
import type { Relato } from "@/lib/relatos";
import { CORES_NIVEL } from "@/theme";

type Props = {
  relato: Relato;
  onPress: () => void;
  // Só no celular: arrastar para a esquerda exclui o relato e os pontos
  aberto: boolean;
  aoAlterarAberto: (id: string | null) => void;
  aoExcluir: () => Promise<boolean>;
};

export function RelatoCard({
  relato,
  onPress,
  aberto,
  aoAlterarAberto,
  aoExcluir,
}: Props) {
  const { pontos, carregando } = usePontos(relato.id);
  const alagados = pontos.filter((p) => p.situacao === "alagado").length;

  let resumo = "Carregando pontos...";
  if (!carregando) {
    if (pontos.length === 0) resumo = "Nenhum ponto ainda";
    else if (alagados === 0)
      resumo = `${contar(pontos.length, "ponto", "pontos")} · todos escoaram`;
    else
      resumo = `${contar(pontos.length, "ponto", "pontos")} · ${alagados} ainda ${alagados === 1 ? "alagado" : "alagados"}`;
  }

  const conteudo = (
    <>
      <View style={styles.topo}>
        <Text style={styles.titulo} numberOfLines={2}>
          {relato.titulo}
        </Text>
        <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
      </View>

      <View style={styles.info}>
        <Ionicons name="location-outline" size={15} color="#64748B" />
        <Text style={styles.infoTexto}>{relato.bairro}</Text>
        <Ionicons name="calendar-outline" size={15} color="#64748B" />
        <Text style={styles.infoTexto}>{formatarData(relato.data)}</Text>
      </View>

      <View style={styles.rodape}>
        <View style={styles.bolinhas}>
          {pontos.slice(0, 10).map((p) => (
            <View
              key={p.id}
              style={[
                styles.bolinha,
                { backgroundColor: CORES_NIVEL[p.nivel] },
                p.situacao === "escoou" && styles.bolinhaEscoou,
              ]}
            />
          ))}
        </View>
        <Text style={styles.resumo}>{resumo}</Text>
      </View>
    </>
  );

  if (!MODO_MOBILE) {
    return (
      <Pressable
        style={({ pressed }) => [styles.card, styles.borda, pressed && styles.pressionado]}
        onPress={onPress}
        accessibilityRole="button"
      >
        {conteudo}
      </Pressable>
    );
  }

  return (
    <CardDeslizavel
      id={relato.id}
      rotulo={`relato ${relato.titulo}`}
      aberto={aberto}
      aoAlterarAberto={aoAlterarAberto}
      aoExcluir={aoExcluir}
      estilo={styles.raio}
    >
      {(tocar) => (
        <Pressable
          style={({ pressed }) => [styles.card, pressed && styles.pressionado]}
          onPress={() => tocar(onPress)}
          accessibilityRole="button"
          accessibilityHint="Toque para abrir ou arraste para a esquerda para excluir"
        >
          {conteudo}
        </Pressable>
      )}
    </CardDeslizavel>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    gap: 8,
    backgroundColor: "#FFFFFF",
  },
  borda: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
  },
  raio: {
    borderRadius: 16,
  },
  pressionado: {
    opacity: 0.75,
  },
  topo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  titulo: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
  },
  infoTexto: {
    fontSize: 14,
    color: "#64748B",
    marginRight: 10,
  },
  rodape: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bolinhas: {
    flexDirection: "row",
    gap: 3,
  },
  bolinha: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  bolinhaEscoou: {
    opacity: 0.3,
  },
  resumo: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "600",
  },
});
