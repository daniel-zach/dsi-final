import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { BotaoIcone, Cabecalho, voltar } from "@/components/cabecalho";
import { ConfirmarModal } from "@/components/confirmar-modal";
import { MensagemInline } from "@/components/mensagem-inline";
import { MODO_MOBILE, PontoCard } from "@/components/ponto-card";
import { PontoModal } from "@/components/ponto-modal";
import { useSession } from "@/contexts/sessionContext";
import { usePontos } from "@/hooks/usePontos";
import { useRelato } from "@/hooks/useRelatos";
import { mensagemErroBanco } from "@/lib/firebase-errors";
import { contar, formatarData } from "@/lib/formato";
import { NIVEIS, NOME_NIVEL, type DadosPonto, type Ponto } from "@/lib/relatos";
import {
  alterarSituacao,
  atualizarPonto,
  criarPonto,
  excluirPonto,
} from "@/services/pontos";
import { excluirRelato } from "@/services/relatos";
import { CORES_NIVEL } from "@/theme";

type AlvoExclusao = { tipo: "relato" } | { tipo: "ponto"; ponto: Ponto };

export default function DetalheRelato() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useSession();
  const uid = user?.uid ?? "";
  const insets = useSafeAreaInsets();

  const { relato, carregando, erro: erroRelato } = useRelato(id);
  const {
    pontos,
    carregando: carregandoPontos,
    erro: erroPontos,
  } = usePontos(id);

  const [modalPonto, setModalPonto] = useState(false);
  const [pontoEditado, setPontoEditado] = useState<Ponto | null>(null);
  const [pontoOcupado, setPontoOcupado] = useState<string | null>(null);
  // No celular, só um card fica com o "Excluir" aparecendo por vez
  const [pontoAberto, setPontoAberto] = useState<string | null>(null);

  // O alvo fica guardado enquanto a janela some, para o texto não piscar
  const [alvo, setAlvo] = useState<AlvoExclusao>({ tipo: "relato" });
  const [confirmando, setConfirmando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const [erro, setErro] = useState("");

  function abrirNovoPonto() {
    setPontoEditado(null);
    setModalPonto(true);
  }

  function abrirEdicaoPonto(ponto: Ponto) {
    setPontoEditado(ponto);
    setModalPonto(true);
  }

  async function salvarPonto(dados: DadosPonto) {
    if (pontoEditado) await atualizarPonto(uid, id, pontoEditado.id, dados);
    else await criarPonto(uid, id, dados);
  }

  async function alternarSituacao(ponto: Ponto) {
    setPontoOcupado(ponto.id);
    setErro("");
    try {
      const nova = ponto.situacao === "alagado" ? "escoou" : "alagado";
      await alterarSituacao(uid, id, ponto.id, nova);
    } catch (e) {
      setErro(mensagemErroBanco(e));
    } finally {
      setPontoOcupado(null);
    }
  }

  // Arrastar o card até o fim já conta como confirmação, igual aos horários
  async function excluirArrastando(ponto: Ponto): Promise<boolean> {
    setErro("");
    try {
      await excluirPonto(uid, id, ponto.id);
      return true;
    } catch (e) {
      setErro(mensagemErroBanco(e));
      return false;
    }
  }

  function pedirExclusao(novoAlvo: AlvoExclusao) {
    setAlvo(novoAlvo);
    setConfirmando(true);
  }

  async function confirmarExclusao() {
    setExcluindo(true);
    setErro("");
    try {
      if (alvo.tipo === "relato") {
        // Evita mostrar "não existe mais" enquanto a tela sai
        setSaindo(true);
        await excluirRelato(uid, id);
        setConfirmando(false);
        voltar();
      } else {
        await excluirPonto(uid, id, alvo.ponto.id);
        setConfirmando(false);
      }
    } catch (e) {
      setSaindo(false);
      setConfirmando(false);
      setErro(mensagemErroBanco(e));
    } finally {
      setExcluindo(false);
    }
  }

  if (carregando || (!relato && saindo)) {
    return (
      <View style={styles.tela}>
        <Cabecalho titulo="Relato" />
        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      </View>
    );
  }

  if (!relato) {
    return (
      <View style={styles.tela}>
        <Cabecalho titulo="Relato" />
        <View style={styles.conteudo}>
          <MensagemInline
            tipo="erro"
            texto={erroRelato || "Esse relato não existe mais."}
          />
          <Button label="Voltar" variant="white" onPress={voltar} />
        </View>
      </View>
    );
  }

  const textoConfirmacao =
    alvo.tipo === "relato"
      ? pontos.length > 0
        ? `O relato e ${pontos.length === 1 ? "o ponto ligado" : `os ${pontos.length} pontos ligados`} a ele serão apagados. Não dá para desfazer.`
        : "O relato será apagado. Não dá para desfazer."
      : `O ponto "${alvo.ponto.local}" será apagado deste relato.`;

  return (
    <View style={styles.tela}>
      <Cabecalho
        titulo="Relato"
        direita={
          <>
            <BotaoIcone
              icone="create-outline"
              rotulo="Editar relato"
              onPress={() => router.push(`/relatos/${id}/editar`)}
            />
            <BotaoIcone
              icone="trash-outline"
              rotulo="Excluir relato"
              cor="#DC2626"
              onPress={() => pedirExclusao({ tipo: "relato" })}
            />
          </>
        }
      />

      <ScrollView
        contentContainerStyle={[
          styles.conteudo,
          { paddingBottom: insets.bottom + 32 },
        ]}
      >
        {erro ? (
          <MensagemInline
            tipo="erro"
            texto={erro}
            aoFechar={() => setErro("")}
          />
        ) : null}

        <View style={styles.resumo}>
          <Text style={styles.titulo}>{relato.titulo}</Text>
          <View style={styles.info}>
            <Ionicons name="location-outline" size={16} color="#64748B" />
            <Text style={styles.infoTexto}>{relato.bairro}</Text>
          </View>
          <View style={styles.info}>
            <Ionicons name="calendar-outline" size={16} color="#64748B" />
            <Text style={styles.infoTexto}>{formatarData(relato.data)}</Text>
          </View>
          {relato.descricao ? (
            <Text style={styles.descricao}>{relato.descricao}</Text>
          ) : null}
        </View>

        <Text style={styles.secao}>
          Pontos alagados
          {pontos.length > 0 ? ` (${pontos.length})` : ""}
        </Text>

        <View style={styles.legenda}>
          {NIVEIS.map((nivel) => (
            <View key={nivel} style={styles.legendaItem}>
              <View
                style={[styles.legendaCor, { backgroundColor: CORES_NIVEL[nivel] }]}
              />
              <Text style={styles.legendaTexto}>{NOME_NIVEL[nivel]}</Text>
            </View>
          ))}
        </View>

        {MODO_MOBILE && pontos.length > 0 ? (
          <Text style={styles.dica}>
            Toque num ponto para editar ou arraste para a esquerda para excluir.
          </Text>
        ) : null}

        {erroPontos ? <MensagemInline tipo="erro" texto={erroPontos} /> : null}

        {carregandoPontos ? (
          <ActivityIndicator color="#2563EB" style={styles.carregandoPontos} />
        ) : pontos.length === 0 ? (
          <Text style={styles.semPontos}>
            Nenhum ponto ainda. Adicione os lugares onde a água acumulou.
          </Text>
        ) : (
          pontos.map((ponto) => (
            <PontoCard
              key={ponto.id}
              ponto={ponto}
              ocupado={pontoOcupado === ponto.id}
              aoEditar={() => abrirEdicaoPonto(ponto)}
              aoAlternarSituacao={() => alternarSituacao(ponto)}
              aoExcluir={() => pedirExclusao({ tipo: "ponto", ponto })}
              aoExcluirArrastando={() => excluirArrastando(ponto)}
              aberto={pontoAberto === ponto.id}
              aoAlterarAberto={setPontoAberto}
            />
          ))
        )}

        <View style={styles.botaoAdicionar}>
          <Button label="Adicionar ponto" onPress={abrirNovoPonto} />
        </View>
      </ScrollView>

      <PontoModal
        visivel={modalPonto}
        ponto={pontoEditado}
        aoFechar={() => setModalPonto(false)}
        aoSalvar={salvarPonto}
      />

      <ConfirmarModal
        visivel={confirmando}
        titulo={alvo.tipo === "relato" ? "Excluir relato?" : "Excluir ponto?"}
        texto={textoConfirmacao}
        carregando={excluindo}
        aoConfirmar={confirmarExclusao}
        aoCancelar={() => setConfirmando(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  centro: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  conteudo: {
    padding: 20,
    gap: 12,
  },
  resumo: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  titulo: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  infoTexto: {
    fontSize: 15,
    color: "#475569",
  },
  descricao: {
    fontSize: 15,
    lineHeight: 22,
    color: "#334155",
    marginTop: 6,
  },
  secao: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 8,
  },
  legenda: {
    flexDirection: "row",
    gap: 14,
  },
  legendaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendaCor: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendaTexto: {
    fontSize: 13,
    color: "#475569",
  },
  dica: {
    fontSize: 13,
    color: "#64748B",
  },
  carregandoPontos: {
    paddingVertical: 20,
  },
  semPontos: {
    fontSize: 15,
    color: "#64748B",
    paddingVertical: 8,
  },
  botaoAdicionar: {
    marginTop: 4,
  },
});
