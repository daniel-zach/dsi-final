import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import { Cabecalho } from "@/components/cabecalho";
import { FormularioRelato } from "@/components/formulario-relato";
import { useSession } from "@/contexts/sessionContext";
import { useBairroUsuario } from "@/hooks/useBairroUsuario";
import type { DadosRelato } from "@/lib/relatos";
import { criarRelato } from "@/services/relatos";

export default function NovoRelato() {
  const { user } = useSession();
  const { bairro } = useBairroUsuario();

  // Depois de criar, vai direto para o detalhe para adicionar os pontos
  async function salvar(dados: DadosRelato) {
    if (!user) return;
    const id = await criarRelato(user.uid, dados);
    router.replace(`/relatos/${id}`);
  }

  return (
    <View style={styles.tela}>
      <Cabecalho titulo="Novo relato" />
      {/* Começa com o bairro que a pessoa acompanha na Início */}
      <FormularioRelato
        bairroPadrao={bairro}
        textoBotao="Salvar relato"
        aoSalvar={salvar}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
});
