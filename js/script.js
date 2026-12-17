
// ========================================
// CABEÇALHO COMPARTILHADO
// ========================================

// Localiza o container do cabeçalho
const cabecalho = document.getElementById("cabecalho-site");

// Identifica a página acessada pelo usuário
const paginaAtual =
    window.location.pathname.split("/").pop() || "index.html";

// Verifica se a página possui um cabeçalho
if (cabecalho) {

    // Estrutura compartilhada do cabeçalho
    cabecalho.innerHTML = `
        <!-- Identidade da marca Brasa Nobre -->
        <!-- Logotipo e nome da marca -->
        <a href="index.html" class="logo">
            <img
                src="assets/imagens/logo-brasa-nobre.svg"
                alt=""
                class="logo-imagem"
            >
            <span>Brasa Nobre</span>
        </a>

        <nav class="navegacao" aria-label="Menu principal">

            <a href="index.html">Início</a>

            <a href="cardapio-carrinho.html">Cardápio</a>

            <a href="pedidos.html">Meus pedidos</a>

            <a href="index.html#contato">Contato</a>

            <a href="cadastro-login.html" class="btn-entrar">
                Entrar
            </a>

        </nav>
    `;

    // Seleciona os links do menu
    const links = cabecalho.querySelectorAll(".navegacao a");

    // Destaca o link correspondente à página atual
    links.forEach(link => {

        if (link.getAttribute("href") === paginaAtual) {
            link.classList.add("ativo");
            link.setAttribute("aria-current", "page");
        }

    });
}

// ========================================
// RODAPÉ COMPARTILHADO
// ========================================

// Localiza o container do rodapé
const rodape = document.getElementById("rodape-site");

// Verifica se a página possui um rodapé
if (rodape) {

    // Obtém automaticamente o ano atual
    const anoAtual = new Date().getFullYear();

    // Estrutura compartilhada do rodapé
    rodape.innerHTML = `
        <div class="rodape-conteudo">

            <!-- Identidade da lancheria -->
            <div class="rodape-marca">
                <h2>Brasa Nobre</h2>
                <p>Excelência em cada mordida.</p>
            </div>

            <!-- Links de navegação -->
            <div class="rodape-links">
                <h3>Navegação</h3>

                <a href="index.html">Início</a>
                <a href="cardapio-carrinho.html">Cardápio</a>
                <a href="pedidos.html">Meus pedidos</a>
                <a href="cadastro-login.html">Minha conta</a>
                <a href="index.html#contato">Contato</a>
            </div>

            <!-- Informações de atendimento -->
            <div class="rodape-atendimento">
                <h3>Atendimento</h3>
                <p>Horários em breve.</p>
                <p>Informações de contato em breve.</p>
            </div>

        </div>

        <!-- Direitos autorais -->
        <div class="rodape-direitos">
            <p>
                &copy; ${anoAtual} Brasa Nobre.
                Todos os direitos reservados.
            </p>
        </div>
    `;
}