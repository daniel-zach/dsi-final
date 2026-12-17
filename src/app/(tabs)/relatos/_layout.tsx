import { Stack } from "expo-router";

// Garante a lista por baixo quando a pessoa chega direto em "novo" pela Início
export const unstable_settings = {
  initialRouteName: "index",
};

// Pilha da aba Relatos: lista, novo relato, detalhe e edição
export default function RelatosLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
