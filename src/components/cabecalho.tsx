import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Volta uma tela; se a pessoa abriu o link direto (web), cai na lista
export function voltar() {
  if (router.canGoBack()) router.back();
  else router.replace("/relatos");
}

type Props = {
  titulo: string;
  direita?: ReactNode;
};

export function Cabecalho({ titulo, direita }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <BotaoIcone icone="arrow-back" rotulo="Voltar" onPress={voltar} />
      <Text style={styles.titulo} numberOfLines={1}>
        {titulo}
      </Text>
      <View style={styles.direita}>{direita}</View>
    </View>
  );
}

type BotaoIconeProps = {
  icone: keyof typeof Ionicons.glyphMap;
  rotulo: string;
  onPress: () => void;
  cor?: string;
  disabled?: boolean;
};

export function BotaoIcone({
  icone,
  rotulo,
  onPress,
  cor = "#0F172A",
  disabled,
}: BotaoIconeProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.botao,
        (pressed || disabled) && styles.botaoApagado,
      ]}
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
    >
      <Ionicons name={icone} size={20} color={cor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E2E8F0",
  },
  titulo: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  direita: {
    flexDirection: "row",
    gap: 8,
  },
  botao: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  botaoApagado: {
    opacity: 0.6,
  },
});
