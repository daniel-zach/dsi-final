import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { CardDeslizavel, MODO_MOBILE } from "@/components/card-deslizavel";
import { NOME_NIVEL, NOME_SITUACAO, type Ponto } from "@/lib/relatos";
import { CORES_NIVEL, CORES_SITUACAO } from "@/theme";

// No celular: toca para editar e arrasta para a esquerda para excluir
export { MODO_MOBILE };

type Props = {
  ponto: Ponto;
  ocupado?: boolean;
  aoEditar: () => void;
  aoAlternarSituacao: () => void;
  // Web: pede confirmação antes
  aoExcluir: () => void;
  // Celular: o arraste já é a confirmação. Devolve false se deu erro
  aoExcluirArrastando: () => Promise<boolean>;
  aberto: boolean;
  aoAlterarAberto: (id: string | null) => void;
};

export function PontoCard(props: Props) {
  return MODO_MOBILE ? <PontoCardMobile {...props} /> : <PontoCardWeb {...props} />;
}

function Etiquetas({ ponto }: { ponto: Ponto }) {
  const corNivel = CORES_NIVEL[ponto.nivel];
  const corSituacao = CORES_SITUACAO[ponto.situacao];

  return (
    <>
      <Text style={styles.local}>{ponto.local}</Text>

      <View style={styles.etiquetas}>
        <View style={[styles.etiqueta, { backgroundColor: corNivel + "1A" }]}>
          <Ionicons name="water" size={13} color={corNivel} />
          <Text style={[styles.etiquetaTexto, { color: corNivel }]}>
            {NOME_NIVEL[ponto.nivel]}
          </Text>
        </View>
        <View
          style={[styles.etiqueta, { backgroundColor: corSituacao + "1A" }]}
        >
          <Text style={[styles.etiquetaTexto, { color: corSituacao }]}>
            {NOME_SITUACAO[ponto.situacao]}
          </Text>
        </View>
      </View>
    </>
  );
}

function BotaoSituacao({
  ponto,
  ocupado,
  aoAlternarSituacao,
}: Pick<Props, "ponto" | "ocupado" | "aoAlternarSituacao">) {
  const escoou = ponto.situacao === "escoou";

  return (
    <Pressable
      style={styles.acaoSituacao}
      onPress={aoAlternarSituacao}
      disabled={ocupado}
      hitSlop={6}
      accessibilityRole="button"
    >
      {ocupado ? (
        <ActivityIndicator size="small" color="#2563EB" />
      ) : (
        <>
          <Ionicons
            name={escoou ? "rainy-outline" : "checkmark-circle-outline"}
            size={16}
            color="#2563EB"
          />
          <Text style={styles.acaoTexto}>
            {escoou ? "Voltou a alagar" : "Marcar que escoou"}
          </Text>
        </>
      )}
    </Pressable>
  );
}

function PontoCardWeb({
  ponto,
  ocupado,
  aoEditar,
  aoAlternarSituacao,
  aoExcluir,
}: Props) {
  return (
    <View style={[styles.card, styles.cardBorda]}>
      <View style={[styles.faixa, { backgroundColor: CORES_NIVEL[ponto.nivel] }]} />

      <View style={styles.corpo}>
        {/* Na web cada Pressable vira <button>, então os botões não podem ficar um dentro do outro */}
        <Pressable
          style={({ pressed }) => [
            styles.areaEditar,
            pressed && styles.pressionado,
          ]}
          onPress={aoEditar}
          accessibilityRole="button"
          accessibilityLabel={`Editar ponto ${ponto.local}`}
        >
          <Etiquetas ponto={ponto} />
        </Pressable>

        <View style={styles.acoes}>
          <BotaoSituacao
            ponto={ponto}
            ocupado={ocupado}
            aoAlternarSituacao={aoAlternarSituacao}
          />

          <View style={styles.icones}>
            <Pressable
              onPress={aoEditar}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`Editar ponto ${ponto.local}`}
            >
              <Ionicons name="create-outline" size={19} color="#475569" />
            </Pressable>
            <Pressable
              onPress={aoExcluir}
              disabled={ocupado}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`Excluir ponto ${ponto.local}`}
            >
              <Ionicons name="trash-outline" size={19} color="#DC2626" />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

function PontoCardMobile({
  ponto,
  ocupado,
  aoEditar,
  aoAlternarSituacao,
  aoExcluirArrastando,
  aberto,
  aoAlterarAberto,
}: Props) {
  return (
    <CardDeslizavel
      id={ponto.id}
      rotulo={`ponto ${ponto.local}`}
      aberto={aberto}
      aoAlterarAberto={aoAlterarAberto}
      aoExcluir={aoExcluirArrastando}
      desabilitado={ocupado}
      estilo={styles.raio}
    >
      {(tocar) => (
        <View style={styles.card}>
          <View style={[styles.faixa, { backgroundColor: CORES_NIVEL[ponto.nivel] }]} />

          <View style={styles.corpo}>
            <Pressable
              style={({ pressed }) => [
                styles.areaEditar,
                pressed && styles.pressionado,
              ]}
              onPress={() => tocar(aoEditar)}
              accessibilityRole="button"
              accessibilityLabel={`Editar ponto ${ponto.local}`}
              accessibilityHint="Toque para editar ou arraste para a esquerda para excluir"
            >
              <Etiquetas ponto={ponto} />
            </Pressable>

            <View style={styles.acoes}>
              <BotaoSituacao
                ponto={ponto}
                ocupado={ocupado}
                aoAlternarSituacao={aoAlternarSituacao}
              />
            </View>
          </View>
        </View>
      )}
    </CardDeslizavel>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  cardBorda: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
  },
  raio: {
    borderRadius: 14,
  },
  pressionado: {
    opacity: 0.6,
  },
  areaEditar: {
    gap: 8,
  },
  faixa: {
    width: 6,
  },
  corpo: {
    flex: 1,
    padding: 14,
    gap: 8,
  },
  local: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  etiquetas: {
    flexDirection: "row",
    gap: 6,
  },
  etiqueta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  etiquetaTexto: {
    fontSize: 12,
    fontWeight: "700",
  },
  acoes: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  icones: {
    flexDirection: "row",
    gap: 18,
  },
  acaoSituacao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 24,
  },
  acaoTexto: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2563EB",
  },
});
