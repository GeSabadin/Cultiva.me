import { carregarPlantas } from "../compartilhado/catalogo.js";
import { lerIdsSalvos } from "../compartilhado/armazenamento.js";

const icones = {
    local: `
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2 M12 20v2 M2 12h2 M20 12h2
                 M4.93 4.93l1.42 1.42 M17.65 17.65l1.42 1.42
                 M4.93 19.07l1.42-1.42 M17.65 6.35l1.42-1.42"/>
    `,
    solo: `
        <path d="m12 2-10 5 10 5 10-5-10-5Z"/>
        <path d="m2 12 10 5 10-5"/>
        <path d="m2 17 10 5 10-5"/>
    `,
    plantio: `
        <path d="M7 20h10"/>
        <path d="M10 20c5.5-2.5.8-6.4 3-10"/>
        <path d="M9.5 9.4C8.4 7.7 6.8 7 3 7c0 4.4 2.5 7
                 5.5 7H12"/>
        <path d="M14.1 6C15.5 4.2 17.9 3 21 3c0 5-2.4 8
                 -6 8h-3c0-2 .8-3.9 2.1-5Z"/>
    `,
    rega: `
        <path d="M12 22a7 7 0 0 0 7-7c0-4-7-11-7-11
                 S5 11 5 15a7 7 0 0 0 7 7Z"/>
    `,
    crescimento: `
        <path d="m3 17 6-6 4 4 8-8"/>
        <path d="M14 7h7v7"/>
    `,
    floracao: `
        <circle cx="12" cy="12" r="2"/>
        <path d="M12 10C4 5 12-3 14 4c1 2-1 4-2 6"/>
        <path d="M14 12c5-8 13 0 6 2-2 1-4-1-6-2"/>
        <path d="M12 14c8 5 0 13-2 6-1-2 1-4 2-6"/>
        <path d="M10 12c-5 8-13 0-6-2 2-1 4 1 6 2"/>
    `
};

const seletor = document.getElementById("tutorial-planta");
const conteudo = document.getElementById("tutorial-conteudo");
const status = document.getElementById("tutorial-status");
const listaPlantas = document.getElementById("tutorial-plantas");
const chamada = document.getElementById("tutorial-chamada");
const colecao = document.getElementById("tutorial-colecao");
const statusColecao = document.getElementById("tutorial-colecao-status");

const traducoes = {
    "media": "Média",
    "acido": "Ácido",
    "alcalino": "Alcalino",
    "adaptavel": "Adaptável",
    "retem-umidade": "Retém umidade",
    "estaquia-de-caule": "Estaquia de caule",
    "divisao-de-touceira": "Divisão de touceira",
    "medio": "Médio",
    "rapido": "Rápido",
    "perene": "Perene"
};

function criarIcone(nome) {
    const icone = elemento("span", "tutorial-icone");

    icone.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.7"
             stroke-linecap="round"
             stroke-linejoin="round">
            ${icones[nome] || ""}
        </svg>
    `;

    icone.setAttribute("aria-hidden", "true");

    return icone;
}

function formatar(valor) {
    if (valor === null || valor === undefined || valor === "") {
        return "";
    }
    if (Array.isArray(valor)) {
        return valor.map(formatar).filter(Boolean).join(", ");
    }
    const texto = String(valor);
    return traducoes[texto] || texto.replace(/-/g, " ").replace(/^./, (letra) => letra.toUpperCase());
}

function medida(valor, unidade) {
    return valor === null || valor === undefined ? "" : `${valor} ${unidade}`;
}

function criarEtapas(planta) {
    const clima = planta.clima;
    const temperatura = clima.temperaturaMinC != null && clima.temperaturaMaxC != null
        ? `${clima.temperaturaMinC} °C a ${clima.temperaturaMaxC} °C`
        : clima.temperaturaMinC != null ? `Mínima de ${clima.temperaturaMinC} °C`
        : clima.temperaturaMaxC != null ? `Máxima de ${clima.temperaturaMaxC} °C` : "";

    const intervalo = planta.agua.intervaloDias || {};

    const etapas = [
        { 
            nome: "Local", icone: "local", 
            descricao: `Conheça as condições de local para ${planta.nomePopular}.`, 
            campos: [
                ["Luminosidade", planta.luz], 
                ["Temperatura", temperatura], 
                ["Ambiente", planta.ambientes], 
                ["Umidade", clima.umidade]
        ] },
        { 
            nome: "Solo", 
            icone: "solo", 
            descricao: `Prepare o espaço de cultivo para ${planta.nomePopular}.`, 
            campos: [
                ["pH", planta.solo.ph], 
                ["Drenagem", planta.solo.drenagem], 
                ["Espaçamento", medida(planta.porte.espacamentoCm, "cm")]
        ] },
        { 
            nome: "Plantio",
            icone: "plantio", 
            descricao: `Veja as informações de plantio de ${planta.nomePopular}.`, 
            campos: [
                ["Propagação", planta.propagacao], ["Germinação", medida(planta.ciclo.germinacaoDias, "dias")]
        ] },
        { 
            nome: "Rega",
            icone: "rega", 
            descricao: `Consulte as necessidades de água de ${planta.nomePopular}.`, 
            campos: [
                ["Necessidade de água", planta.agua.necessidade],
            ...Object.entries({ primavera: "Primavera", verao: "Verão", outono: "Outono", inverno: "Inverno" }).map(([chave, nome]) => [nome, intervalo[chave] == null ? "" : `A cada ${intervalo[chave]} dia${intervalo[chave] === 1 ? "" : "s"}`]),
            ["Método de irrigação", planta.agua.modo]
        ] },
        { 
            nome: "Crescimento",
            icone: "crescimento", 
            descricao: `Acompanhe o desenvolvimento de ${planta.nomePopular}.`, 
            campos: [
                ["Altura", medida(planta.porte.alturaCm, "cm")], 
                ["Crescimento", planta.porte.crescimento], 
                ["Ciclo de vida", planta.ciclo.tipo]
        ] },
        { 
            nome: "Colheita ou floração", 
            resumo: "Colheita / floração", icone: "floracao", 
            descricao: `Confira as previsões para ${planta.nomePopular}.`, 
            campos: [
                ["Até a colheita", medida(planta.ciclo.diasAteColheita, "dias")], 
                ["Até a floração", medida(planta.ciclo.diasAteFloracao, "dias")]
        ] }
    ];

    return etapas.map((etapa) => ({ ...etapa, campos: etapa.campos
        .map(([nome, valor]) => [nome, formatar(valor)])
        .filter(([, valor]) => valor) }))
        .filter((etapa) => etapa.campos.length);
}

function elemento(tag, classe, texto) {
    const el = document.createElement(tag);
    
    if (classe) 
        el.className = classe;

    if (texto !== undefined) 
        el.textContent = texto;

    return el;
}

class Tutorial {
    constructor(planta) {
        this.planta = planta;
        this.etapas = criarEtapas(planta);
        this.indice = 0;
    }

    mostrar() {
        conteudo.replaceChildren();
        if (!this.etapas.length) {
            status.textContent = "Ainda não há informações de cultivo para esta planta.";
            return;
        }
        status.textContent = "";
        const etapa = this.etapas[this.indice];
        const card = elemento("article", "tutorial-card");
        const cabecalho = elemento("div", "tutorial-cabecalho");
        const icone = criarIcone(etapa.icone);
        const titulos = elemento("div");

        titulos.append(elemento("span", "tutorial-contador", `ETAPA ${this.indice + 1} DE ${this.etapas.length}`), elemento("h3", "", etapa.nome));
        cabecalho.append(icone, titulos);

        const grade = elemento("dl", "tutorial-grade");

        for (const [nome, valor] of etapa.campos) {
            const item = elemento("div", "tutorial-atributo");
            item.append(elemento("dt", "", nome), elemento("dd", "", valor));
            grade.append(item);
        }

        const dica = elemento("div", "tutorial-dica");

        dica.append(elemento("h4", "", "Dica de cultivo"), elemento("p", "", `Para ${this.planta.nomePopular}, considere ${etapa.campos[0][0].toLowerCase()}: ${etapa.campos[0][1]}.`));
        card.append(cabecalho, elemento("p", "tutorial-descricao", etapa.descricao), grade, dica);

        const progresso = this.etapas.length === 1 ? 100 : Math.round(this.indice / (this.etapas.length - 1) * 100);
        const area = elemento("div", "tutorial-progresso");
        const legenda = elemento("div", "tutorial-progresso-legenda");

        legenda.append(
            elemento("span", "", "Progresso do tutorial"), 
            elemento("span", "", `${progresso}%`));
        
        const barra = elemento("div", "tutorial-barra");

        barra.setAttribute("role", "progressbar");
        barra.setAttribute("aria-label", "Progresso do tutorial");
        barra.setAttribute("aria-valuemin", "0");
        barra.setAttribute("aria-valuemax", "100");
        barra.setAttribute("aria-valuenow", progresso);

        const preenchimento = elemento("div", "tutorial-barra-preenchimento");
        preenchimento.style.width = `${progresso}%`;
        barra.append(preenchimento);
        
        const indicadores = elemento("ol", "tutorial-indicadores");

        this.etapas.forEach((item, indice) => {
            const estado = indice < this.indice ? "concluida" : indice === this.indice ? "atual" : "futura";
            const indicador = elemento("li", `tutorial-indicador ${estado}`);

            if (estado === "atual")
                indicador.setAttribute("aria-current", "step");

            indicador.append(
                elemento("span", "tutorial-numero", 
                String(indice + 1)), 
                elemento("span", "tutorial-nome", 
                item.resumo || item.nome));

            indicadores.append(indicador);
        });

        area.append(legenda, barra, indicadores);

        const acoes = elemento("div", "tutorial-acoes");
        const anterior = elemento("button", "tutorial-anterior", "Anterior");

        anterior.type = "button";
        anterior.disabled = this.indice === 0;
        anterior.addEventListener("click", () => {
            this.indice--;
            this.mostrar();
        });

        const ultimaEtapa = this.indice === this.etapas.length - 1;
        const proxima = elemento("button", "tutorial-proxima", ultimaEtapa ? "Tutorial concluído" : "Próxima etapa");

        proxima.type = "button";
        proxima.disabled = ultimaEtapa;
        proxima.addEventListener("click", () => {
            this.indice++;
            this.mostrar();
        });
        acoes.append(anterior, proxima);
        conteudo.append(card, area, acoes);

        // permite ao navegador animar a mudança mesmo após a reconstrução do conteúdo.
        preenchimento.style.width = `${this.progressoAnterior ?? 0}%`;

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                preenchimento.style.width = `${progresso}%`;
            });
        });

        this.progressoAnterior = progresso;
    }
}

function atualizarIdNaUrl(id) {
    const url = new URL(window.location.href);

    if (id)
        url.searchParams.set("id", id);
    else
        url.searchParams.delete("id");

    history.replaceState(history.state, "", url);
}

function criarCartao(planta) {
    const item = elemento("div", "tutorial-planta-item");
    const cartao = elemento("article", "card minha-planta-card");

    if (planta.imagem && planta.imagem.arquivo) {
        const imagem = elemento("img", "planta-imagem");

        imagem.src = `../compartilhado/${planta.imagem.arquivo}`;
        imagem.alt = `Foto de ${planta.nomePopular}`;
        imagem.loading = "lazy";

        cartao.append(imagem);
    }

    const botao = elemento("button", "botao", "Ver tutorial");

    botao.type = "button";
    botao.setAttribute("aria-label", `Ver tutorial de ${planta.nomePopular}`);
    botao.addEventListener("click", () => {
        seletor.value = planta.id;
        atualizarIdNaUrl(planta.id);
        new Tutorial(planta).mostrar();
        document.getElementById("tutorial-titulo")
            .scrollIntoView({ behavior: "smooth", block: "start" });
    });

    const linkPlanta = elemento("a", "botao botao-secundario", "Ver planta");

    linkPlanta.href = `../plantas/ficha-planta.html?id=${encodeURIComponent(planta.id)}`;
    linkPlanta.setAttribute("aria-label", `Ver planta ${planta.nomePopular}`);

    const acoes = elemento("div", "minha-planta-acoes tutorial-planta-acoes");

    acoes.append(botao, linkPlanta);
    cartao.append(elemento("h3", "", planta.nomePopular), acoes);
    item.append(cartao);

    if (planta.imagem && planta.imagem.arquivo && planta.imagem.autor && planta.imagem.licenca && planta.imagem.url) {
        const credito = elemento("p", "credito-imagem");
        const link = elemento("a", "", `${planta.imagem.autor} · ${planta.imagem.licenca}`);

        link.href = planta.imagem.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        credito.append("Foto: ", link);
        cartao.insertBefore(credito, cartao.querySelector("h3"));
    }

    return item;
}

carregarPlantas().then((plantas) => {
    plantas.sort((a, b) => a.nomePopular.localeCompare(b.nomePopular, "pt-BR"));
    seletor.replaceChildren(new Option("Selecione uma planta", ""));

    for (const planta of plantas) {
        seletor.add(new Option(planta.nomePopular, planta.id));
    }

    seletor.disabled = false;

    seletor.addEventListener("change", () => {
        conteudo.replaceChildren();
        atualizarIdNaUrl(seletor.value);
        const planta = plantas.find((item) => item.id === seletor.value);

        if (planta)
            new Tutorial(planta).mostrar();
        else
            status.textContent = "Selecione uma planta para começar.";
    });

    status.textContent = "Selecione uma planta para começar.";

    const idTutorial = new URLSearchParams(window.location.search).get("id");
    const plantaTutorial = plantas.find((planta) => planta.id === idTutorial);

    if (plantaTutorial) {
        seletor.value = plantaTutorial.id;
        new Tutorial(plantaTutorial).mostrar();

        document.getElementById("tutorial-titulo")
            .scrollIntoView({ block: "start" });
    }

    try {
        const idsSalvos = lerIdsSalvos();

        if (idsSalvos.length > 0) {
            chamada.hidden = true;
            colecao.hidden = false;

            const plantasSalvas = idsSalvos
                .map((id) => plantas.find((planta) => planta.id === id))
                .filter(Boolean);
            
            listaPlantas.replaceChildren(...plantasSalvas.map(criarCartao));

            if (plantasSalvas.length === 0)
                statusColecao.textContent = "As plantas cadastradas não foram encontradas no catálogo.";
        }

    } catch (erro) {
        statusColecao.textContent = "Não foi possível ler sua lista de plantas.";
        colecao.hidden = false;
    }
}).catch(() => {
    status.textContent = "Não foi possível carregar as plantas. Verifique se o servidor local está ativo.";
});
