const umDiaMs = 24 * 60 * 60 * 1000;

// Converte "AAAA-MM-DD" em número de dias
function paraDias(dataISO) {
    const [ano, mes, dia] = dataISO.split("-").map(Number);
    return Date.UTC(ano, mes - 1, dia) / umDiaMs;
}

function deDias(dias) {
    return new Date(dias * umDiaMs).toISOString().slice(0, 10);
}

export function somarDias(dataISO, dias) {
    return deDias(paraDias(dataISO) + dias);
}

// Quantos dias faltam de "de" até "ate" (negativo se já passou)
export function diasEntre(de, ate) {
    return paraDias(ate) - paraDias(de);
}

export function formatarData(dataISO) {
    const [ano, mes, dia] = dataISO.split("-");
    return `${dia}/${mes}/${ano}`;
}

// Estações do hemisfério sul, por mês
export function estacaoDoMes(dataISO) {
    const mes = Number(dataISO.slice(5, 7));
    if (mes === 12 || mes <= 2) return "verao";
    if (mes <= 5) return "outono";
    if (mes <= 8) return "inverno";
    return "primavera";
}

// se a estação atual não tem dado, usa a estação vizinha mais parecida.
const estacoesAlternativas = {
    verao: ["primavera", "outono", "inverno"],
    outono: ["inverno", "primavera", "verao"],
    inverno: ["outono", "primavera", "verao"],
    primavera: ["verao", "outono", "inverno"],
};

// Devolve { dias, estacao } ou null se a planta não tem dado de rega
export function intervaloRega(planta, dataISO) {
    const intervalos = planta.agua.intervaloDias;
    if (!intervalos) {
        return null;
    }
    const estacao = estacaoDoMes(dataISO);
    for (const candidata of [estacao, ...estacoesAlternativas[estacao]]) {
        const dias = intervalos[candidata];
        if (typeof dias === "number" && dias > 0) {
            return { dias, estacao: candidata };
        }
    }
    return null;
}

// Devolve { data, diasRestantes, intervalo } ou null sem dado de rega.
// Sem rega registrada, conta a partir do plantio.
export function proximaRega(registro, planta, hoje) {
    const intervalo = intervaloRega(planta, hoje);
    if (!intervalo) {
        return null;
    }
    const base = registro.ultimaRega ?? registro.plantadaEm;
    const data = base ? somarDias(base, intervalo.dias) : hoje;
    return { data, diasRestantes: diasEntre(hoje, data), intervalo: intervalo.dias };
}

// Devolve { tipo: "colheita" | "floracao", data, diasRestantes } ou null
export function previsaoCiclo(registro, planta, hoje) {
    if (!registro.plantadaEm) {
        return null;
    }
    const { diasAteColheita, diasAteFloracao } = planta.ciclo;
    let tipo = null;
    let dias = null;
    if (diasAteColheita) {
        tipo = "colheita";
        dias = diasAteColheita;
    } else if (diasAteFloracao) {
        tipo = "floracao";
        dias = diasAteFloracao;
    } else {
        return null;
    }
    const data = somarDias(registro.plantadaEm, dias);
    return { tipo, data, diasRestantes: diasEntre(hoje, data) };
}

function plural(n, singular, pluralTexto) {
    return `${n} ${n === 1 ? singular : pluralTexto}`;
}

export function textoRega(rega) {
    if (rega.diasRestantes < 0) {
        return `Rega atrasada há ${plural(-rega.diasRestantes, "dia", "dias")}`;
    }
    if (rega.diasRestantes === 0) {
        return "Regar hoje";
    }
    if (rega.diasRestantes === 1) {
        return "Próxima rega amanhã";
    }
    return `Próxima rega em ${plural(rega.diasRestantes, "dia", "dias")}`;
}

export function textoCiclo(previsao) {
    const nome = previsao.tipo === "colheita" ? "Colheita" : "Floração";
    const data = formatarData(previsao.data);
    if (previsao.diasRestantes <= 0) {
        return `${nome} prevista desde ${data} (aprox.)`;
    }
    return `${nome} prevista para ${data}, em ${plural(previsao.diasRestantes, "dia", "dias")} (aprox.)`;
}

const textosModoRega = {
    "por-cima": "regue por cima, no solo",
    "por-baixo": "regue por baixo, deixando o vaso num prato com água",
    "imersao": "regue por imersão, mergulhando o vaso na água",
    "borrifar": "borrife água nas folhas",
};

export function textoModoRega(modo) {
    return textosModoRega[modo] ?? null;
}
