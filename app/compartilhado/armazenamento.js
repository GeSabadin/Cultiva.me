const chaveArmazenamento = "cultiva.me.minhasPlantas";
const formatoData = /^\d{4}-\d{2}-\d{2}$/;

// data de hoje no fuso do usuário
export function hojeISO() {
    const agora = new Date();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");
    return `${agora.getFullYear()}-${mes}-${dia}`;
}

function dataValidaOuNull(valor) {
    return typeof valor === "string" && formatoData.test(valor) ? valor : null;
}

// cada planta salva é um registro: { id, plantadaEm, ultimaRega }.
export function lerPlantasSalvas() {
    const valorSalvo = localStorage.getItem(chaveArmazenamento);
    if (valorSalvo === null) {
        return [];
    }

    const itens = JSON.parse(valorSalvo);
    if (!Array.isArray(itens)) {
        throw new Error("A lista salva não tem um formato válido.");
    }

    const registros = [];
    const idsVistos = new Set();
    for (const item of itens) {
        const registro = typeof item === "string"
            ? { id: item, plantadaEm: null, ultimaRega: null }
            : item;

        if (!registro || typeof registro.id !== "string") {
            throw new Error("A lista salva não tem um formato válido.");
        }
        if (idsVistos.has(registro.id)) {
            continue;
        }
        idsVistos.add(registro.id);
        registros.push({
            id: registro.id,
            plantadaEm: dataValidaOuNull(registro.plantadaEm),
            ultimaRega: dataValidaOuNull(registro.ultimaRega),
        });
    }
    return registros;
}

export function salvarPlantas(registros) {
    localStorage.setItem(chaveArmazenamento, JSON.stringify(registros));
}

export function lerIdsSalvos() {
    return lerPlantasSalvas().map((registro) => registro.id);
}

// Adiciona uma planta à lista, se ainda não estiver nela.
export function adicionarPlantaSalva(id, plantadaEm = hojeISO()) {
    const registros = lerPlantasSalvas();
    if (registros.some((registro) => registro.id === id)) {
        return false;
    }
    salvarPlantas([...registros, { id, plantadaEm, ultimaRega: null }]);
    return true;
}
