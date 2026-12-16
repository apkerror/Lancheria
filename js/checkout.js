
// ========================================
// FINALIZAÇÃO DE PEDIDOS
// ========================================

import { auth, db } from "./firebase.js";

import { listarProdutosDisponiveis }
    from "./produtos-firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Configurações do checkout
const CHAVE_CARRINHO = "brasa-nobre-carrinho";
const LIMITE_ITENS = 5;
const LIMITE_QUANTIDADE = 20;

let itensPedido = [];
let totalPedido = 0;
let carregado = false;
let enviando = false;
let finalizado = false;

// Elementos do HTML
const cliente = document.getElementById("checkout-cliente");
const linkLogin = document.getElementById("checkout-login");
const listaItens = document.getElementById("checkout-itens");
const total = document.getElementById("checkout-total");
const btnConfirmar = document.getElementById("btn-confirmar-pedido");
const mensagem = document.getElementById("mensagem-checkout");

// Formata valores em reais
function formatarPreco(centavos) {

    return (centavos / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Exibe mensagens
function exibirMensagem(texto, tipo) {

    mensagem.textContent = texto;
    mensagem.className = tipo;
}

// Controla a disponibilidade do botão
function atualizarBotao() {

    btnConfirmar.disabled =
        !auth.currentUser ||
        !carregado ||
        itensPedido.length === 0 ||
        enviando ||
        finalizado;
}

// ========================================
// IDENTIFICAÇÃO DO CLIENTE
// ========================================

onAuthStateChanged(auth, usuario => {

    if (usuario) {

        cliente.textContent = usuario.email;
        linkLogin.hidden = true;

    } else {

        cliente.textContent =
            "Entre na sua conta para finalizar o pedido.";

        linkLogin.hidden = false;
    }

    atualizarBotao();
});

// ========================================
// RECUPERAÇÃO DO CARRINHO
// ========================================

async function carregarCheckout() {

    try {

        const dados = JSON.parse(
            localStorage.getItem(CHAVE_CARRINHO) || "[]"
        );

        listaItens.replaceChildren();

        if (!Array.isArray(dados) || dados.length === 0) {

            listaItens.textContent = "Seu carrinho está vazio.";
            return;
        }

        if (dados.length > LIMITE_ITENS) {

            throw new Error(
                "O pedido permite até 5 tipos de produtos."
            );
        }

        // Consulta os preços e a disponibilidade
        const produtos = await listarProdutosDisponiveis();

        const ids = new Set();

        itensPedido = dados.map(item => {

            if (!item ||
                typeof item.id !== "string" ||
                !Number.isSafeInteger(item.quantidade) ||
                item.quantidade < 1 ||
                item.quantidade > LIMITE_QUANTIDADE ||
                ids.has(item.id)) {

                throw new Error(
                    "Confira as quantidades no carrinho."
                );
            }

            ids.add(item.id);

            const produto = produtos.find(
                produto => produto.id === item.id
            );

            if (!produto) {

                throw new Error(
                    "Um dos produtos não está mais disponível."
                );
            }

            if (!Number.isSafeInteger(produto.precoCentavos) ||
                produto.precoCentavos <= 0 ||
                produto.precoCentavos > 1000000) {

                throw new Error("Produto com preço inválido.");
            }

            return {
                produtoId: produto.id,
                nome: produto.nome,
                quantidade: item.quantidade,
                precoCentavos: produto.precoCentavos
            };
        });

        // Calcula o total atualizado
        totalPedido = itensPedido.reduce(
            (soma, item) =>
                soma + item.precoCentavos * item.quantidade,
            0
        );

        // Exibe os produtos
        itensPedido.forEach(item => {

            const elemento = document.createElement("div");
            elemento.className = "checkout-item";

            const nome = document.createElement("span");

            nome.textContent =
                `${item.quantidade}x ${item.nome}`;

            const preco = document.createElement("strong");

            preco.textContent = formatarPreco(
                item.precoCentavos * item.quantidade
            );

            elemento.append(nome, preco);
            listaItens.appendChild(elemento);
        });

        total.textContent = formatarPreco(totalPedido);

        carregado = true;

    } catch (erro) {

        carregado = false;
        itensPedido = [];

        listaItens.textContent =
            "Não foi possível carregar o pedido.";

        exibirMensagem(
            erro.message || "Confira o carrinho.",
            "erro"
        );

        console.error("Erro no checkout:", erro);

    } finally {

        atualizarBotao();
    }
}

// ========================================
// REGISTRO DO PEDIDO
// ========================================

btnConfirmar.addEventListener("click", async () => {

    const usuario = auth.currentUser;

    if (!usuario || !carregado ||
        itensPedido.length === 0 ||
        enviando || finalizado) {

        return;
    }

    enviando = true;
    atualizarBotao();

    btnConfirmar.textContent = "Registrando pedido...";

    try {

        // Registra o pedido no Firestore
        const pedido = await addDoc(
            collection(db, "pedidos"),
            {
                clienteId: usuario.uid,
                itens: itensPedido,
                totalCentavos: totalPedido,
                status: "pendente",
                recebimento: "retirada",
                pagamento: "na-retirada",
                criadoEm: serverTimestamp()
            }
        );

        finalizado = true;

        // Limpa o carrinho somente após confirmar a gravação
        try {
            localStorage.removeItem(CHAVE_CARRINHO);
        } catch (erro) {
            console.error("Erro ao limpar carrinho:", erro);
        }

        exibirMensagem(
            `Pedido realizado com sucesso! Código: ${pedido.id}`,
            "sucesso"
        );

        btnConfirmar.textContent = "Pedido confirmado";

    } catch (erro) {

        exibirMensagem(
            "Não foi possível registrar o pedido. Confira os produtos e tente novamente.",
            "erro"
        );

        btnConfirmar.textContent = "Confirmar pedido";

        console.error("Erro ao registrar pedido:", erro);

    } finally {

        enviando = false;
        atualizarBotao();
    }
});

// Inicializa o checkout
carregarCheckout();
