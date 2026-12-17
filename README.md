# Relatos de alagamento

O AlertaChuva com registro de alagamentos por bairro. Projeto individual da final de DSI, feito a partir do app do nosso grupo.

A ideia seria criar uma base que permita aos usuários enviar informações sobre seus bairros para ajudar outros usuários e, possivelmente, alimentar outros modelos de previsão.

O branch `apenas-relatos` contém só as alterações novas, sem as telas de Início e Alertas trazidas do projeto original.

## O que ele faz

- Login e cadastro por e-mail e senha
- CRUD de relatos de alagamento
- CRUD dos pontos alagados de cada relato, com o nível da água e se já escoou
- Início com o risco do bairro e a previsão de chuva
- Alertas com horários de notificação

## Demonstração

### Relatos

| Criar | Remover |
|:---:|:---:|
| <img src="docs/gifs/relatos_criar.gif" width="250" alt="Criando um relato"> |<img src="docs\gifs\relatos_remover.gif" width="250" alt="Removendo um relato">|

### Pontos alagados

| Criar | Editar | Remover |
|:---:|:---:|:---:|
| <img src="docs/gifs/pontos_criar.gif" width="250" alt="Criando um ponto"> | <img src="docs/gifs/pontos_editar.gif" width="250" alt="Editando um ponto"> | <img src="docs/gifs/pontos_remover.gif" width="250" alt="Removendo um ponto"> |

## Tecnologias

React Native, Expo, TypeScript e Firebase (Auth e Firestore).

## Como rodar

1. Instale as dependências:

   ```bash
   npm install
   ```

2. No [console do Firebase](https://console.firebase.google.com), crie um projeto, ative o login por e-mail/senha e crie um banco no Firestore.

3. Copie o `.env.example` para `.env` e preencha com as chaves do app web do Firebase.

4. Cole o conteúdo do `firestore.rules` em Firestore > Regras e publique.

5. Inicie o app:

   ```bash
   npm start
   ```

## Modelo de dados

O objeto composto é o **relato** (entidade forte) com seus **pontos alagados** (entidades fracas). Um ponto só existe dentro de um relato e é apagado junto com ele.

```
users/{uid}
└── relatos/{relatoId}      título, bairro, data, descrição
    └── pontos/{pontoId}    local, nível, situação
```

Cada usuário só acessa os próprios dados.

## O CRUD

| Operação | Relato (`src/services/relatos.ts`) | Ponto (`src/services/pontos.ts`) |
|---|---|---|
| Criar | `criarRelato` | `criarPonto` |
| Ler | `useRelatos` | `usePontos` |
| Atualizar | `atualizarRelato` | `atualizarPonto`, `alterarSituacao` |
| Excluir | `excluirRelato` (apaga os pontos junto) | `excluirPonto` |

A leitura é em tempo real e fica nos hooks, em `src/hooks/`.
