export function urlFicha(id) {
    return `../plantas/ficha-planta.html?id=${encodeURIComponent(id)}`;
}

export function criarImagemPlanta(planta) {
    const imagem = document.createElement("img");
    imagem.className = "planta-imagem";
    imagem.src = new URL(planta.imagem.arquivo, import.meta.url).href;
    imagem.alt = `Foto de ${planta.nomePopular}`;
    imagem.loading = "lazy"; 
    return imagem;
}

// Crédito da foto, exigido pelo LICENCAS.md. Devolve null se faltar autor, licença ou fonte.
export function criarCreditoImagem(imagem, tag = "p") {
    if (!imagem || !imagem.autor || !imagem.licenca || !imagem.url) {
        return null;
    }
    const credito = document.createElement(tag);
    credito.className = "credito-imagem";
    const linkCredito = document.createElement("a");
    linkCredito.href = imagem.url;
    linkCredito.target = "_blank"; 
    linkCredito.rel = "noopener noreferrer"; // Evita acesso da nova aba à página original.
    linkCredito.textContent = `${imagem.autor} · ${imagem.licenca}`;
    credito.append("Foto: ", linkCredito);
    return credito;
}

// Cria o cartão de uma planta. As opções ajustam o que aparece em cada página.
export function criarCartaoPlanta(planta, {
    comNomeCientifico = true,
    comDescricao = false,
    imagemComLink = true,
} = {}) {
    const cartao = document.createElement("article");
    cartao.className = "card";
    const enderecoFicha = urlFicha(planta.id);

    if (planta.imagem && planta.imagem.arquivo) {
        const imagem = criarImagemPlanta(planta);
        if (imagemComLink) {
            const linkImagem = document.createElement("a");
            linkImagem.href = enderecoFicha;
            linkImagem.append(imagem);
            cartao.append(linkImagem);
        } else {
            cartao.append(imagem);
        }

        const credito = criarCreditoImagem(planta.imagem);
        if (credito) {
            cartao.append(credito);
        }
    }

    const nome = document.createElement("h3");
    const linkNome = document.createElement("a");
    linkNome.href = enderecoFicha;
    linkNome.textContent = planta.nomePopular;
    nome.append(linkNome);
    cartao.append(nome);

    if (comNomeCientifico && planta.nomeCientifico) {
        const nomeCientifico = document.createElement("p");
        nomeCientifico.className = "nome-cientifico";
        nomeCientifico.textContent = planta.nomeCientifico;
        cartao.append(nomeCientifico);
    }

    if (comDescricao && planta.descricao) {
        const descricao = document.createElement("p");
        descricao.textContent = planta.descricao;
        cartao.append(descricao);
    }

    return cartao;
}
