
// ========================================
// CONSULTA DE PRODUTOS NO FIRESTORE
// ========================================

// Importa o banco de dados
import { db } from "./firebase.js";

// Importa as funções de consulta
import {
    collection,
    getDocs,
    query,
    where
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Busca os produtos disponíveis no cardápio
export async function listarProdutosDisponiveis() {

    // Referência à coleção de produtos
    const produtosRef = collection(db, "produtos");

    // Filtra somente os produtos disponíveis
    const consulta = query(
        produtosRef,
        where("disponivel", "==", true)
    );

    // Executa a consulta
    const resultado = await getDocs(consulta);

    // Converte os documentos em uma lista de produtos
    return resultado.docs.map(documento => ({
        ...documento.data(),
        id: documento.id
    }));
}
