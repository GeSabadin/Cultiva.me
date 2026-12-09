const dropdowns = document.querySelectorAll("header .menu-dropdown");
const navegacao = document.querySelector("header nav");
const menu = navegacao.querySelector(".menu");
const menuToggle = navegacao.querySelector(".menu-toggle");
const breakpointMovel = window.matchMedia("(max-width: 760px)");

navegacao.classList.add("menu-mobile-ready");

function fecharMenu() {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
}

menuToggle.addEventListener("click", () => {
    const aberto = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(aberto));
    menuToggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
});

menu.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) {
        fecharMenu();
    }
});

breakpointMovel.addEventListener("change", (evento) => {
    if (!evento.matches) {
        fecharMenu();
    }
});

document.addEventListener("click", (evento) => {
    for (const dropdown of dropdowns) {
        if (dropdown.open && !dropdown.contains(evento.target)) {
            dropdown.open = false;
        }
    }

    if (menuToggle.getAttribute("aria-expanded") === "true" && !navegacao.contains(evento.target)) {
        fecharMenu();
    }
});

document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        fecharMenu();
        menuToggle.focus();
    }
});

navegacao.addEventListener("toggle", (evento) => {
    const menuAberto = evento.target;
    if (!menuAberto.matches(".menu-dropdown") || !menuAberto.open) {
        return;
    }

    for (const dropdown of dropdowns) {
        if (dropdown !== menuAberto && dropdown.open) {
            dropdown.open = false;
        }
    }
}, true);
