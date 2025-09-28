# 📄 Automação de Comunicação Corporativa

Este projeto integra **React (frontend)** com **Make (Integromat)** para
automatizar a criação, aprovação e envio de comunicações corporativas
usando **Google Gemini AI**, **Google Sheets** e **E-mail**.

------------------------------------------------------------------------

## 🚀 Fluxo do Sistema

### 1️⃣ Fluxo de Geração de Mensagem (Make)

-   O React envia via **Webhook** os dados:

    -   Usuário
    -   Tipo de Comunicação
    -   Público-Alvo
    -   Objetivo
    -   Tom de Voz

-   O Make processa no módulo **Google Gemini AI (Gemini 2.5 Pro)** com
    o prompt:

        Você é um assistente de comunicação corporativa. 
        Gere apenas o conteúdo do corpo do texto, no formato de {{1.type_of_communication}}, 
        direcionado a {{1.target_audience}}.
        O objetivo da mensagem é {{1.objective}}. 
        Use um tom de voz {{1.tone_of_voice}}. 
        Não inclua elementos externos como Assunto:, Título:, Prezado(a), Assinatura, saudações ou rodapés. 
        O texto deve ser claro, conciso, com no máximo 300 palavras e adequado para comunicação institucional da PeopleUp.

-   O resultado é salvo no **Google Sheets**, com as colunas:\
    `Usuario ID | Usuario Nome | Tipo de Comunicação | Público-Alvo | Objetivo | Tom de voz | Resultado | Aprovado`

-   Retorno do webhook:

    ``` json
    {
      "Message": "Resultado da IA",
      "Sheets_row_ID": "linha da planilha atualizada"
    }
    ```

------------------------------------------------------------------------

### 2️⃣ Fluxo de Aprovação e Envio (Make)

-   O React envia via **Webhook** os dados:

    ``` json
    {
      "approved": "sim",
      "email": "email do destinatário",
      "message": "mensagem em texto puro",
      "message_html": "mensagem em HTML",
      "sheets_row_id": "linha da planilha do fluxo 1"
    }
    ```

-   O Make executa:

    1.  Envia a mensagem via **Módulo de E-mail**

    2.  Atualiza no **Google Sheets** a coluna `Aprovado` = "sim"

    3.  Retorna no webhook:

        ``` json
        {
          "Message": "E-mail enviado com sucesso!",
          "Sheets_row_ID": "linha da planilha atualizada"
        }
        ```

------------------------------------------------------------------------

## 🛠️ Tecnologias Utilizadas

-   **Frontend**: React (Forms de entrada e aprovação)
-   **Backend/Orquestração**: Make (Integromat)
-   **IA**: Google Gemini AI (2.5 Pro)
-   **Banco de Dados**: Google Sheets
-   **Envio de E-mail**: Make Email Module

------------------------------------------------------------------------

## 📌 Como Rodar o Projeto

### Frontend (React)

``` bash
cd PeopleUp
npm install
```

Crie o .env na raiz do projeto com as seguintes variáveis:

``` env
VITE_API_URL_SUBMIT=<api de criação da mensagem>
VITE_API_URL_APPROVE=<api de aprovação>
VITE_MAKE_API_KEY=<Key da api>
```
Depois rode o projeto :

``` bash
npm run dev
```

------------------------------------------------------------------------

## ✅ Funcionalidades

✔ Geração de mensagens institucionais com IA
✔ Armazenamento automático no Google Sheets
✔ Aprovação via interface React
✔ Envio de e-mail automatizado
✔ Status atualizado em tempo real no banco (Sheets)

------------------------------------------------------------------------

## 🔮 Futuras Melhorias

-   Autenticação de usuários no frontend
-   Painel de histórico de mensagens enviadas
-   Dashboard de métricas (envios, aprovações, rejeições)

------------------------------------------------------------------------

## 👨‍💻 Autor

Desenvolvido por **Jocelito Junior** 🚀
