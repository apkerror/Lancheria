
// ========================================
// CONFIGURAÇÃO DO FIREBASE
// ========================================

// Importa o SDK do Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
// Importa o serviço de autenticação
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
// Importa o serviço de banco de dados
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Configurações do projeto Brasa Nobre
const firebaseConfig = {
    apiKey: "AIzaSyBrH1Q1DuPQ6GiVzWpTFn-84YRfGzUdV78",
    authDomain: "lancheria-brasa-nobre.firebaseapp.com",
    projectId: "lancheria-brasa-nobre",
    storageBucket: "lancheria-brasa-nobre.firebasestorage.app",
    messagingSenderId: "1094220185601",
    appId: "1:1094220185601:web:0727dc7082e03d38d90000"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);
// Inicializa o serviço de autenticação de clientes
const auth = getAuth(app);
// Inicializa o serviço de banco de dados
const db = getFirestore(app);
// Disponibiliza o Firebase para outros arquivos
export { app, auth, db };

// Confirma a inicialização no console
console.log("Firebase inicializado com sucesso!", app.name);

// Confirma a inicialização da autenticação
console.log("Firebase Authentication inicializado!", auth.app.name);

// Confirma a inicialização do banco de dados
console.log("Cloud Firestore inicializado!", db.app.name);