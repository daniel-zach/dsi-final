import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Props = {
  visivel: boolean;
  titulo: string;
  texto: string;
  textoConfirmar?: string;
  carregando?: boolean;
  aoConfirmar: () => void;
  aoCancelar: () => void;
};

// Pergunta antes de apagar. Usado no lugar do Alert, que não funciona na web.
export function ConfirmarModal({
  visivel,
  titulo,
  texto,
  textoConfirmar = "Excluir",
  carregando = false,
  aoConfirmar,
  aoCancelar,
}: Props) {
  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!carregando) aoCancelar();
      }}
    >
      <View style={styles.fundo}>
        <View style={styles.caixa} accessibilityRole="alert">
          <Text style={styles.titulo}>{titulo}</Text>
          <Text style={styles.texto}>{texto}</Text>

          <View style={styles.botoes}>
            <Pressable
              style={[styles.botao, styles.cancelar]}
              onPress={aoCancelar}
              disabled={carregando}
              accessibilityRole="button"
            >
              <Text style={styles.cancelarTexto}>Cancelar</Text>
            </Pressable>

            <Pressable
              style={[styles.botao, styles.confirmar]}
              onPress={aoConfirmar}
              disabled={carregando}
              accessibilityRole="button"
            >
              {carregando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.confirmarTexto}>{textoConfirmar}</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  caixa: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    gap: 8,
  },
  titulo: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  texto: {
    fontSize: 15,
    lineHeight: 21,
    color: "#475569",
  },
  botoes: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  botao: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelar: {
    backgroundColor: "#F1F5F9",
  },
  cancelarTexto: {
    fontSize: 15,
    fontWeight: "700",
    color: "#334155",
  },
  confirmar: {
    backgroundColor: "#DC2626",
  },
  confirmarTexto: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
