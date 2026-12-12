
// ========================================
// CARRINHO DE COMPRAS
// ========================================

// Armazena os produtos selecionados pelo cliente
let carrinho = [];

// Elementos do carrinho no HTML
const itensCarrinho = document.getElementById("itens-carrinho");
const quantidadeCarrinho = document.getElementById("quantidade-carrinho");
const subtotalCarrinho = document.getElementById("subtotal-carrinho");
const totalCarrinho = document.getElementById("total-carrinho");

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

        // Aumenta a quantidade do produto existente
        produtoExistente.quantidade++;

    } else {

        // Adiciona um novo produto ao carrinho
        carrinho.push({
            ...produto,
            quantidade: 1
        });
    }

    renderizarCarrinho();
}

// ========================================
// REMOVER PRODUTOS
// ========================================

function removerDoCarrinho(id) {

    // Remove o produto e todas as suas unidades
    carrinho = carrinho.filter(item => item.id !== id);

    renderizarCarrinho();
}

// ========================================
// RENDERIZAÇÃO DO CARRINHO
// ========================================

function renderizarCarrinho() {

    // Limpa o conteúdo anterior
    itensCarrinho.innerHTML = "";

    // Exibe uma mensagem caso o carrinho esteja vazio
    if (carrinho.length === 0) {
        itensCarrinho.innerHTML = `
            <p class="carrinho-vazio">
                Seu carrinho está vazio.
            </p>
        `;
    }

    // Percorre os produtos selecionados
    carrinho.forEach(item => {

        // Cria a estrutura do item
        const elemento = document.createElement("article");

        elemento.classList.add("carrinho-item");

        elemento.innerHTML = `
            <img class="carrinho-imagem" alt="">

            <div class="carrinho-item-info">
                <h3></h3>
                <p class="carrinho-item-quantidade"></p>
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
            `Quantidade: ${item.quantidade}`;

        elemento.querySelector(".carrinho-item-preco").textContent =
            formatarPreco(item.preco * item.quantidade);

        // Configura o botão de remoção
        const botaoRemover = elemento.querySelector(".btn-remover");

        botaoRemover.setAttribute(
            "aria-label",
            `Remover ${item.nome} do carrinho`
        );

        botaoRemover.addEventListener("click", () => {
            removerDoCarrinho(item.id);
        });

        // Adiciona o item na área do carrinho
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
        (total, item) => total + item.preco * item.quantidade, 0
    );

    // Atualiza as informações exibidas
    quantidadeCarrinho.textContent = quantidade;
    subtotalCarrinho.textContent = formatarPreco(subtotal);
    totalCarrinho.textContent = formatarPreco(subtotal);
}

// ========================================
// EVENTOS DOS BOTÕES DE COMPRA
// ========================================

// Identifica os cliques nos botões do cardápio
listaProdutos.addEventListener("click", evento => {

    const botao = evento.target.closest(".btn-adicionar");

    if (!botao) return;

    // Converte o ID do produto para número
    const id = Number(botao.dataset.id);

    adicionarAoCarrinho(id);
});

// Inicializa a exibição do carrinho
renderizarCarrinho();
