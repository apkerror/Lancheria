// ========================================
// GERADOR DE PIX ESTÁTICO (BR CODE)
// ========================================

// Monta um campo com identificador, tamanho e conteúdo
function campoPix(id, valor) {

    if (valor.length > 99) {
        throw new Error("Campo Pix excedeu o tamanho permitido.");
    }

    return id
        + String(valor.length).padStart(2, "0")
        + valor;
}

// Prepara o nome e a cidade no padrão do BR Code
function formatarTextoPix(texto, limite) {

    const resultado = String(texto || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase()
        .replace(/[^A-Z0-9 ]/g, "")
        .trim();

    if (!resultado || resultado.length > limite) {
        throw new Error("Nome ou cidade Pix inválidos.");
    }

    return resultado;
}

// Calcula o CRC16-CCITT-FALSE usado no Pix
function calcularCRC16(texto) {

    let crc = 0xFFFF;

    for (const byte of new TextEncoder().encode(texto)) {

        crc ^= byte << 8;

        for (let i = 0; i < 8; i++) {

            crc = (crc & 0x8000)
                ? ((crc << 1) ^ 0x1021) & 0xFFFF
                : (crc << 1) & 0xFFFF;
        }
    }

    return crc.toString(16)
        .toUpperCase()
        .padStart(4, "0");
}

// Gera o texto do Pix Copia e Cola com valor fixo
export function gerarCodigoPix({
    chave,
    nome,
    cidade,
    valorCentavos,
    identificador = "***"
}) {

    // Validação estrutural da chave (não consulta o banco)
    if (typeof chave !== "string" ||
        !/^[\x21-\x7E]{1,77}$/.test(chave)) {

        throw new Error("Informe uma chave Pix válida.");
    }

    // O total deve ser um inteiro positivo em centavos
    if (!Number.isSafeInteger(valorCentavos) ||
        valorCentavos <= 0 ||
        valorCentavos > 999999999999) {

        throw new Error("Valor do Pix inválido.");
    }

    // Identificação opcional de até 25 caracteres alfanuméricos
    if (typeof identificador !== "string" ||
        (identificador !== "***" &&
            !/^[A-Za-z0-9]{1,25}$/.test(identificador))) {

        throw new Error("Identificador do pedido inválido.");
    }

    // Converte centavos para reais, sem depender do formato local
    const valor =
        Math.floor(valorCentavos / 100) + "." +
        String(valorCentavos % 100).padStart(2, "0");

    // Dados do recebedor
    const contaPix =
        campoPix("00", "br.gov.bcb.pix") +
        campoPix("01", chave);

    // Monta os campos do BR Code
    const codigo =
        campoPix("00", "01") +
        campoPix("26", contaPix) +
        campoPix("52", "0000") +
        campoPix("53", "986") +
        campoPix("54", valor) +
        campoPix("58", "BR") +
        campoPix("59", formatarTextoPix(nome, 25)) +
        campoPix("60", formatarTextoPix(cidade, 15)) +
        campoPix("62", campoPix("05", identificador)) +
        "6304";

    // Anexa o verificador de integridade
    return codigo + calcularCRC16(codigo);
}

// ========================================
// CONFIGURAÇÃO DO PIX
// ========================================

const PIX_CONFIG = {
    chave: "kenkurusaka@gmail.com",
    nome: "BRASA NOBRE",
    cidade: "Porto Alegre"
};

// Gera o Pix utilizando o identificador do pedido
export function gerarPixPedido(idPedido, valorCentavos) {

    if (!PIX_CONFIG.chave || !PIX_CONFIG.cidade) {
        throw new Error("Pagamento Pix não configurado.");
    }

    return gerarCodigoPix({
        chave: PIX_CONFIG.chave,
        nome: PIX_CONFIG.nome,
        cidade: PIX_CONFIG.cidade,
        valorCentavos: valorCentavos,
        identificador: idPedido
    });
}

// ========================================
// EXIBIÇÃO DO QR CODE REAL
// ========================================

export function exibirPixPedido(codigo) {

    const area = document.getElementById("area-pix");
    const qrCode = document.getElementById("pix-qrcode");
    const campo = document.getElementById("pix-copia-cola");
    const btnCopiar = document.getElementById("btn-copiar-pix");
    const mensagem = document.getElementById("mensagem-pix");

    area.hidden = false;

    qrCode.replaceChildren();

    campo.value = codigo;
    btnCopiar.disabled = false;

    // Gera o QR Code
    try {

        new window.QRCode(qrCode, {
            text: codigo,
            width: 220,
            height: 220,
            colorDark: "#000000",
            colorLight: "#FFFFFF",
            correctLevel: window.QRCode.CorrectLevel.M
        });

        mensagem.textContent = "Aguardando pagamento.";

    } catch (erro) {

        mensagem.textContent =
            "Utilize o Pix Copia e Cola para pagar.";

        console.error("Erro ao gerar QR Code:", erro);
    }

    // Permite copiar o código Pix
    btnCopiar.onclick = async () => {

        try {

            await navigator.clipboard.writeText(codigo);

            mensagem.textContent = "Código Pix copiado!";

        } catch (erro) {

            campo.select();

            mensagem.textContent =
                "Selecione e copie o código manualmente.";
        }
    };
}