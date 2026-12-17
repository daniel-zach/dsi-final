import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { Cabecalho, voltar } from "@/components/cabecalho";
import { FormularioRelato } from "@/components/formulario-relato";
import { MensagemInline } from "@/components/mensagem-inline";
import { useSession } from "@/contexts/sessionContext";
import { useRelato } from "@/hooks/useRelatos";
import type { DadosRelato } from "@/lib/relatos";
import { atualizarRelato } from "@/services/relatos";

export default function EditarRelato() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useSession();
  const { relato, carregando, erro } = useRelato(id);

  async function salvar(dados: DadosRelato) {
    if (!user) return;
    await atualizarRelato(user.uid, id, dados);
    voltar();
  }

  let conteudo;
  if (carregando) {
    conteudo = (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  } else if (!relato) {
    conteudo = (
      <View style={styles.aviso}>
        <MensagemInline
          tipo="erro"
          texto={erro || "Esse relato não existe mais."}
        />
        <Button label="Voltar" variant="white" onPress={voltar} />
      </View>
    );
  } else {
    // Só usa os dados na abertura; mudanças no banco depois disso não apagam o que a pessoa digitou
    conteudo = (
      <FormularioRelato
        key={relato.id}
        inicial={relato}
        textoBotao="Salvar alterações"
        aoSalvar={salvar}
      />
    );
  }

  return (
    <View style={styles.tela}>
      <Cabecalho titulo="Editar relato" />
      {conteudo}
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  centro: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  aviso: {
    padding: 20,
    gap: 12,
  },
});
