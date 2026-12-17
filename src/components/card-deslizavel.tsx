import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

// Mesmo gesto dos horários da aba Alertas: arrasta para a esquerda para excluir
export const MODO_MOBILE = Platform.OS !== "web";
const USAR_DRIVER_NATIVO = Platform.OS !== "web";

const LARGURA_ACAO_EXCLUIR = 88;
const LIMIAR_ABERTURA_ARRASTE = 44;
const LIMIAR_EXCLUSAO_ARRASTE = 128;

type Props = {
  id: string;
  rotulo: string;
  aberto: boolean;
  aoAlterarAberto: (id: string | null) => void;
  // Devolve false se deu erro, para o card voltar ao lugar
  aoExcluir: () => Promise<boolean>;
  desabilitado?: boolean;
  estilo?: StyleProp<ViewStyle>;
  // Recebe a função de toque: fecha o "Excluir" se estiver aberto, senão faz a ação
  children: (tocar: (acao: () => void) => void) => ReactNode;
};

export function CardDeslizavel({
  id,
  rotulo,
  aberto,
  aoAlterarAberto,
  aoExcluir,
  desabilitado,
  estilo,
  children,
}: Props) {
  const { width: larguraTela } = useWindowDimensions();
  const [excluindo, setExcluindo] = useState(false);
  const deslocamentoX = useRef(new Animated.Value(0)).current;
  const deslocamentoBase = useRef(0);
  const abertoRef = useRef(aberto);

  // O PanResponder é criado uma vez só, então lê os valores atuais por aqui
  const atual = useRef({ larguraTela, excluindo, desabilitado, aoAlterarAberto, aoExcluir, id });
  atual.current = { larguraTela, excluindo, desabilitado, aoAlterarAberto, aoExcluir, id };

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
      const ok = await atual.current.aoExcluir();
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
        if (atual.current.excluindo || atual.current.desabilitado) return false;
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

  function tocar(acao: () => void) {
    if (excluindo) return;
    if (abertoRef.current) {
      fecharAcao();
      return;
    }
    acao();
  }

  // O vermelho só aparece quando o card começa a sair do lugar
  const opacidadeFundo = deslocamentoX.interpolate({
    inputRange: [-24, 0],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  return (
    <View style={[styles.moldura, estilo]}>
      <Animated.View style={[styles.fundoExcluir, { opacity: opacidadeFundo }]}>
        <Pressable
          disabled={excluindo}
          onPress={executarExclusao}
          style={styles.botaoExcluir}
          accessibilityRole="button"
          accessibilityLabel={`Excluir ${rotulo}`}
        >
          <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
          <Text style={styles.textoExcluir}>Excluir</Text>
        </Pressable>
      </Animated.View>

      <Animated.View
        {...panResponder.panHandlers}
        style={[styles.conteudo, { transform: [{ translateX: deslocamentoX }] }]}
      >
        {children(tocar)}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  moldura: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  conteudo: {
    backgroundColor: "#FFFFFF",
  },
  fundoExcluir: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#DC2626",
    alignItems: "flex-end",
    justifyContent: "center",
  },
  botaoExcluir: {
    width: LARGURA_ACAO_EXCLUIR,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  textoExcluir: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
