// Mostra os números do catálogo lidos do Plantas.json.
// É um complemento: se o arquivo não carregar, a página continua completa sem eles.

const listaNumeros = document.getElementById("sobre-numeros");
const urlCatalogo = new URL("../../Data/Plantas.json", import.meta.url);

function formatarData(dataISO) {
    const [ano, mes, dia] = dataISO.split("-");
    return `${dia}/${mes}/${ano}`;
}

function adicionarNumero(valor, rotulo) {
    const item = document.createElement("div");
    const termo = document.createElement("dt");
    termo.textContent = rotulo;
    const definicao = document.createElement("dd");
    definicao.textContent = valor;
    item.append(termo, definicao);
    listaNumeros.append(item);
}

function mostrarNumeros(dados) {
    const plantas = dados.plantas;
    const categorias = new Set(plantas.map((planta) => planta.categoria).filter(Boolean));
    const comFoto = plantas.filter((planta) => planta.imagem !== null).length;
    const comRega = plantas.filter((planta) =>
        Object.values(planta.agua.intervaloDias).some((dias) => dias !== null)
    ).length;

    adicionarNumero(plantas.length, "plantas no catálogo");
    adicionarNumero(categorias.size, "categorias");
    adicionarNumero(comFoto, "fotos com crédito");
    adicionarNumero(comRega, "plantas com lembrete de rega");
    listaNumeros.hidden = false;
}

if (window.location.protocol !== "file:") {
    fetch(urlCatalogo)
        .then((resposta) => {
            if (!resposta.ok) {
                throw new Error(`HTTP ${resposta.status}`);
            }
            return resposta.json();
        })
        .then((dados) => {
            if (Array.isArray(dados.plantas)) {
                mostrarNumeros(dados);
            }
        })
        .catch((erro) => console.error("Não foi possível carregar os números do catálogo:", erro));
}
