import { carregarPlantas } from "../compartilhado/catalogo.js";
import { lerPlantasSalvas, salvarPlantas, hojeISO } from "../compartilhado/armazenamento.js";
import {
    proximaRega,
    previsaoCiclo,
    textoRega,
    textoCiclo,
    textoModoRega,
    formatarData,
} from "./cuidados.js";

const formulario = document.getElementById("form-minhas-plantas");
const seletorPlanta = document.getElementById("selecionar-planta");
const campoDataPlantio = document.getElementById("data-plantio");
const listaMinhasPlantas = document.getElementById("lista-minhas-plantas");
const listaCuidadosHoje = document.getElementById("lista-cuidados-hoje");
const statusMinhasPlantas = document.getElementById("status-minhas-plantas");

let plantas = [];
let registros = [];

function buscarPlanta(plantaId) {
    return plantas.find((item) => item.id === plantaId);
}

function prepararCampoData() {
    const hoje = hojeISO();
    campoDataPlantio.value = hoje;
    campoDataPlantio.max = hoje;
}

function preencherSeletor() {
    const opcaoInicial = document.createElement("option");
    opcaoInicial.value = "";
    opcaoInicial.textContent = "Selecione uma planta";
    seletorPlanta.replaceChildren(opcaoInicial);

    for (const planta of plantas) {
        const opcao = document.createElement("option");
        opcao.value = planta.id;
        opcao.textContent = planta.nomePopular;
        seletorPlanta.append(opcao);
    }
    seletorPlanta.disabled = plantas.length === 0;
    formulario.querySelector("button[type='submit']").disabled = plantas.length === 0;
}

// Grava a nova lista; devolve false se não conseguir
function atualizarRegistros(novaLista, mensagemSucesso) {
    try {
        salvarPlantas(novaLista);
    } catch (erro) {
        console.error(erro);
        statusMinhasPlantas.textContent = `Não foi possível salvar: ${erro.message}`;
        return false;
    }
    registros = novaLista;
    mostrarTudo();
    statusMinhasPlantas.textContent = mensagemSucesso;
    return true;
}

function alterarRegistro(plantaId, alteracoes, mensagemSucesso) {
    const novaLista = registros.map((registro) =>
        registro.id === plantaId ? { ...registro, ...alteracoes } : registro
    );
    atualizarRegistros(novaLista, mensagemSucesso);
}

function registrarRega(plantaId) {
    const planta = buscarPlanta(plantaId);
    const nome = planta ? planta.nomePopular : "planta";
    alterarRegistro(plantaId, { ultimaRega: hojeISO() }, `Rega de ${nome} registrada hoje.`);
}

function situacaoRega(rega) {
    if (rega.diasRestantes < 0) return "atrasada";
    if (rega.diasRestantes === 0) return "hoje";
    return "em-dia";
}

function criarBotaoRega(plantaId, registro, hoje) {
    const botao = document.createElement("button");
    botao.className = "botao botao-rega";
    botao.type = "button";
    if (registro.ultimaRega === hoje) {
        botao.textContent = "Regada hoje ✓";
        botao.disabled = true;
    } else {
        botao.textContent = "Reguei hoje";
        botao.addEventListener("click", () => registrarRega(plantaId));
    }
    return botao;
}

function criarCuidados(planta, registro, hoje) {
    const cuidados = document.createElement("div");
    cuidados.className = "cuidados-planta";

    // data de plantio editável
    const idCampo = `plantio-${planta.id}`;
    const rotulo = document.createElement("label");
    rotulo.htmlFor = idCampo;
    rotulo.textContent = "Plantada em";
    const campo = document.createElement("input");
    campo.type = "date";
    campo.id = idCampo;
    campo.max = hoje;
    campo.value = registro.plantadaEm ?? "";
    campo.addEventListener("change", () => {
        if (!campo.value || campo.value > hoje) {
            campo.value = registro.plantadaEm ?? "";
            statusMinhasPlantas.textContent = "Escolha uma data de plantio até hoje.";
            return;
        }
        alterarRegistro(planta.id, { plantadaEm: campo.value }, "Data de plantio atualizada.");
    });
    const linhaPlantio = document.createElement("div");
    linhaPlantio.className = "cuidado-plantio";
    linhaPlantio.append(rotulo, campo);
    cuidados.append(linhaPlantio);

    const rega = proximaRega(registro, planta, hoje);
    const textoRegaEl = document.createElement("p");
    if (rega) {
        textoRegaEl.className = `cuidado-rega rega-${situacaoRega(rega)}`;
        textoRegaEl.textContent = textoRega(rega);
        cuidados.append(textoRegaEl);

        const detalhe = document.createElement("p");
        detalhe.className = "cuidado-detalhe";
        const modo = textoModoRega(planta.agua.modo);
        const ultima = registro.ultimaRega
            ? `Última rega: ${formatarData(registro.ultimaRega)}. `
            : "";
        detalhe.textContent =
            `${ultima}A cada ${rega.intervalo} dias nesta época${modo ? `; ${modo}` : ""}.`;
        cuidados.append(detalhe);
    } else {
        textoRegaEl.className = "cuidado-rega";
        textoRegaEl.textContent = "Sem informação de rega para esta planta";
        cuidados.append(textoRegaEl);
    }

    const ciclo = previsaoCiclo(registro, planta, hoje);
    if (ciclo) {
        const textoCicloEl = document.createElement("p");
        textoCicloEl.className = "cuidado-ciclo";
        textoCicloEl.textContent = `${ciclo.tipo === "colheita" ? "🌾" : "🌸"} ${textoCiclo(ciclo)}`;
        cuidados.append(textoCicloEl);
    }

    return cuidados;
}

function criarCartao(registro, hoje) {
    const planta = buscarPlanta(registro.id);
    const cartao = document.createElement("article");
    cartao.className = "card minha-planta-card";

    if (planta && planta.imagem && planta.imagem.arquivo) {
        const imagem = document.createElement("img");
        imagem.className = "planta-imagem";
        imagem.src = `../compartilhado/${planta.imagem.arquivo}`;
        imagem.alt = `Foto de ${planta.nomePopular}`;
        imagem.loading = "lazy";
        cartao.append(imagem);

        if (planta.imagem.autor && planta.imagem.licenca && planta.imagem.url) {
            const credito = document.createElement("p");
            credito.className = "credito-imagem";
            const linkCredito = document.createElement("a");
            linkCredito.href = planta.imagem.url;
            linkCredito.target = "_blank";
            linkCredito.rel = "noopener noreferrer";
            linkCredito.textContent = `${planta.imagem.autor} · ${planta.imagem.licenca}`;
            credito.append("Foto: ", linkCredito);
            cartao.append(credito);
        }
    }

    const titulo = document.createElement("h3");
    if (planta) {
        const linkFicha = document.createElement("a");
        linkFicha.href = `../plantas/ficha-planta.html?id=${encodeURIComponent(planta.id)}`;
        linkFicha.textContent = planta.nomePopular;
        titulo.append(linkFicha);

        const linkTutorial = document.createElement("a");

        linkTutorial.className = "minha-planta-tutorial";
        linkTutorial.href = `../guia/guia.html?id=${encodeURIComponent(planta.id)}#tutorial-titulo`;
        linkTutorial.setAttribute("aria-label", `Tutorial de ${planta.nomePopular}`);
        linkTutorial.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7c-2-2-5-3-9-2v13c4-1 7 0 9 2m0-13c2-2 5-3 9-2v13c-4-1-7 0-9 2m0-13v13"/></svg> Tutorial';

        const cabecalho = document.createElement("div");
        
        cabecalho.className = "minha-planta-cabecalho";
        cabecalho.append(titulo, linkTutorial);
        cartao.append(cabecalho);

        if (planta.nomeCientifico) {
            const nomeCientifico = document.createElement("p");
            nomeCientifico.className = "nome-cientifico";
            nomeCientifico.textContent = planta.nomeCientifico;
            cartao.append(nomeCientifico);
        }

        cartao.append(criarCuidados(planta, registro, hoje));
    } else {
        titulo.textContent = "Planta não encontrada no catálogo";
        cartao.append(titulo);
    }

    const acoes = document.createElement("div");
    acoes.className = "minha-planta-acoes";
    if (planta && proximaRega(registro, planta, hoje)) {
        acoes.append(criarBotaoRega(registro.id, registro, hoje));
    }

    const remover = document.createElement("button");
    remover.className = "botao botao-secundario";
    remover.type = "button";
    remover.textContent = "Remover";
    remover.setAttribute("aria-label", `Remover ${planta ? planta.nomePopular : "planta"} da lista`);
    remover.addEventListener("click", () => removerPlanta(registro.id));
    acoes.append(remover);
    cartao.append(acoes);

    return cartao;
}

// Lista as plantas com rega para hoje ou atrasada, das mais atrasadas primeiro
function mostrarCuidadosHoje(hoje) {
    listaCuidadosHoje.replaceChildren();

    const pendentes = [];
    for (const registro of registros) {
        const planta = buscarPlanta(registro.id);
        if (!planta) continue;
        const rega = proximaRega(registro, planta, hoje);
        if (rega && rega.diasRestantes <= 0) {
            pendentes.push({ registro, planta, rega });
        }
    }
    pendentes.sort((a, b) => a.rega.diasRestantes - b.rega.diasRestantes);

    if (pendentes.length === 0) {
        const mensagem = document.createElement("p");
        mensagem.className = "cuidados-vazio";
        mensagem.textContent = registros.length === 0
            ? "Adicione plantas para ver aqui quando regar cada uma."
            : "Nenhuma planta precisa de rega hoje.";
        listaCuidadosHoje.append(mensagem);
        return;
    }

    const lista = document.createElement("ul");
    lista.className = "lista-cuidados";
    for (const { registro, planta, rega } of pendentes) {
        const item = document.createElement("li");
        item.className = `rega-${situacaoRega(rega)}`;

        const texto = document.createElement("span");
        const nome = document.createElement("strong");
        nome.textContent = planta.nomePopular;
        texto.append(nome, `: ${textoRega(rega)}`);

        const botao = criarBotaoRega(registro.id, registro, hoje);
        botao.setAttribute("aria-label", `Registrar rega de ${planta.nomePopular} hoje`);
        item.append(texto, botao);
        lista.append(item);
    }
    listaCuidadosHoje.append(lista);
}

function mostrarColecao(hoje) {
    listaMinhasPlantas.replaceChildren();

    if (registros.length === 0) {
        const vazio = document.createElement("p");
        vazio.className = "colecao-vazia";
        vazio.textContent = "Sua lista está vazia. Escolha uma planta acima para começar.";
        listaMinhasPlantas.append(vazio);
        return;
    }

    for (const registro of registros) {
        listaMinhasPlantas.append(criarCartao(registro, hoje));
    }
}

function mostrarTudo() {
    const hoje = hojeISO();
    mostrarCuidadosHoje(hoje);
    mostrarColecao(hoje);
}

function adicionarPlanta(evento) {
    evento.preventDefault();
    const plantaId = seletorPlanta.value;
    const plantadaEm = campoDataPlantio.value;

    if (!plantaId) {
        statusMinhasPlantas.textContent = "Selecione uma planta antes de adicionar.";
        return;
    }
    if (!plantadaEm || plantadaEm > hojeISO()) {
        statusMinhasPlantas.textContent = "Informe uma data de plantio até hoje.";
        return;
    }
    if (registros.some((registro) => registro.id === plantaId)) {
        statusMinhasPlantas.textContent = "Essa planta já está na sua lista.";
        return;
    }

    const novaLista = [...registros, { id: plantaId, plantadaEm, ultimaRega: null }];
    if (atualizarRegistros(novaLista, "Planta adicionada à sua lista.")) {
        formulario.reset();
        prepararCampoData();
    }
}

function removerPlanta(plantaId) {
    const novaLista = registros.filter((registro) => registro.id !== plantaId);
    atualizarRegistros(novaLista, "Planta removida da sua lista.");
}

function carregarCatalogo() {
    carregarPlantas()
        .then((plantasCarregadas) => {
            plantas = plantasCarregadas;
            preencherSeletor();

            try {
                registros = lerPlantasSalvas();
            } catch (erro) {
                console.error(erro);
                statusMinhasPlantas.textContent =
                    `Não foi possível ler sua lista salva (${erro.message}).`;
                return;
            }

            mostrarTudo();
            statusMinhasPlantas.textContent = "";
        })
        .catch((erro) => {
            console.error(erro);
            statusMinhasPlantas.textContent =
                `Não foi possível carregar o catálogo (${erro.message}). ` +
                "Inicie um servidor local na pasta raiz do projeto.";
        });
}

formulario.addEventListener("submit", adicionarPlanta);
prepararCampoData();

if (window.location.protocol === "file:") {
    seletorPlanta.disabled = true;
    statusMinhasPlantas.textContent =
        "Abra esta página por um servidor local para carregar o catálogo e salvar sua lista.";
} else {
    carregarCatalogo();
}
