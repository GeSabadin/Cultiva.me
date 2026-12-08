import { Planta } from "./modelos/planta.js";

const urlCatalogo = new URL("../../Data/Plantas.json", import.meta.url);

// Quem chamar decide o que fazer com as plantas e com os erros.
export function carregarPlantas() {
    return fetch(urlCatalogo)
        .then((resposta) => {
            if (!resposta.ok) {
                throw new Error(`Falha ao carregar o catálogo: HTTP ${resposta.status}`);
            }
            return resposta.json();
        })
        .then((dados) => {
            if (!Array.isArray(dados.plantas)) {
                throw new Error("O arquivo Plantas.json não contém uma lista de plantas válida.");
            }
            return dados.plantas.map((planta) => new Planta(planta));
        });
}