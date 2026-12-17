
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

// Ordem de apresentação das categorias
const ORDEM_CATEGORIAS = [
    "Combos",
    "Lanches",
    "Acompanhamentos",
    "Molhos",
    "Bebidas",
];

const filtrosCategorias =
    document.getElementById("filtros-categorias");

let categoriaSelecionada = null;

// Padroniza os nomes vindos do Firebase
function obterCategoria(produto) {

    const categoria = produto.categoria?.trim() || "Outros";

    const normalizada = categoria.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    if (normalizada === "hamburgueres") return "Lanches";

    return ORDEM_CATEGORIAS.find(
        item => item.toLowerCase() === normalizada
    ) || categoria;
}

// Define a prioridade das categorias
function compararCategorias(a, b) {

    const indiceA = ORDEM_CATEGORIAS.indexOf(a);
    const indiceB = ORDEM_CATEGORIAS.indexOf(b);

    const ordemA = indiceA === -1
        ? ORDEM_CATEGORIAS.length : indiceA;

    const ordemB = indiceB === -1
        ? ORDEM_CATEGORIAS.length : indiceB;

    return ordemA - ordemB || a.localeCompare(b, "pt-BR");
}

// Define o nome exibido ao cliente
function nomeCategoria(categoria) {

    return categoria === "Lanches"
        ? "Hambúrgueres"
        : categoria;
}

// Cria os filtros com as categorias disponíveis
function renderizarFiltros() {

    filtrosCategorias.replaceChildren();

    categoriaSelecionada = null;

    // Identifica as categorias sem repetições
    const categorias = [...new Set(
        produtos.map(obterCategoria)
    )].sort(compararCategorias);

    [null, ...categorias].forEach(categoria => {

        const botao = document.createElement("button");

        botao.type = "button";
        botao.className = "filtro-categoria";

        botao.textContent = categoria === null
            ? "Todos"
            : nomeCategoria(categoria);

        botao.setAttribute(
            "aria-pressed",
            String(categoria === null)
        );

        // Atualiza o cardápio quando o filtro é selecionado
        botao.addEventListener("click", () => {

            categoriaSelecionada = categoria;

            filtrosCategorias
                .querySelectorAll("button")
                .forEach(item => {

                    item.setAttribute(
                        "aria-pressed",
                        String(item === botao)
                    );
                });

            renderizarProdutos();
        });

        filtrosCategorias.appendChild(botao);
    });
}

// Exibe dinamicamente os produtos cadastrados
function renderizarProdutos() {

    // Verifica se o container existe
    if (!listaProdutos) return;

    // Limpa o conteúdo anterior
    listaProdutos.innerHTML = "";

        // Filtra e ordena sem alterar a lista original
        const produtosVisiveis = produtos
            .filter(produto =>
                categoriaSelecionada === null ||
                obterCategoria(produto) === categoriaSelecionada
            )
            .sort((a, b) =>
                compararCategorias(
                    obterCategoria(a),
                    obterCategoria(b)
                ) || a.nome.localeCompare(b.nome, "pt-BR")
            );

        // Verifica se existem produtos na categoria
        if (produtosVisiveis.length === 0) {

            listaProdutos.textContent =
                "Nenhum produto nesta categoria.";

            return;
        }

        let categoriaAnterior = null;

        // Percorre os produtos selecionados
        produtosVisiveis.forEach(produto => {

            const categoriaAtual = obterCategoria(produto);

            // Cria um título para cada categoria
            if (categoriaAtual !== categoriaAnterior) {

                const titulo = document.createElement("h3");

                titulo.className = "titulo-categoria";

                titulo.textContent =
                    nomeCategoria(categoriaAtual);

                listaProdutos.appendChild(titulo);

                categoriaAnterior = categoriaAtual;
            }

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

            renderizarFiltros();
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

