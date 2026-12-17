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
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { MensagemInline } from "@/components/mensagem-inline";
import { MODO_MOBILE } from "@/components/card-deslizavel";
import { RelatoCard } from "@/components/relato-card";
import { useSession } from "@/contexts/sessionContext";
import { useRelatos } from "@/hooks/useRelatos";
import { mensagemErroBanco } from "@/lib/firebase-errors";
import { excluirRelato } from "@/services/relatos";

// Rota /relatos: lista dos relatos do usuário logado
export default function MeusRelatos() {
  const { user, logout } = useSession();
  const { relatos, carregando, erro } = useRelatos();
  const insets = useSafeAreaInsets();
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
    <View style={styles.tela}>
      <View style={[styles.topo, { paddingTop: insets.top + 16 }]}>
        <View style={styles.topoTextos}>
          <Text style={styles.titulo}>Meus relatos</Text>
          <Text style={styles.subtitulo} numberOfLines={1}>
            {user?.email}
          </Text>
        </View>
        <Pressable
          style={styles.sair}
          onPress={() => logout()}
          hitSlop={6}
          accessibilityRole="button"
        >
          <Ionicons name="log-out-outline" size={18} color="#2563EB" />
          <Text style={styles.sairTexto}>Sair</Text>
        </Pressable>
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

      {relatos.length > 0 ? (
        <View style={[styles.rodape, { paddingBottom: insets.bottom + 16 }]}>
          <Button label="Novo relato" onPress={novoRelato} />
        </View>
      ) : null}
    </View>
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
    paddingBottom: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E2E8F0",
  },
  topoTextos: {
    flex: 1,
  },
  titulo: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0F172A",
  },
  subtitulo: {
    fontSize: 14,
    color: "#64748B",
  },
  sair: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#EFF6FF",
  },
  sairTexto: {
    color: "#2563EB",
    fontWeight: "700",
  },
  erro: {
    paddingHorizontal: 20,
    paddingTop: 16,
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
  rodape: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: "#FFFFFF",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E2E8F0",
  },
});
