import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { useMonitorGatilhoAlertas } from "@/hooks/useNotificacoesAlerta";

type NomeIcone = keyof typeof Ionicons.glyphMap;

function icone(nome: NomeIcone) {
  return ({ color, size }: { color: unknown; size: number }) => (
    <Ionicons
      name={nome}
      size={size}
      color={typeof color === "string" ? color : "#94A3B8"}
    />
  );
}

export default function TabLayout() {
  // Fica montado enquanto a pessoa estiver logada, em qualquer aba
  useMonitorGatilhoAlertas();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#2F6BFF",
        tabBarInactiveTintColor: "#94A3B8",
      }}
    >
      <Tabs.Screen
        name="home"
        options={{ title: "Início", tabBarIcon: icone("home-outline") }}
      />
      <Tabs.Screen
        name="relatos"
        options={{ title: "Relatos", tabBarIcon: icone("water-outline") }}
      />
      <Tabs.Screen
        name="alertas"
        options={{
          title: "Alertas",
          tabBarIcon: icone("notifications-outline"),
        }}
      />
    </Tabs>
  );
}
