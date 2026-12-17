import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { EscolhaOpcoes } from "@/components/escolha-opcoes";
import { Input } from "@/components/input";
import { MensagemInline } from "@/components/mensagem-inline";
import { mensagemErroBanco } from "@/lib/firebase-errors";
import {
  LIMITE_LOCAL,
  NIVEIS,
  NOME_NIVEL,
  NOME_SITUACAO,
  prepararPonto,
  SITUACOES,
  validarPonto,
  type DadosPonto,
  type Nivel,
  type Ponto,
  type Situacao,
} from "@/lib/relatos";
import { CORES_NIVEL, CORES_SITUACAO } from "@/theme";

type Props = {
  visivel: boolean;
  // null quando é um ponto novo
  ponto: Ponto | null;
  aoFechar: () => void;
  aoSalvar: (dados: DadosPonto) => Promise<void>;
};

export function PontoModal({ visivel, ponto, aoFechar, aoSalvar }: Props) {
  const insets = useSafeAreaInsets();
  const [local, setLocal] = useState("");
  const [nivel, setNivel] = useState<Nivel>("tornozelo");
  const [situacao, setSituacao] = useState<Situacao>("alagado");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  // Toda vez que abre, começa com os dados do ponto (ou vazio)
  useEffect(() => {
    if (!visivel) return;
    setLocal(ponto?.local ?? "");
    setNivel(ponto?.nivel ?? "tornozelo");
    setSituacao(ponto?.situacao ?? "alagado");
    setErro("");
    setSalvando(false);
  }, [visivel, ponto]);

  function fechar() {
    if (!salvando) aoFechar();
  }

  async function salvar() {
    if (salvando) return;
    const dados = prepararPonto({ local, nivel, situacao });
    const problema = validarPonto(dados);
    if (problema) {
      setErro(problema);
      return;
    }

    setErro("");
    setSalvando(true);
    try {
      await aoSalvar(dados);
      setSalvando(false);
      aoFechar();
    } catch (e) {
      setErro(mensagemErroBanco(e));
      setSalvando(false);
    }
  }

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={fechar}
    >
      <KeyboardAvoidingView
        style={styles.fundo}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={styles.areaFechar} onPress={fechar} />

        <View style={[styles.folha, { paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.alca} />
          <Text style={styles.titulo}>
            {ponto ? "Editar ponto" : "Novo ponto alagado"}
          </Text>

          <View style={styles.rotuloLinha}>
            <Text style={styles.rotulo}>Local</Text>
            <Text style={styles.contador}>
              {local.length}/{LIMITE_LOCAL}
            </Text>
          </View>
          <Input
            placeholder="Ex.: Esquina da Rua X com a Av. Y"
            value={local}
            maxLength={LIMITE_LOCAL}
            editable={!salvando}
            autoFocus={!ponto}
            onChangeText={(t) => {
              setLocal(t);
              setErro("");
            }}
          />

          <Text style={styles.rotulo}>Nível da água</Text>
          <EscolhaOpcoes
            opcoes={NIVEIS}
            nomes={NOME_NIVEL}
            cores={CORES_NIVEL}
            valor={nivel}
            aoMudar={setNivel}
            desabilitado={salvando}
          />

          <Text style={styles.rotulo}>Situação</Text>
          <EscolhaOpcoes
            opcoes={SITUACOES}
            nomes={NOME_SITUACAO}
            cores={CORES_SITUACAO}
            valor={situacao}
            aoMudar={setSituacao}
            desabilitado={salvando}
          />

          {erro ? <MensagemInline tipo="erro" texto={erro} /> : null}

          <View style={styles.botoes}>
            <Button
              label={ponto ? "Salvar alterações" : "Adicionar ponto"}
              loading={salvando}
              onPress={salvar}
            />
            <Button
              label="Cancelar"
              variant="white"
              onPress={fechar}
              disabled={salvando}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.4)",
  },
  areaFechar: {
    flex: 1,
  },
  folha: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 8,
  },
  alca: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#CBD5E1",
    alignSelf: "center",
    marginBottom: 6,
  },
  titulo: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  rotuloLinha: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  rotulo: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
    marginTop: 8,
  },
  contador: {
    fontSize: 12,
    color: "#94A3B8",
  },
  botoes: {
    marginTop: 12,
    gap: 4,
  },
});
