
// ========================================
// CADASTRO INICIAL DOS PRODUTOS
// ========================================

// Produtos provisórios para desenvolvimento.
// Posteriormente, os dados virão do Firebase.
const produtos = [
    {
        id: 1,
        nome: "Nobre Clássico",
        descricao: "Carne artesanal, cheddar, alface e molho especial.",
        preco: 2490,
        categoria: "Lanches",
        imagem: "assets/imagens/nobre-classico.jpg"
    },
    {
        id: 2,
        nome: "Brasa Bacon",
        descricao: "Carne artesanal, cheddar e bacon crocante.",
        preco: 2990,
        categoria: "Lanches",
        imagem: "assets/imagens/brasa-bacon.jpg"
    },
    {
        id: 3,
        nome: "Duplo Nobre",
        descricao: "Dois hambúrgueres, cheddar duplo e molho da casa.",
        preco: 3490,
        categoria: "Lanches",
        imagem: "assets/imagens/duplo-nobre.jpg"
    }
];

// ========================================
// FORMATAÇÃO MONETÁRIA
// ========================================

// Converte valores em centavos para reais
function formatarPreco(valor) {
    return (valor / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// ========================================
// RENDERIZAÇÃO DOS PRODUTOS
// ========================================

// Localiza o container do cardápio
const listaProdutos = document.getElementById("lista-produtos");

// Exibe dinamicamente os produtos cadastrados
function renderizarProdutos() {

    // Verifica se o container existe
    if (!listaProdutos) return;

    // Limpa o conteúdo anterior
    listaProdutos.innerHTML = "";

    // Percorre todos os produtos cadastrados
    produtos.forEach(produto => {

        // Cria o card do produto
        const card = document.createElement("article");

        card.classList.add("produto-card");

        // Estrutura visual do produto
        card.innerHTML = `
            <img
                class="produto-imagem"
                loading="lazy"
            >

            <div class="produto-conteudo">

                <span class="produto-categoria"></span>

                <h3 class="produto-nome"></h3>

                <p class="produto-descricao"></p>

                <span class="produto-preco"></span>

                <button
                    type="button"
                    class="btn-adicionar"
                    disabled
                >
                    Adicionar +
                </button>

            </div>
        `;

        // Preenche as informações do produto
        const imagem = card.querySelector(".produto-imagem");

        imagem.src = produto.imagem;
        imagem.alt = produto.nome;

        card.querySelector(".produto-categoria").textContent =
            produto.categoria;

        card.querySelector(".produto-nome").textContent =
            produto.nome;

        card.querySelector(".produto-descricao").textContent =
            produto.descricao;

        card.querySelector(".produto-preco").textContent =
            formatarPreco(produto.preco);

        // Identifica o produto no botão de compra
        card.querySelector(".btn-adicionar").dataset.id =
            produto.id;

        // Adiciona o card ao cardápio
        listaProdutos.appendChild(card);
    });
}

// Exibe os produtos ao carregar a página
renderizarProdutos();
