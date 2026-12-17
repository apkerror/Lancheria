
// ========================================
// CARRINHO DE COMPRAS
// ========================================

// Armazena os produtos selecionados pelo cliente
let carrinho = [];

// Chave de armazenamento local
const CHAVE_CARRINHO = "brasa-nobre-carrinho";

// Elementos do carrinho no HTML
const itensCarrinho = document.getElementById("itens-carrinho");
const quantidadeCarrinho = document.getElementById("quantidade-carrinho");
const subtotalCarrinho = document.getElementById("subtotal-carrinho");
const totalCarrinho = document.getElementById("total-carrinho");
const btnLimpar = document.getElementById("btn-limpar");

// ========================================
// ARMAZENAMENTO LOCAL
// ========================================

// Salva os identificadores e quantidades
function salvarCarrinho() {

    try {

        const itens = carrinho.map(item => ({
            id: item.id,
            quantidade: item.quantidade
        }));

        localStorage.setItem(
            CHAVE_CARRINHO,
            JSON.stringify(itens)
        );

    } catch (erro) {

        console.error("Erro ao salvar carrinho:", erro);
    }
}

// Recupera o carrinho utilizando os produtos do Firebase
function restaurarCarrinho() {

    carrinho = [];

    try {

        const dados = JSON.parse(
            localStorage.getItem(CHAVE_CARRINHO) || "[]"
        );

        if (Array.isArray(dados)) {

            dados.forEach(item => {

                // Valida os dados armazenados
                if (!item
                    || typeof item.id !== "string"
                    || !Number.isSafeInteger(item.quantidade)
                    || item.quantidade <= 0) {
                    return;
                }

                // Busca o produto atualizado no cardápio
                const produto = produtos.find(
                    produto => produto.id === item.id
                );

                // Recupera somente produtos disponíveis
                if (produto) {

                    carrinho.push({
                        ...produto,
                        quantidade: item.quantidade
                    });
                }
            });
        }

    } catch (erro) {

        console.error("Erro ao recuperar carrinho:", erro);
    }

    renderizarCarrinho();
}

// Salva e atualiza a exibição do carrinho
function atualizarCarrinho() {

    salvarCarrinho();
    renderizarCarrinho();
}

// ========================================
// ADICIONAR PRODUTOS
// ========================================

function adicionarAoCarrinho(id) {

    // Busca o produto cadastrado no cardápio
    const produto = produtos.find(item => item.id === id);

    if (!produto) return;

    // Verifica se o produto já está no carrinho
    const produtoExistente = carrinho.find(
        item => item.id === id
    );

    if (produtoExistente) {

        produtoExistente.quantidade++;

    } else {

        carrinho.push({
            ...produto,
            quantidade: 1
        });
    }

    atualizarCarrinho();
}

// ========================================
// REMOVER PRODUTOS
// ========================================

function removerDoCarrinho(id) {

    // Remove o produto e todas as suas unidades
    carrinho = carrinho.filter(item => item.id !== id);

    atualizarCarrinho();
}

// ========================================
// CONTROLE DE QUANTIDADES
// ========================================

function alterarQuantidade(id, valor) {

    const item = carrinho.find(
        produto => produto.id === id
    );

    if (!item) return;

    // Aumenta ou diminui a quantidade
    item.quantidade += valor;

    // Remove o produto quando a quantidade chega a zero
    if (item.quantidade <= 0) {

        removerDoCarrinho(id);
        return;
    }

    atualizarCarrinho();
}

// ========================================
// LIMPEZA DO CARRINHO
// ========================================

function limparCarrinho() {

    if (carrinho.length === 0) return;

    // Solicita confirmação do cliente
    const confirmar = window.confirm(
        "Deseja remover todos os produtos do carrinho?"
    );

    if (!confirmar) return;

    carrinho = [];

    atualizarCarrinho();
}

// ========================================
// RENDERIZAÇÃO DO CARRINHO
// ========================================

function renderizarCarrinho() {

    // Limpa o conteúdo anterior
    itensCarrinho.innerHTML = "";

    // Exibe uma mensagem quando o carrinho está vazio
    if (carrinho.length === 0) {

        itensCarrinho.innerHTML = `
            <p class="carrinho-vazio">
                Seu carrinho está vazio.
            </p>
        `;
    }

    // Percorre os produtos selecionados
    carrinho.forEach(item => {

        const elemento = document.createElement("article");

        elemento.classList.add("carrinho-item");

        elemento.innerHTML = `
            <img class="carrinho-imagem" alt="">

            <div class="carrinho-item-info">

                <h3></h3>

                <div class="controle-quantidade">

                    <button
                        type="button"
                        class="btn-quantidade btn-diminuir"
                        aria-label="Diminuir quantidade"
                    >
                        &minus;
                    </button>

                    <span class="carrinho-item-quantidade"></span>

                    <button
                        type="button"
                        class="btn-quantidade btn-aumentar"
                        aria-label="Aumentar quantidade"
                    >
                        +
                    </button>

                </div>

                <span class="carrinho-item-preco"></span>

            </div>

            <button
                type="button"
                class="btn-remover"
            >
                Remover
            </button>
        `;

        // Preenche as informações do produto
        elemento.querySelector(".carrinho-imagem").src =
            item.imagem;

        elemento.querySelector("h3").textContent =
            item.nome;

        elemento.querySelector(".carrinho-item-quantidade").textContent =
            item.quantidade;

        elemento.querySelector(".carrinho-item-preco").textContent =
            formatarPreco(item.preco * item.quantidade);

        // Localiza os controles de quantidade
        const botaoDiminuir =
            elemento.querySelector(".btn-diminuir");

        const botaoAumentar =
            elemento.querySelector(".btn-aumentar");

        // Configura a acessibilidade dos controles
        botaoDiminuir.setAttribute(
            "aria-label",
            `Diminuir quantidade de ${item.nome}`
        );

        botaoAumentar.setAttribute(
            "aria-label",
            `Aumentar quantidade de ${item.nome}`
        );

        // Diminui uma unidade
        botaoDiminuir.addEventListener("click", () => {

            alterarQuantidade(item.id, -1);
        });

        // Aumenta uma unidade
        botaoAumentar.addEventListener("click", () => {

            alterarQuantidade(item.id, 1);
        });

        // Configura o botão de remoção
        const botaoRemover =
            elemento.querySelector(".btn-remover");

        botaoRemover.setAttribute(
            "aria-label",
            `Remover ${item.nome} do carrinho`
        );

        botaoRemover.addEventListener("click", () => {

            removerDoCarrinho(item.id);
        });

        // Adiciona o item à área do carrinho
        itensCarrinho.appendChild(elemento);
    });

    atualizarResumo();
}

// ========================================
// ATUALIZAÇÃO DOS VALORES
// ========================================

function atualizarResumo() {

    // Calcula a quantidade total de unidades
    const quantidade = carrinho.reduce(
        (total, item) => total + item.quantidade, 0
    );

    // Calcula o valor total em centavos
    const subtotal = carrinho.reduce(
        (total, item) => total + item.preco * item.quantidade,
        0
    );

    // Atualiza as informações exibidas
    quantidadeCarrinho.textContent = quantidade;
    subtotalCarrinho.textContent = formatarPreco(subtotal);
    totalCarrinho.textContent = formatarPreco(subtotal);

    // Desativa a limpeza quando o carrinho está vazio
    btnLimpar.disabled = carrinho.length === 0;
}

// ========================================
// EVENTOS DOS BOTÕES
// ========================================

// Identifica os cliques nos botões do cardápio
listaProdutos.addEventListener("click", evento => {

    const botao = evento.target.closest(".btn-adicionar");

    if (!botao) return;

    // Obtém o identificador do produto
    const id = botao.dataset.id;

    adicionarAoCarrinho(id);
});

// Evento do botão de limpar carrinho
btnLimpar.addEventListener("click", limparCarrinho);

// Inicializa a exibição sem sobrescrever o armazenamento
renderizarCarrinho();
