
// ========================================
// AUTENTICAÇÃO DE CLIENTES
// ========================================

// Importa a autenticação configurada no projeto
import { auth } from "./firebase.js";

// Importa as funções de autenticação do Firebase
import {
    createUserWithEmailAndPassword,
    updateProfile,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// ========================================
// ELEMENTOS DO FORMULÁRIO
// ========================================

const formCadastro = document.getElementById("form-cadastro");
const mensagemCadastro = document.getElementById("mensagem-cadastro");
const camposCadastro = formCadastro.querySelector("fieldset");

// Elementos do formulário de login
const formLogin = document.getElementById("form-login");
const mensagemLogin = document.getElementById("mensagem-login");
const camposLogin = formLogin.querySelector("fieldset");

// Elementos da sessão do cliente
const autenticacaoLayout = document.getElementById("autenticacao-layout");
const sessaoCliente = document.getElementById("sessao-cliente");
const clienteEmail = document.getElementById("cliente-email");
const mensagemSessao = document.getElementById("mensagem-sessao");
const btnSair = document.getElementById("btn-sair");
// Botão de recuperação de senha
const btnRecuperarSenha = document.getElementById("btn-recuperar-senha");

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
            mensagemSessao,
            `Conta criada com sucesso! Bem-vindo(a), ${nome}.`,
            "sucesso"
        );

        // Limpa os campos do formulário
        formCadastro.reset();

    } catch (erro) {

        // Trata falhas após a criação da conta
        if (contaCriada) {
            exibirMensagem(
                mensagemSessao,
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
        camposCadastro.disabled = Boolean(auth.currentUser);
    }
});


// ========================================
// LOGIN DE CLIENTES
// ========================================

formLogin.addEventListener("submit", async (evento) => {

    // Impede o envio tradicional do formulário
    evento.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const senha = document.getElementById("login-senha").value;

    // Valida os campos obrigatórios
    if (!email || !senha) {
        exibirMensagem(
            mensagemLogin,
            "Preencha o e-mail e a senha.",
            "erro"
        );
        return;
    }

    // Impede tentativas duplicadas
    camposLogin.disabled = true;

    mensagemLogin.classList.remove(
        "mensagem-erro",
        "mensagem-sucesso"
    );

    mensagemLogin.textContent = "Entrando...";

    try {

        // Autentica o cliente no Firebase
        await signInWithEmailAndPassword(
            auth,
            email,
            senha
        );

        // Limpa o formulário após o login
        formLogin.reset();
        mensagemLogin.textContent = "";

    } catch (erro) {

        // Mensagem padrão para credenciais inválidas
        let mensagem = "Não foi possível entrar. Verifique seu e-mail e senha.";

        if (erro.code === "auth/network-request-failed") {
            mensagem = "Verifique sua conexão com a internet.";
        }

        if (erro.code === "auth/too-many-requests") {
            mensagem = "Muitas tentativas. Tente novamente mais tarde.";
        }

        exibirMensagem(mensagemLogin, mensagem, "erro");

        console.error("Erro no login:", erro.code);

    } finally {

        // Mantém o formulário bloqueado se estiver autenticado
        camposLogin.disabled = Boolean(auth.currentUser);
    }
});

// ========================================
// LOGOUT DO CLIENTE
// ========================================

btnSair.addEventListener("click", async () => {

    // Impede cliques duplicados
    btnSair.disabled = true;

    try {

        // Encerra a sessão no Firebase
        await signOut(auth);

    } catch (erro) {

        exibirMensagem(
            mensagemSessao,
            "Não foi possível sair da conta.",
            "erro"
        );

        console.error("Erro no logout:", erro.code);

    } finally {

        btnSair.disabled = false;
    }
});

// ========================================
// MONITORAMENTO DA AUTENTICAÇÃO
// ========================================

// Identifica se existe um cliente autenticado
onAuthStateChanged(auth, usuario => {

    if (usuario) {

        // Oculta os formulários de cadastro e login
        autenticacaoLayout.hidden = true;

        // Exibe a área do cliente
        sessaoCliente.hidden = false;

        // Identifica o cliente pelo e-mail
        clienteEmail.textContent = usuario.email;

        camposLogin.disabled = true;
        camposCadastro.disabled = true;

    } else {

        // Oculta a área do cliente
        sessaoCliente.hidden = true;

        // Exibe os formulários novamente
        autenticacaoLayout.hidden = false;

        clienteEmail.textContent = "";
        mensagemSessao.textContent = "";
        mensagemLogin.textContent = "";
        mensagemCadastro.textContent = "";

        // Habilita os formulários
        camposLogin.disabled = false;
        camposCadastro.disabled = false;
    }
});


// ========================================
// RECUPERAÇÃO DE SENHA
// ========================================

btnRecuperarSenha.addEventListener("click", async () => {

    // Localiza o campo de e-mail do login
    const campoEmail = document.getElementById("login-email");
    const email = campoEmail.value.trim();

    // Verifica se o cliente informou o e-mail
    if (!email) {
        exibirMensagem(
            mensagemLogin,
            "Informe seu e-mail para recuperar a senha.",
            "erro"
        );

        campoEmail.focus();
        return;
    }

    // Verifica se o e-mail possui um formato válido
    if (!campoEmail.checkValidity()) {
        campoEmail.reportValidity();
        return;
    }

    // Impede envios duplicados durante a solicitação
    camposLogin.disabled = true;

    mensagemLogin.classList.remove(
        "mensagem-sucesso",
        "mensagem-erro"
    );

    mensagemLogin.textContent = "Enviando solicitação...";

    try {

        // Define o idioma dos e-mails de autenticação
        auth.languageCode = "pt-BR";

        // Solicita o envio do e-mail de recuperação
        await sendPasswordResetEmail(auth, email);

        exibirMensagem(
            mensagemLogin,
            "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.",
            "sucesso"
        );

    } catch (erro) {

        // Tratamento dos possíveis erros
        let mensagem = "Não foi possível recuperar a senha. Tente novamente.";

        if (erro.code === "auth/invalid-email") {
            mensagem = "Informe um e-mail válido.";
        }

        if (erro.code === "auth/user-not-found") {
            exibirMensagem(
                mensagemLogin,
                "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.",
                "sucesso"
            );

            return;
        }

        if (erro.code === "auth/too-many-requests") {
            mensagem = "Muitas solicitações. Tente novamente mais tarde.";
        }

        if (erro.code === "auth/network-request-failed") {
            mensagem = "Verifique sua conexão com a internet.";
        }

        exibirMensagem(mensagemLogin, mensagem, "erro");

        console.error("Erro na recuperação:", erro.code);

    } finally {

        // Libera o formulário após a solicitação
        camposLogin.disabled = Boolean(auth.currentUser);
    }
});

// Habilita o botão após carregar sua funcionalidade
btnRecuperarSenha.disabled = false;


