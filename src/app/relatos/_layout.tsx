import { Stack } from "expo-router";

// Pilha da área logada. As telas de novo/editar/detalhe entram aqui na etapa 4.
export default function RelatosLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
