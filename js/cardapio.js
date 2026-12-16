
// ========================================
// CADASTRO INICIAL DOS PRODUTOS
// ========================================

// Produtos carregados diretamente do Firestore
const produtos = [];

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

// ========================================
// CARREGAMENTO DOS PRODUTOS DO FIREBASE
// ========================================

async function carregarProdutos() {

    listaProdutos.textContent = "Carregando cardápio...";

    try {

        // Importa o serviço de consulta
        const { listarProdutosDisponiveis } =
            await import("./produtos-firebase.js");

        // Consulta os produtos no Firestore
        const resultado = await listarProdutosDisponiveis();

        // Limpa a lista atual
        produtos.length = 0;

        // Adapta os produtos ao formato do cardápio
        produtos.push(...resultado.map(produto => ({
            id: produto.id,
            nome: produto.nome,
            descricao: produto.descricao,
            preco: produto.precoCentavos,
            categoria: produto.categoria,
            imagem: produto.imagem
        })));

        // Exibe os produtos disponíveis
        if (produtos.length === 0) {

            listaProdutos.textContent =
                "Nenhum produto disponível no momento.";

        } else {

            renderizarProdutos();
        }

        // Recupera os itens armazenados no navegador
        restaurarCarrinho();

    } catch (erro) {

        listaProdutos.textContent =
            "Não foi possível carregar o cardápio.";

        console.error("Erro ao carregar produtos:", erro);
    }
}

// Inicializa o cardápio
carregarProdutos();

