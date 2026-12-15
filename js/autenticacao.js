
// ========================================
// AUTENTICAÇÃO DE CLIENTES
// ========================================

// Importa a autenticação configurada no projeto
import { auth } from "./firebase.js";

// Importa as funções de cadastro e atualização do perfil
import {
    createUserWithEmailAndPassword,
    updateProfile
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// ========================================
// ELEMENTOS DO FORMULÁRIO
// ========================================

const formCadastro = document.getElementById("form-cadastro");
const mensagemCadastro = document.getElementById("mensagem-cadastro");
const camposCadastro = formCadastro.querySelector("fieldset");

// ========================================
// MENSAGENS DO FORMULÁRIO
// ========================================

function exibirMensagem(elemento, mensagem, tipo) {

    // Remove a estilização da mensagem anterior
    elemento.classList.remove(
        "mensagem-sucesso",
        "mensagem-erro"
    );

    // Exibe a nova mensagem
    elemento.textContent = mensagem;
    elemento.classList.add(`mensagem-${tipo}`);
}

// ========================================
// TRATAMENTO DE ERROS
// ========================================

function traduzirErro(codigo) {

    switch (codigo) {

        case "auth/email-already-in-use":
            return "Não foi possível cadastrar este e-mail. Verifique os dados ou tente entrar.";

        case "auth/invalid-email":
            return "Informe um e-mail válido.";

        case "auth/weak-password":
            return "Escolha uma senha mais forte.";

        case "auth/password-does-not-meet-requirements":
            return "A senha não atende aos requisitos de segurança.";

        case "auth/network-request-failed":
            return "Verifique sua conexão com a internet.";

        case "auth/too-many-requests":
            return "Muitas tentativas. Tente novamente mais tarde.";

        case "auth/operation-not-allowed":
            return "O cadastro por e-mail e senha não está habilitado.";

        default:
            return "Não foi possível realizar o cadastro.";
    }
}

// ========================================
// CADASTRO DE CLIENTES
// ========================================

formCadastro.addEventListener("submit", async (evento) => {

    // Impede o envio tradicional do formulário
    evento.preventDefault();

    // Obtém os dados informados pelo cliente
    const nome = document.getElementById("cadastro-nome").value.trim();
    const email = document.getElementById("cadastro-email").value.trim();
    const senha = document.getElementById("cadastro-senha").value;
    const confirmarSenha = document.getElementById("confirmar-senha").value;

    // Valida os campos obrigatórios
    if (!nome || !email || !senha || !confirmarSenha) {
        exibirMensagem(
            mensagemCadastro,
            "Preencha todos os campos.",
            "erro"
        );
        return;
    }

    // Verifica o tamanho mínimo da senha
    if (senha.length < 6) {
        exibirMensagem(
            mensagemCadastro,
            "A senha deve possuir pelo menos 6 caracteres.",
            "erro"
        );
        return;
    }

    // Verifica se as senhas são iguais
    if (senha !== confirmarSenha) {
        exibirMensagem(
            mensagemCadastro,
            "As senhas não coincidem.",
            "erro"
        );
        return;
    }

    // Impede envios duplicados durante o cadastro
    camposCadastro.disabled = true;
    mensagemCadastro.textContent = "Criando sua conta...";

    let contaCriada = false;

    try {

        // Cria a conta no Firebase Authentication
        const credencial = await createUserWithEmailAndPassword(
            auth,
            email,
            senha
        );

        contaCriada = true;

        // Salva o nome no perfil do usuário
        await updateProfile(credencial.user, {
            displayName: nome
        });

        // Exibe a confirmação do cadastro
        exibirMensagem(
            mensagemCadastro,
            `Conta criada com sucesso! Bem-vindo(a), ${nome}.`,
            "sucesso"
        );

        // Limpa os campos do formulário
        formCadastro.reset();

    } catch (erro) {

        // Trata falhas após a criação da conta
        if (contaCriada) {
            exibirMensagem(
                mensagemCadastro,
                "Conta criada, mas não foi possível salvar seu nome.",
                "erro"
            );

            formCadastro.reset();
        } else {
            exibirMensagem(
                mensagemCadastro,
                traduzirErro(erro.code),
                "erro"
            );
        }

        // Registra somente o código do erro
        console.error("Erro no cadastro:", erro.code);

    } finally {

        // Permite nova tentativa somente se a conta não foi criada
        camposCadastro.disabled = contaCriada;
    }
});

// Habilita o formulário após carregar a lógica de cadastro
camposCadastro.disabled = false;
