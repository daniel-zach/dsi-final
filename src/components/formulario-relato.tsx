import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Input } from "@/components/input";
import { MensagemInline } from "@/components/mensagem-inline";
import { SeletorBairroModal } from "@/components/seletor-bairro-modal";
import { mensagemErroBanco } from "@/lib/firebase-errors";
import { formatarData, lerData, mascaraData, mesmoDia } from "@/lib/formato";
import {
  LIMITE_DESCRICAO,
  LIMITE_TITULO,
  prepararRelato,
  validarRelato,
  type DadosRelato,
} from "@/lib/relatos";

type Props = {
  inicial?: DadosRelato;
  textoBotao: string;
  aoSalvar: (dados: DadosRelato) => Promise<void>;
};

// Mesmo formulário para criar e para editar um relato
export function FormularioRelato({ inicial, textoBotao, aoSalvar }: Props) {
  const insets = useSafeAreaInsets();
  const [titulo, setTitulo] = useState(inicial?.titulo ?? "");
  const [bairro, setBairro] = useState(inicial?.bairro ?? "");
  const [dataTexto, setDataTexto] = useState(
    formatarData(inicial?.data ?? new Date()),
  );
  const [descricao, setDescricao] = useState(inicial?.descricao ?? "");
  const [seletorAberto, setSeletorAberto] = useState(false);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  // Se o dia não mudou, guarda a hora original; se for hoje, a hora atual
  function dataEscolhida(): Date | null {
    const lida = lerData(dataTexto);
    if (!lida) return null;
    if (inicial && mesmoDia(lida, inicial.data)) return inicial.data;
    if (mesmoDia(lida, new Date())) return new Date();
    return lida;
  }

  async function salvar() {
    if (salvando) return;

    const data = dataEscolhida();
    if (!data) {
      setErro("Informe a data no formato dd/mm/aaaa.");
      return;
    }

    const dados = prepararRelato({ titulo, bairro, data, descricao });
    const problema = validarRelato(dados);
    if (problema) {
      setErro(problema);
      return;
    }

    setErro("");
    setSalvando(true);
    try {
      await aoSalvar(dados);
    } catch (e) {
      setErro(mensagemErroBanco(e));
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.select({ ios: "padding", android: "height" })}
    >
      <ScrollView
        contentContainerStyle={[
          styles.conteudo,
          { paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.rotuloLinha}>
          <Text style={styles.rotulo}>Título</Text>
          <Text style={styles.contador}>
            {titulo.length}/{LIMITE_TITULO}
          </Text>
        </View>
        <Input
          placeholder="Ex.: Chuva forte na Av. Caxangá"
          value={titulo}
          maxLength={LIMITE_TITULO}
          editable={!salvando}
          onChangeText={(t) => {
            setTitulo(t);
            setErro("");
          }}
        />

        <Text style={styles.rotulo}>Bairro</Text>
        <Pressable
          style={styles.campoBairro}
          onPress={() => setSeletorAberto(true)}
          disabled={salvando}
          accessibilityRole="button"
          accessibilityLabel="Escolher bairro"
        >
          <Ionicons name="location-outline" size={20} color="#64748B" />
          <Text
            style={[styles.bairroTexto, !bairro && styles.bairroVazio]}
            numberOfLines={1}
          >
            {bairro || "Escolha o bairro"}
          </Text>
          <Ionicons name="chevron-down" size={18} color="#64748B" />
        </Pressable>

        <Text style={styles.rotulo}>Data do alagamento</Text>
        <View style={styles.linhaData}>
          <Input
            style={styles.campoData}
            placeholder="dd/mm/aaaa"
            value={dataTexto}
            keyboardType="number-pad"
            maxLength={10}
            editable={!salvando}
            onChangeText={(t) => {
              setDataTexto(mascaraData(t));
              setErro("");
            }}
          />
          <Pressable
            style={styles.botaoHoje}
            onPress={() => setDataTexto(formatarData(new Date()))}
            disabled={salvando}
            accessibilityRole="button"
          >
            <Text style={styles.botaoHojeTexto}>Hoje</Text>
          </Pressable>
        </View>

        <View style={styles.rotuloLinha}>
          <Text style={styles.rotulo}>Descrição (opcional)</Text>
          <Text style={styles.contador}>
            {descricao.length}/{LIMITE_DESCRICAO}
          </Text>
        </View>
        <Input
          style={styles.descricao}
          placeholder="Como estava a rua, o trânsito..."
          value={descricao}
          multiline
          maxLength={LIMITE_DESCRICAO}
          textAlignVertical="top"
          editable={!salvando}
          onChangeText={(t) => {
            setDescricao(t);
            setErro("");
          }}
        />

        {erro ? <MensagemInline tipo="erro" texto={erro} /> : null}

        <View style={styles.botao}>
          <Button label={textoBotao} loading={salvando} onPress={salvar} />
        </View>
      </ScrollView>

      <SeletorBairroModal
        visivel={seletorAberto}
        bairroAtual={bairro}
        aoFechar={() => setSeletorAberto(false)}
        aoSelecionar={(b) => {
          setBairro(b);
          setErro("");
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  conteudo: {
    padding: 20,
    gap: 8,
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
    marginTop: 10,
  },
  contador: {
    fontSize: 12,
    color: "#94A3B8",
  },
  campoBairro: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  bairroTexto: {
    flex: 1,
    fontSize: 16,
    color: "#0F172A",
  },
  bairroVazio: {
    color: "#94A3B8",
  },
  linhaData: {
    flexDirection: "row",
    gap: 8,
  },
  campoData: {
    flex: 1,
    width: undefined,
  },
  botaoHoje: {
    height: 52,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  botaoHojeTexto: {
    color: "#1D4ED8",
    fontWeight: "700",
    fontSize: 15,
  },
  descricao: {
    height: 120,
    paddingTop: 12,
  },
  botao: {
    marginTop: 16,
  },
});
