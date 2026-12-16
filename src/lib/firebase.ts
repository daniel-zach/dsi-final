import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  type Auth,
  getAuth,
  // Exportado pelo build react-native (usado pelo Metro em runtime),
  // mas ausente nos builds web/node — por isso o guard em createAuth().
  // @ts-expect-error: tipos RN não visíveis ao tsc
  getReactNativePersistence,
  initializeAuth,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// A configuração vem do arquivo .env (ver .env.example), nunca do código.
// O Expo substitui process.env.EXPO_PUBLIC_* em tempo de build, por isso
// cada variável precisa ser lida pelo nome completo.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseConfigurado = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
);

if (!firebaseConfigurado) {
  console.warn(
    "Firebase sem configuração: crie o arquivo .env a partir do .env.example e reinicie o Expo (npx expo start -c).",
  );
}

// getApps/getApp evitam "duplicate-app" quando o Fast Refresh reavalia o módulo.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// No nativo, a sessão fica salva no AsyncStorage. No web, o build do
// firebase/auth não tem getReactNativePersistence e usa o padrão do navegador.
function createAuth(): Auth {
  if (typeof getReactNativePersistence !== "function") {
    return getAuth(app);
  }
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // initializeAuth só pode rodar uma vez por app.
    return getAuth(app);
  }
}

export const auth = createAuth();
export const db = getFirestore(app);
