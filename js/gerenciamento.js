
// ========================================
// HISTÓRICO E GERENCIAMENTO ADMINISTRATIVO
// ========================================

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    query,
    where
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Identifica a página atual
const pagina = document.getElementById("conteudo-principal").dataset.pagina;
const modoAdmin = pagina === "admin";

const mensagem = document.getElementById("mensagem-gerenciamento");
const listaPedidos = document.getElementById("lista-pedidos");
const linkLogin = document.getElementById("link-login");
const linkAdmin = document.getElementById("link-admin");
const painelAdmin = document.getElementById("painel-admin");
const listaProdutosAdmin = document.getElementById("lista-admin-produtos");
const formProduto = document.getElementById("form-produto");

let produtoEmEdicao = null;
let versaoSessao = 0;

// Status disponíveis para os pedidos
const STATUS = {
    pendente: "Pendente",
    em_preparo: "Em preparo",
    pronto: "Pronto para retirada",
    concluido: "Concluído",
    cancelado: "Cancelado"
};

// ========================================
// FUNÇÕES AUXILIARES
// ========================================

function formatarPreco(centavos) {

    return (centavos / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function exibirMensagem(texto, tipo = "") {

    mensagem.textContent = texto;
    mensagem.className = tipo;
}

// Cria elementos sem interpretar os dados como HTML
function criarElemento(tag, texto = "", classe = "") {

    const elemento = document.createElement(tag);

    elemento.textContent = texto;
    elemento.className = classe;

    return elemento;
}

// Cria botões com eventos
function criarBotao(texto, evento, classe = "") {

    const botao = criarElemento(
        "button",
        texto,
        `btn-gerenciamento ${classe}`
    );

    botao.type = "button";
    botao.addEventListener("click", evento);

    return botao;
}

// Verifica se a conta possui autorização administrativa
async function verificarAdmin(usuario) {

    const permissao = await getDoc(
        doc(db, "administradores", usuario.uid)
    );

    return permissao.exists();
}

// ========================================
// CONSULTA DOS PEDIDOS
// ========================================

async function consultarPedidos(usuario, administrador) {

    const referencia = collection(db, "pedidos");

    // Clientes consultam somente os próprios pedidos
    const consulta = administrador
        ? referencia
        : query(
            referencia,
            where("clienteId", "==", usuario.uid)
        );

    const resultado = await getDocs(consulta);

    const pedidos = resultado.docs.map(documento => ({
        ...documento.data(),
        id: documento.id
    }));

    // Organiza os pedidos do mais recente ao mais antigo
    return pedidos.sort((a, b) =>
        (b.criadoEm?.toMillis() || 0) -
        (a.criadoEm?.toMillis() || 0)
    );
}

// ========================================
// RENDERIZAÇÃO DOS PEDIDOS
// ========================================

function renderizarPedidos(pedidos, administrador) {

    listaPedidos.replaceChildren();

    if (pedidos.length === 0) {

        listaPedidos.textContent = "Nenhum pedido encontrado.";
        return;
    }

    pedidos.forEach(pedido => {

        const card = criarElemento(
            "article",
            "",
            "gerenciamento-card"
        );

        const codigo = criarElemento(
            "h3",
            `Pedido #${pedido.id}`
        );

        const data = criarElemento(
            "p",
            pedido.criadoEm
                ? pedido.criadoEm.toDate().toLocaleString("pt-BR")
                : "Data indisponível"
        );

        const status = criarElemento(
            "span",
            STATUS[pedido.status] || pedido.status,
            "status-pedido"
        );

        if (pedido.status === "concluido" ||
            pedido.status === "cancelado") {

            status.classList.add(pedido.status);
        }

        card.append(codigo, data, status);

        // Exibe os produtos comprados
        pedido.itens.forEach(item => {

            const linha = criarElemento(
                "div",
                "",
                "pedido-item"
            );

            linha.append(
                criarElemento(
                    "span",
                    `${item.quantidade}x ${item.nome}`
                ),
                criarElemento(
                    "strong",
                    formatarPreco(
                        item.precoCentavos * item.quantidade
                    )
                )
            );

            card.appendChild(linha);
        });

        card.append(
            criarElemento(
                "strong",
                `Total: ${formatarPreco(pedido.totalCentavos)}`,
                "pedido-total"
            ),
            criarElemento(
                "p",
                "Retirada no estabelecimento"
            ),
            criarElemento(
                "p",
                "Pagamento na retirada"
            )
        );

        // Controles exclusivos do administrador
        if (administrador) {

            card.appendChild(
                criarElemento("p", `Cliente: ${pedido.clienteId}`)
            );

            const seletor = document.createElement("select");

            seletor.setAttribute(
                "aria-label",
                `Status do pedido ${pedido.id}`
            );

            Object.entries(STATUS).forEach(([valor, texto]) => {

                const opcao = criarElemento("option", texto);

                opcao.value = valor;
                seletor.appendChild(opcao);
            });

            seletor.value = pedido.status;

            const botao = criarBotao(
                "Atualizar status",
                async () => {

                    const versao = versaoSessao;

                    botao.disabled = true;
                    seletor.disabled = true;

                    try {

                        await updateDoc(
                            doc(db, "pedidos", pedido.id),
                            { status: seletor.value }
                        );

                        if (versao !== versaoSessao) return;

                        await carregarAdmin(versao);

                        if (versao === versaoSessao) {
                            exibirMensagem(
                                "Status atualizado com sucesso.",
                                "sucesso"
                            );
                        }

                    } catch (erro) {

                        if (versao === versaoSessao) {
                            exibirMensagem(
                                "Erro ao atualizar o pedido.",
                                "erro"
                            );
                        }

                        console.error(erro);

                    } finally {

                        botao.disabled = false;
                        seletor.disabled = false;
                    }
                }
            );

            const acoes = criarElemento(
                "div",
                "",
                "acoes-gerenciamento"
            );

            acoes.append(seletor, botao);
            card.appendChild(acoes);
        }

        listaPedidos.appendChild(card);
    });
}

// ========================================
// GERENCIAMENTO DE PRODUTOS
// ========================================

function limparFormulario() {

    produtoEmEdicao = null;

    formProduto.reset();

    document.getElementById("titulo-form-produto").textContent =
        "Cadastrar produto";

    document.getElementById("btn-cancelar-edicao").hidden = true;
}

function editarProduto(produto) {

    produtoEmEdicao = produto.id;

    document.getElementById("produto-nome").value =
        produto.nome;

    document.getElementById("produto-descricao").value =
        produto.descricao;

    document.getElementById("produto-preco").value =
        produto.precoCentavos / 100;

    document.getElementById("produto-categoria").value =
        produto.categoria;

    document.getElementById("produto-imagem").value =
        produto.imagem;

    document.getElementById("produto-disponivel").checked =
        produto.disponivel;

    document.getElementById("titulo-form-produto").textContent =
        "Editar produto";

    document.getElementById("btn-cancelar-edicao").hidden = false;

    formProduto.scrollIntoView();

    document.getElementById("produto-nome").focus();
}

function renderizarProdutosAdmin(produtos) {

    listaProdutosAdmin.replaceChildren();

    if (produtos.length === 0) {

        listaProdutosAdmin.textContent =
            "Nenhum produto cadastrado.";

        return;
    }

    produtos.forEach(produto => {

        const card = criarElemento(
            "article",
            "",
            "gerenciamento-card"
        );

        card.append(
            criarElemento("h3", produto.nome),
            criarElemento("p", produto.descricao),
            criarElemento(
                "strong",
                formatarPreco(produto.precoCentavos),
                "pedido-total"
            ),
            criarElemento(
                "p",
                produto.disponivel
                    ? "Disponível"
                    : "Indisponível"
            )
        );

        const botaoEditar = criarBotao(
            "Editar",
            () => editarProduto(produto)
        );

        const botaoDisponibilidade = criarBotao(

            produto.disponivel
                ? "Desativar"
                : "Ativar",

            async () => {

                const versao = versaoSessao;

                botaoDisponibilidade.disabled = true;

                try {

                    await updateDoc(
                        doc(db, "produtos", produto.id),
                        { disponivel: !produto.disponivel }
                    );

                    if (versao !== versaoSessao) return;

                    await carregarAdmin(versao);

                    if (versao === versaoSessao) {
                        exibirMensagem(
                            "Disponibilidade atualizada.",
                            "sucesso"
                        );
                    }

                } catch (erro) {

                    if (versao === versaoSessao) {
                        exibirMensagem(
                            "Erro ao alterar o produto.",
                            "erro"
                        );
                    }

                    console.error(erro);

                } finally {

                    botaoDisponibilidade.disabled = false;
                }
            },
            "secundario"
        );

        const acoes = criarElemento(
            "div",
            "",
            "acoes-gerenciamento"
        );

        acoes.append(botaoEditar, botaoDisponibilidade);

        card.appendChild(acoes);
        listaProdutosAdmin.appendChild(card);
    });
}

// ========================================
// CADASTRO E EDIÇÃO DE PRODUTOS
// ========================================

if (formProduto) {

    formProduto.addEventListener("submit", async evento => {

        evento.preventDefault();

        if (!auth.currentUser || painelAdmin.hidden) return;

        const produto = {

            nome: document.getElementById("produto-nome").value.trim(),

            descricao: document.getElementById("produto-descricao").value.trim(),

            precoCentavos: Math.round(
                Number(document.getElementById("produto-preco").value) * 100
            ),

            categoria: document.getElementById("produto-categoria").value.trim(),

            imagem: document.getElementById("produto-imagem").value.trim(),

            disponivel: document.getElementById("produto-disponivel").checked
        };

        // Valida os dados informados
        if (!produto.nome ||
            !produto.descricao ||
            !produto.categoria ||
            !produto.imagem ||
            !Number.isSafeInteger(produto.precoCentavos) ||
            produto.precoCentavos <= 0 ||
            produto.precoCentavos > 1000000) {

            exibirMensagem("Confira os dados do produto.", "erro");
            return;
        }

        // Utiliza imagens existentes na pasta do projeto
        if (!/^assets\/imagens\/[a-zA-Z0-9_.-]+\.(jpg|jpeg|png|webp|svg)$/i
            .test(produto.imagem)) {

            exibirMensagem(
                "Informe um caminho de imagem válido em assets/imagens/.",
                "erro"
            );

            return;
        }

        const versao = versaoSessao;
        const botao = formProduto.querySelector("[type='submit']");
        const idEdicao = produtoEmEdicao;

        botao.disabled = true;

        try {

            if (idEdicao) {

                // Atualiza um produto existente
                await updateDoc(
                    doc(db, "produtos", idEdicao),
                    produto
                );

            } else {

                // Gera um identificador único para o novo produto
                const id = crypto.randomUUID();

                await setDoc(
                    doc(db, "produtos", id),
                    produto
                );
            }

            if (versao !== versaoSessao) return;

            limparFormulario();

            await carregarAdmin(versao);

            if (versao === versaoSessao) {
                exibirMensagem(
                    "Produto salvo com sucesso.",
                    "sucesso"
                );
            }

        } catch (erro) {

            if (versao === versaoSessao) {
                exibirMensagem(
                    "Não foi possível salvar o produto.",
                    "erro"
                );
            }

            console.error(erro);

        } finally {

            botao.disabled = false;
        }
    });

    document.getElementById("btn-cancelar-edicao")
        .addEventListener("click", limparFormulario);
}

// ========================================
// CARREGAMENTO DO PAINEL ADMINISTRATIVO
// ========================================

async function carregarAdmin(versao) {

    const usuario = auth.currentUser;

    if (!usuario) return;

    const [pedidos, resultadoProdutos] = await Promise.all([

        consultarPedidos(usuario, true),

        getDocs(collection(db, "produtos"))

    ]);

    // Evita exibir dados de uma sessão anterior
    if (versao !== versaoSessao) return;

    const produtos = resultadoProdutos.docs.map(documento => ({
        ...documento.data(),
        id: documento.id
    }));

    document.getElementById("indicador-produtos").textContent =
        produtos.length;

    document.getElementById("indicador-pedidos").textContent =
        pedidos.length;

    document.getElementById("indicador-pendentes").textContent =
        pedidos.filter(pedido => pedido.status === "pendente").length;

    renderizarPedidos(pedidos, true);
    renderizarProdutosAdmin(produtos);
}

// ========================================
// CONTROLE DE ACESSO E INICIALIZAÇÃO
// ========================================

onAuthStateChanged(auth, async usuario => {

    const versao = ++versaoSessao;

    listaPedidos.replaceChildren();

    linkLogin.hidden = Boolean(usuario);

    if (linkAdmin) linkAdmin.hidden = true;

    if (painelAdmin) {

        painelAdmin.hidden = true;
        listaProdutosAdmin.replaceChildren();
        limparFormulario();
    }

    if (!usuario) {

        exibirMensagem(
            "Entre na sua conta para acessar esta página."
        );

        return;
    }

    exibirMensagem("Carregando informações...");

    try {

        const administrador = await verificarAdmin(usuario);

        if (versao !== versaoSessao) return;

        if (modoAdmin) {

            if (!administrador) {

                exibirMensagem(
                    "Acesso restrito aos administradores.",
                    "erro"
                );

                return;
            }

            await carregarAdmin(versao);

            if (versao !== versaoSessao) return;

            painelAdmin.hidden = false;

        } else {

            linkAdmin.hidden = !administrador;

            const pedidos = await consultarPedidos(usuario, false);

            if (versao !== versaoSessao) return;

            renderizarPedidos(pedidos, false);
        }

        exibirMensagem("");

    } catch (erro) {

        if (versao !== versaoSessao) return;

        exibirMensagem(
            "Não foi possível carregar as informações.",
            "erro"
        );

        console.error(erro);
    }
});
