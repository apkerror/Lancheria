// ========================================
// GERENCIAMENTO DA SESSÃO GLOBAL
// ========================================

// Importa o serviço de autenticação
import { auth } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// Monitora o estado de autenticação do cliente
onAuthStateChanged(auth, usuario => {

    // Localiza o botão de entrada no cabeçalho
    const botaoEntrar = document.querySelector(".btn-entrar");

    if (!botaoEntrar) return;

    if (usuario) {

        // Cliente autenticado
        botaoEntrar.textContent = "Minha conta";

    } else {

        // Cliente não autenticado
        botaoEntrar.textContent = "Entrar";
    }

    // Direciona para a página de autenticação
    botaoEntrar.href = "cadastro-login.html";
});