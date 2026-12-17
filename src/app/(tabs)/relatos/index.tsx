import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { MensagemInline } from "@/components/mensagem-inline";
import { MODO_MOBILE } from "@/components/card-deslizavel";
import { RelatoCard } from "@/components/relato-card";
import { useSession } from "@/contexts/sessionContext";
import { useRelatos } from "@/hooks/useRelatos";
import { mensagemErroBanco } from "@/lib/firebase-errors";
import { contar } from "@/lib/formato";
import { excluirRelato } from "@/services/relatos";

// Rota /relatos: lista dos relatos do usuário logado
export default function MeusRelatos() {
  const { relatos, carregando, erro } = useRelatos();
  const { user } = useSession();
  // No celular, só um card fica com o "Excluir" aparecendo por vez
  const [relatoAberto, setRelatoAberto] = useState<string | null>(null);
  const [erroExclusao, setErroExclusao] = useState("");

  // Arrastar até o fim já conta como confirmação, igual aos pontos
  async function excluirArrastando(id: string): Promise<boolean> {
    if (!user) return false;
    setErroExclusao("");
    try {
      await excluirRelato(user.uid, id);
      return true;
    } catch (e) {
      setErroExclusao(mensagemErroBanco(e));
      return false;
    }
  }

  const novoRelato = () => router.push("/relatos/novo");

  let conteudo;
  if (carregando) {
    conteudo = (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  } else if (relatos.length === 0 && !erro) {
    conteudo = (
      <View style={styles.vazio}>
        <View style={styles.vazioIcone}>
          <Ionicons name="water-outline" size={36} color="#2563EB" />
        </View>
        <Text style={styles.vazioTitulo}>Nenhum relato ainda</Text>
        <Text style={styles.vazioTexto}>
          Registre um alagamento que você viu: o bairro, o dia e os pontos onde
          a água acumulou.
        </Text>
        <View style={styles.vazioBotao}>
          <Button label="Registrar primeiro relato" onPress={novoRelato} />
        </View>
      </View>
    );
  } else {
    conteudo = (
      <FlatList
        data={relatos}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          MODO_MOBILE ? (
            <Text style={styles.dica}>
              Toque num relato para abrir ou arraste para a esquerda para excluir.
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <RelatoCard
            relato={item}
            onPress={() => router.push(`/relatos/${item.id}`)}
            aberto={relatoAberto === item.id}
            aoAlterarAberto={setRelatoAberto}
            aoExcluir={() => excluirArrastando(item.id)}
          />
        )}
      />
    );
  }

  return (
    <SafeAreaView style={styles.tela} edges={["top"]}>
      <View style={styles.topo}>
        <View style={styles.topoTextos}>
          <Text style={styles.titulo}>Meus relatos</Text>
          {relatos.length > 0 ? (
            <Text style={styles.subtitulo}>
              {contar(relatos.length, "alagamento registrado", "alagamentos registrados")}
            </Text>
          ) : null}
        </View>

        {relatos.length > 0 ? (
          <Pressable
            onPress={novoRelato}
            style={({ pressed }) => [styles.botaoNovo, pressed && styles.pressionado]}
            accessibilityRole="button"
            accessibilityLabel="Novo relato"
          >
            <Ionicons name="add" size={16} color="#2563EB" />
            <Text style={styles.botaoNovoTexto}>Novo</Text>
          </Pressable>
        ) : null}
      </View>

      {erro ? (
        <View style={styles.erro}>
          <MensagemInline tipo="erro" texto={erro} />
        </View>
      ) : null}

      {erroExclusao ? (
        <View style={styles.erro}>
          <MensagemInline
            tipo="erro"
            texto={erroExclusao}
            aoFechar={() => setErroExclusao("")}
          />
        </View>
      ) : null}

      {conteudo}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  topo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 4,
  },
  topoTextos: {
    flex: 1,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
  },
  subtitulo: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  botaoNovo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#EFF6FF",
  },
  botaoNovoTexto: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "700",
  },
  pressionado: {
    opacity: 0.6,
  },
  erro: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  dica: {
    fontSize: 13,
    color: "#64748B",
  },
  centro: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  lista: {
    padding: 20,
    paddingTop: 12,
    gap: 12,
  },
  vazio: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 8,
  },
  vazioIcone: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  vazioTitulo: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
  },
  vazioTexto: {
    fontSize: 15,
    lineHeight: 21,
    color: "#64748B",
    textAlign: "center",
  },
  vazioBotao: {
    alignSelf: "stretch",
    marginTop: 16,
  },
});
