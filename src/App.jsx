import { useEffect, useState } from "react";

export default function App() {
  const [form, setForm] = useState({
    user_id: "",
    user_name: "",
    type_of_communication: "",
    target_audience: "",
    objective: "",
    tone_of_voice: "",
  });

  const [responseData, setResponseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [approving, setApproving] = useState(false);
  const [email, setEmail] = useState("");
  const [links, setLinks] = useState([]);
  const [imageUrl, setImageUrl] = useState("");

  const isFormIncomplete =
    !form.user_id ||
    !form.type_of_communication ||
    !form.target_audience ||
    !form.objective ||
    !form.tone_of_voice;

  function extractLinks(message) {
    const regex = /\[(.*?)\]/g;
    const matches = [...message.matchAll(regex)];
    return matches.map((m) => ({ text: m[1], href: "" }));
  }

  function formatMessageToHTMLWithEditableLinks(message = "", links = []) {
    if (typeof message !== "string") return <span />; // segurança

    let html = message
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>")
      .replace(/\*(.*?)\*/g, "<li>$1</li>");

    html = html.replace(/\[(.*?)\]/g, (match, p1) => {
      const linkIdx = links.findIndex((l) => l.text === p1);
      const href = linkIdx >= 0 ? links[linkIdx].href : "";
      return `<a href='${
        href || "#"
      }' style='color:blue; font-weight:bold; background:yellow;'>${p1}</a>`;
    });

    html = html.replace(/(<li>.*?<\/li>)+/gs, (match) => `<ul>${match}</ul>`);

    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  }

  function generateFullEmailHTML(message, links, imageUrl) {
    let html = message
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>")
      .replace(/\*(.*?)\*/g, "<li>$1</li>");
    html = html.replace(/\[(.*?)\]/g, (match, p1) => {
      const linkIdx = links.findIndex((l) => l.text === p1);
      const href = linkIdx >= 0 ? links[linkIdx].href : "#";
      return `<a href='${href}' style='color:blue; text-decoration:underline;'>${p1}</a>`;
    });
    html = html.replace(/(<li>.*?<\/li>)+/gs, (match) => `<ul>${match}</ul>`);
    const imgTag = imageUrl
      ? `<img src='${imageUrl}' alt='Identidade Visual' style='max-width:200px;display:block;margin:0 auto 16px;'/>`
      : "";
    return `<!DOCTYPE html><html><head><meta charset='UTF-8'><style>body{font-family:sans-serif;background:#f9f9f9;color:#222;}strong{color:#0056b3;}ul{margin:8px 0;padding-left:20px;}a{color:#0056b3;}</style></head><body>${html}${imgTag}</body></html>`;
  }

  function handleLinkChange(idx, value) {
    setLinks((prev) =>
      prev.map((l, i) => (i === idx ? { ...l, href: value } : l))
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === "user_id") {
      const users = {
        1: "Jocelito",
        2: "Maria",
        3: "Carlos",
      };
      setForm((prev) => ({ ...prev, user_name: users[value] || "" }));
    }
  };
  console.log("form: ", form);

  // Cenário 1 → gerar mensagem
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(import.meta.env.VITE_API_URL_SUBMIT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-make-apikey": import.meta.env.VITE_MAKE_API_KEY,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      // * Exemplo de teste
      // const res = {
      //   message:
      //     "Comunicamos que seu cadastro na plataforma PeopleUp encontra-se com pendências de documentação. Para que possamos concluir sua validação e garantir o acesso completo a todos os recursos, é fundamental a regularização de seus dados.\n\nSolicitamos, por gentileza, que acesse o seu portal de usuário para verificar os itens pendentes e realizar o envio dos documentos necessários. A atualização é um procedimento simples e essencial para manter a segurança e a conformidade de sua conta.\n\nA conclusão desta etapa é indispensável para a ativação de todas as funcionalidades disponíveis em nossa plataforma.\n\nCaso encontre qualquer dificuldade durante o processo, nossa equipe de suporte está à disposição para auxiliá-lo por meio de nossos canais oficiais de atendimento.",
      //   sheets_row_id: 8,
      // };
      // **simular demora de 2 segundos
      // await new Promise((resolve) => setTimeout(resolve, 2000));
      // const data = res;

      setResponseData(data);
    } catch (err) {
      alert("Erro no envio: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Cenário 2 → aprovar e enviar por email
  const handleApprove = async () => {
    setApproving(true);
    try {
      await fetch(import.meta.env.VITE_API_URL_APPROVE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-make-apikey": import.meta.env.VITE_MAKE_API_KEY,
        },
        body: JSON.stringify({
          sheets_row_id: responseData.sheets_row_id,
          approved: "sim",
          email: email,
          message: responseData.message,
          message_html: generateFullEmailHTML(
            responseData.message,
            links,
            imageUrl
          ),
        }),
      });
      // **simular demora de 5 segundos
      // await new Promise((resolve) => setTimeout(resolve, 5000));
      alert("Mensagem aprovada e enviada!");
    } catch (err) {
      alert("Erro ao aprovar: " + err.message);
    } finally {
      setResponseData(null);
      setApproving(false);
      setForm({
        user_id: "",
        user_name: "",
        type_of_communication: "",
        target_audience: "",
        objective: "",
        tone_of_voice: "",
      });
      setEmail("");
      setImageUrl("");
    }
  };

  useEffect(() => {
    if (responseData) setLinks(extractLinks(responseData.message));
  }, [responseData]);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="flex flex-col md:flex-row w-full max-w-5xl h-[80vh] bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Formulário Centralizado */}
        {!responseData && (
          <div
            className={`flex-1 flex items-center justify-center p-8 ${
              responseData ? "border-r" : ""
            }`}
          >
            <form onSubmit={handleSubmit} className="w-full max-w-md space-y-6">
              <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
                Criar Comunicação
              </h1>
              <div>
                <label className="block text-sm font-medium text-gray-600">
                  Usuário
                </label>
                <select
                  name="user_id"
                  value={form.user_id}
                  onChange={handleChange}
                  className="mt-1 w-full border rounded-lg p-2 text-gray-950 hover:cursor-pointer"
                  required
                >
                  <option value="">Selecione...</option>
                  <option value="1">Jocelito</option>
                  <option value="2">Maria</option>
                  <option value="3">Carlos</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600">
                  Tipo de Comunicação
                </label>
                <select
                  name="type_of_communication"
                  value={form.type_of_communication}
                  onChange={handleChange}
                  className="mt-1 w-full border rounded-lg p-2 text-gray-950 hover:cursor-pointer"
                >
                  <option value="">Selecione</option>
                  <option value="aviso">Aviso</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600">
                  Público Alvo
                </label>
                <select
                  name="target_audience"
                  value={form.target_audience}
                  onChange={handleChange}
                  className="mt-1 w-full border rounded-lg p-2 text-gray-950 hover:cursor-pointer"
                >
                  <option value="">Selecione</option>
                  <option value="cliente">Cliente</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600">
                  Objetivo
                </label>
                <textarea
                  type="text"
                  name="objective"
                  value={form.objective}
                  onChange={handleChange}
                  maxLength={200}
                  className="mt-1 w-full border rounded-lg p-2 text-gray-950 resize-none hover:cursor-pointer"
                  placeholder="Ex: Avisar prazo de rematrícula..."
                  required
                />
                <span className="text-gray-500">
                  {form.objective.length}/200 caracteres
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600">
                  Tom de Voz
                </label>
                <select
                  name="tone_of_voice"
                  value={form.tone_of_voice}
                  onChange={handleChange}
                  className="mt-1 w-full border rounded-lg p-2 text-gray-950 hover:cursor-pointer"
                >
                  <option value="">Selecione</option>
                  <option value="formal">Formal</option>
                  <option value="motivacional">Motivacional</option>
                  <option value="descontraído">Descontraído</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={loading || isFormIncomplete}
                className={`w-full text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2 
    ${
      loading || isFormIncomplete
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-blue-600 hover:bg-blue-700"
    }`}
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8z"
                      />
                    </svg>
                    Gerando...
                  </>
                ) : (
                  "Gerar Mensagem"
                )}
              </button>
            </form>
          </div>
        )}
        {/* Mensagem Gerada à Direita */}
        {responseData && (
          <div className="flex-1 flex flex-col p-8 overflow-auto h-full min-w-[350px]">
            <h2 className="text-black text-xl font-bold mb-4">
              Mensagem Gerada
            </h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Preview (Edite os links abaixo)
              </label>
              <div
                className="border rounded-lg p-4 bg-gray-50 text-gray-900"
                style={{ maxHeight: "400px", overflow: "auto" }}
              >
                {formatMessageToHTMLWithEditableLinks(
                  responseData.message,
                  links,
                  setLinks
                )}
              </div>
              <div className="mt-2">
                {links.length >
                (
                  <h2 className="text-black text-xl font-bold mb-4">
                    Edite os links do e-mail
                  </h2>
                )}
                <ul className="flex flex-col overflow-x-auto max-h-[300px]">
                  {links.map((link, idx) => (
                    <li key={idx} className="mb-2 flex flex-col  gap-2">
                      <div className="flex gap-2">
                        <span className="font-bold text-blue-600">Texto:</span>
                        <span className="text-gray-800">{link.text}</span>
                      </div>
                      <div className="flex flex-col">
                        <input
                          type="text"
                          value={link.href}
                          onChange={(e) =>
                            handleLinkChange(idx, e.target.value)
                          }
                          className="border rounded p-1 text-gray-900"
                          placeholder="www.exemplo.com.br"
                        />
                        <span className="text-yellow-600">
                          (Edite o endereço do link)
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-600 mb-2">
                URL da Imagem de Identidade Visual{" "}
                <span className="text-red-900">
                  (Localizado no final do e-mail)
                </span>
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="border rounded p-2 w-full"
                placeholder="Cole aqui a URL da imagem (ex: https://...logo.png)"
              />
              {imageUrl && (
                <div className="mt-2">
                  <img
                    src={imageUrl}
                    alt="Identidade Visual"
                    className="max-h-32 mx-auto"
                  />
                </div>
              )}
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-600 mb-2">
                E-mail para envio
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border rounded p-2 w-full"
                placeholder="Digite o e-mail do destinatário"
                required
              />
            </div>
            <div className="flex gap-4 mb-4">
              <button
                className="bg-green-600 hover:bg-green-800 text-white px-4 py-2 rounded hover:cursor-pointer disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                onClick={handleApprove}
                disabled={
                  links.some((link) => !link.href) || email === "" || approving
                }
              >
                {approving ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8z"
                      />
                    </svg>
                    Enviando...
                  </>
                ) : (
                  "Aprovar e Enviar"
                )}
              </button>
              <button
                className="bg-red-600 text-white px-4 py-2 rounded hover:cursor-pointer hover:bg-red-800"
                onClick={() => setResponseData(null)}
              >
                Recusar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
