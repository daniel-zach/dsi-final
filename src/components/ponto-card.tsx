import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { NOME_NIVEL, NOME_SITUACAO, type Ponto } from "@/lib/relatos";
import { CORES_NIVEL, CORES_SITUACAO } from "@/theme";

// No celular o card funciona como os horários da aba Alertas:
// toca para editar e arrasta para a esquerda para excluir
export const MODO_MOBILE = Platform.OS !== "web";
const USAR_DRIVER_NATIVO = Platform.OS !== "web";

const LARGURA_ACAO_EXCLUIR = 88;
const LIMIAR_ABERTURA_ARRASTE = 44;
const LIMIAR_EXCLUSAO_ARRASTE = 128;

type Props = {
  ponto: Ponto;
  ocupado?: boolean;
  aoEditar: () => void;
  aoAlternarSituacao: () => void;
  // Web: pede confirmação antes
  aoExcluir: () => void;
  // Celular: o arraste já é a confirmação. Devolve false se deu erro
  aoExcluirArrastando: () => Promise<boolean>;
  aberto: boolean;
  aoAlterarAberto: (id: string | null) => void;
};

export function PontoCard(props: Props) {
  return MODO_MOBILE ? <PontoCardMobile {...props} /> : <PontoCardWeb {...props} />;
}

function Etiquetas({ ponto }: { ponto: Ponto }) {
  const corNivel = CORES_NIVEL[ponto.nivel];
  const corSituacao = CORES_SITUACAO[ponto.situacao];

  return (
    <>
      <Text style={styles.local}>{ponto.local}</Text>

      <View style={styles.etiquetas}>
        <View style={[styles.etiqueta, { backgroundColor: corNivel + "1A" }]}>
          <Ionicons name="water" size={13} color={corNivel} />
          <Text style={[styles.etiquetaTexto, { color: corNivel }]}>
            {NOME_NIVEL[ponto.nivel]}
          </Text>
        </View>
        <View
          style={[styles.etiqueta, { backgroundColor: corSituacao + "1A" }]}
        >
          <Text style={[styles.etiquetaTexto, { color: corSituacao }]}>
            {NOME_SITUACAO[ponto.situacao]}
          </Text>
        </View>
      </View>
    </>
  );
}

function BotaoSituacao({
  ponto,
  ocupado,
  aoAlternarSituacao,
}: Pick<Props, "ponto" | "ocupado" | "aoAlternarSituacao">) {
  const escoou = ponto.situacao === "escoou";

  return (
    <Pressable
      style={styles.acaoSituacao}
      onPress={aoAlternarSituacao}
      disabled={ocupado}
      hitSlop={6}
      accessibilityRole="button"
    >
      {ocupado ? (
        <ActivityIndicator size="small" color="#2563EB" />
      ) : (
        <>
          <Ionicons
            name={escoou ? "rainy-outline" : "checkmark-circle-outline"}
            size={16}
            color="#2563EB"
          />
          <Text style={styles.acaoTexto}>
            {escoou ? "Voltou a alagar" : "Marcar que escoou"}
          </Text>
        </>
      )}
    </Pressable>
  );
}

function PontoCardWeb({
  ponto,
  ocupado,
  aoEditar,
  aoAlternarSituacao,
  aoExcluir,
}: Props) {
  return (
    <View style={[styles.card, styles.cardBorda]}>
      <View style={[styles.faixa, { backgroundColor: CORES_NIVEL[ponto.nivel] }]} />

      <View style={styles.corpo}>
        {/* Na web cada Pressable vira <button>, então os botões não podem ficar um dentro do outro */}
        <Pressable
          style={({ pressed }) => [
            styles.areaEditar,
            pressed && styles.pressionado,
          ]}
          onPress={aoEditar}
          accessibilityRole="button"
          accessibilityLabel={`Editar ponto ${ponto.local}`}
        >
          <Etiquetas ponto={ponto} />
        </Pressable>

        <View style={styles.acoes}>
          <BotaoSituacao
            ponto={ponto}
            ocupado={ocupado}
            aoAlternarSituacao={aoAlternarSituacao}
          />

          <View style={styles.icones}>
            <Pressable
              onPress={aoEditar}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`Editar ponto ${ponto.local}`}
            >
              <Ionicons name="create-outline" size={19} color="#475569" />
            </Pressable>
            <Pressable
              onPress={aoExcluir}
              disabled={ocupado}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`Excluir ponto ${ponto.local}`}
            >
              <Ionicons name="trash-outline" size={19} color="#DC2626" />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

function PontoCardMobile({
  ponto,
  ocupado,
  aoEditar,
  aoAlternarSituacao,
  aoExcluirArrastando,
  aberto,
  aoAlterarAberto,
}: Props) {
  const { width: larguraTela } = useWindowDimensions();
  const [excluindo, setExcluindo] = useState(false);
  const deslocamentoX = useRef(new Animated.Value(0)).current;
  const deslocamentoBase = useRef(0);
  const abertoRef = useRef(aberto);

  // O PanResponder é criado uma vez só, então lê os valores atuais por aqui
  const atual = useRef({ larguraTela, excluindo, ocupado, aoAlterarAberto, aoExcluirArrastando, id: ponto.id });
  atual.current = { larguraTela, excluindo, ocupado, aoAlterarAberto, aoExcluirArrastando, id: ponto.id };

  function animarPara(destino: number) {
    Animated.spring(deslocamentoX, {
      toValue: destino,
      bounciness: 0,
      speed: 22,
      useNativeDriver: USAR_DRIVER_NATIVO,
    }).start();
  }

  function fecharAcao() {
    abertoRef.current = false;
    atual.current.aoAlterarAberto(null);
    animarPara(0);
  }

  function abrirAcao() {
    abertoRef.current = true;
    atual.current.aoAlterarAberto(atual.current.id);
    animarPara(-LARGURA_ACAO_EXCLUIR);
  }

  function executarExclusao() {
    if (atual.current.excluindo) return;
    setExcluindo(true);
    abertoRef.current = false;
    atual.current.aoAlterarAberto(null);

    Animated.timing(deslocamentoX, {
      toValue: -atual.current.larguraTela,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USAR_DRIVER_NATIVO,
    }).start(async ({ finished }) => {
      if (!finished) return;
      const ok = await atual.current.aoExcluirArrastando();
      // Se deu certo o card some da lista sozinho; se não, volta para o lugar
      if (!ok) {
        setExcluindo(false);
        animarPara(0);
      }
    });
  }

  // Outro card foi aberto: este fecha
  useEffect(() => {
    if (!aberto && abertoRef.current) {
      abertoRef.current = false;
      animarPara(0);
    }
  }, [aberto]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, { dx, dy }) => {
        if (atual.current.excluindo || atual.current.ocupado) return false;
        const ehHorizontal =
          Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2;
        if (!ehHorizontal) return false;
        return abertoRef.current ? true : dx < 0;
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        deslocamentoBase.current = abertoRef.current ? -LARGURA_ACAO_EXCLUIR : 0;
        deslocamentoX.stopAnimation();
      },
      onPanResponderMove: (_, { dx }) => {
        const limite = Math.max(atual.current.larguraTela * 0.65, 220);
        const proximoX = Math.min(
          0,
          Math.max(-limite, deslocamentoBase.current + dx),
        );
        deslocamentoX.setValue(proximoX);
      },
      onPanResponderRelease: (_, { dx, vx }) => {
        const posicaoFinal = Math.min(0, deslocamentoBase.current + dx);
        const arrasteRapido = vx < -0.75 && dx < -55;

        if (posicaoFinal <= -LIMIAR_EXCLUSAO_ARRASTE || arrasteRapido) {
          executarExclusao();
        } else if (posicaoFinal <= -LIMIAR_ABERTURA_ARRASTE) {
          abrirAcao();
        } else {
          fecharAcao();
        }
      },
      onPanResponderTerminate: () => {
        if (abertoRef.current) abrirAcao();
        else fecharAcao();
      },
    }),
  ).current;

  function aoTocar() {
    if (excluindo) return;
    if (abertoRef.current) {
      fecharAcao();
      return;
    }
    aoEditar();
  }

  // O vermelho só aparece quando o card começa a sair do lugar
  const opacidadeFundo = deslocamentoX.interpolate({
    inputRange: [-24, 0],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.deslizavel}>
      <Animated.View style={[styles.fundoExcluir, { opacity: opacidadeFundo }]}>
        <Pressable
          disabled={excluindo}
          onPress={executarExclusao}
          style={styles.botaoExcluirArraste}
          accessibilityRole="button"
          accessibilityLabel={`Excluir ponto ${ponto.local}`}
        >
          <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
          <Text style={styles.textoExcluirArraste}>Excluir</Text>
        </Pressable>
      </Animated.View>

      <Animated.View
        {...panResponder.panHandlers}
        style={[styles.card, { transform: [{ translateX: deslocamentoX }] }]}
      >
        <View style={[styles.faixa, { backgroundColor: CORES_NIVEL[ponto.nivel] }]} />

        <View style={styles.corpo}>
          <Pressable
            style={({ pressed }) => [
              styles.areaEditar,
              pressed && styles.pressionado,
            ]}
            onPress={aoTocar}
            accessibilityRole="button"
            accessibilityLabel={`Editar ponto ${ponto.local}`}
            accessibilityHint="Toque para editar ou arraste para a esquerda para excluir"
          >
            <Etiquetas ponto={ponto} />
          </Pressable>

          <View style={styles.acoes}>
            <BotaoSituacao
              ponto={ponto}
              ocupado={ocupado}
              aoAlternarSituacao={aoAlternarSituacao}
            />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  cardBorda: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
  },
  deslizavel: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  fundoExcluir: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#DC2626",
    alignItems: "flex-end",
    justifyContent: "center",
  },
  botaoExcluirArraste: {
    width: LARGURA_ACAO_EXCLUIR,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  textoExcluirArraste: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  pressionado: {
    opacity: 0.6,
  },
  areaEditar: {
    gap: 8,
  },
  faixa: {
    width: 6,
  },
  corpo: {
    flex: 1,
    padding: 14,
    gap: 8,
  },
  local: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  etiquetas: {
    flexDirection: "row",
    gap: 6,
  },
  etiqueta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  etiquetaTexto: {
    fontSize: 12,
    fontWeight: "700",
  },
  acoes: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  icones: {
    flexDirection: "row",
    gap: 18,
  },
  acaoSituacao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 24,
  },
  acaoTexto: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2563EB",
  },
});
