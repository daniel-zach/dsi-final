import { Pressable, StyleSheet, Text, View } from "react-native";

type Props<T extends string> = {
  opcoes: readonly T[];
  nomes: Record<T, string>;
  valor: T;
  aoMudar: (valor: T) => void;
  cores?: Partial<Record<T, string>>;
  desabilitado?: boolean;
};

// Botões lado a lado para escolher uma opção só (nível, situação)
export function EscolhaOpcoes<T extends string>({
  opcoes,
  nomes,
  valor,
  aoMudar,
  cores,
  desabilitado,
}: Props<T>) {
  return (
    <View style={styles.linha} accessibilityRole="radiogroup">
      {opcoes.map((opcao) => {
        const ativo = opcao === valor;
        const cor = cores?.[opcao] ?? "#2563EB";
        return (
          <Pressable
            key={opcao}
            style={[
              styles.opcao,
              ativo && { backgroundColor: cor, borderColor: cor },
            ]}
            onPress={() => aoMudar(opcao)}
            disabled={desabilitado}
            accessibilityRole="radio"
            accessibilityState={{ checked: ativo }}
          >
            {!ativo && cores?.[opcao] ? (
              <View style={[styles.bolinha, { backgroundColor: cor }]} />
            ) : null}
            <Text style={[styles.texto, ativo && styles.textoAtivo]}>
              {nomes[opcao]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: "row",
    gap: 8,
  },
  opcao: {
    flex: 1,
    height: 44,
    flexDirection: "row",
    gap: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  bolinha: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  texto: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
  },
  textoAtivo: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
