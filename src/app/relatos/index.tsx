import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/button";
import { LogoPlaceholder } from "@/components/logo-placeholder";
import { MensagemInline } from "@/components/mensagem-inline";
import { useSession } from "@/contexts/sessionContext";

// Rota /relatos — tela inicial da área logada.
// Por enquanto só confirma que login, cadastro e sessão funcionam.
// A lista de relatos (CRUD) substitui este conteúdo na etapa 4.
export default function MeusRelatos() {
  const { user, logout } = useSession();

  return (
    <View style={styles.container}>
      <LogoPlaceholder size={72} />

      <Text style={styles.titulo}>Meus relatos</Text>
      <Text style={styles.subtitulo}>Conectado como {user?.email}</Text>

      <MensagemInline
        tipo="info"
        titulo="Em construção"
        texto="Aqui vai aparecer a lista dos seus relatos de alagamento."
      />

      <View style={styles.rodape}>
        <Button label="Sair" variant="white" onPress={logout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 24,
    paddingTop: 64,
    gap: 12,
  },
  titulo: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 8,
  },
  subtitulo: {
    fontSize: 15,
    color: "#64748B",
    marginBottom: 8,
  },
  rodape: {
    marginTop: "auto",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 12,
  },
});
