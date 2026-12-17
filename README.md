
# Brasa Nobre — Hamburgueria Artesanal

Sistema web de venda de lanches desenvolvido como projeto acadêmico, com uma experiência de compra moderna, elegante e responsiva.

O projeto utiliza a identidade visual Black & Gold, integração com Firebase e versionamento baseado em Git-flow.

## Acesso

[Brasa Nobre — Site](https://apkerror.github.io/Lancheria/)

## Funcionalidades

- Cardápio digital com categorias e filtros.
- Carrinho de compras.
- Cadastro e autenticação de clientes.
- Finalização de pedidos e pagamento via Pix.
- Histórico e acompanhamento de pedidos em tempo real.
- Painel administrativo para gerenciamento de produtos e pedidos.
- Integração com WhatsApp e Instagram.
- Responsividade mobile e desktop.

## Tecnologias

- Cypress
- HTML5 e CSS3
- JavaScript
- Firebase Authentication
- Cloud Firestore
- Git e GitHub
- GitHub Pages

## Estrutura das páginas

| Arquivo | Finalidade |
|---|---|
| `index.html` | Página inicial |
| `cardapio-carrinho.html` | Cardápio e carrinho |
| `cadastro-login.html` | Cadastro e autenticação |
| `checkout.html` | Finalização do pedido |
| `pedidos.html` | Histórico de pedidos |
| `admin.html` | Painel administrativo |

## Identidade visual — Black & Gold

| Elemento | Cor |
|---|---|
| Primária | `#090909` |
| Secundária | `#D4AF37` |
| Hover | `#B8962E` |
| Fundo | `#141414` |
| Superfícies | `#222222` |
| Títulos | `#FAF5E9` |
| Textos | `#A6A6A6` |

## Versionamento

- `main`: versão publicada.
- `master`: versão estável.
- `developer`: integração das funcionalidades.
- `feature/estrutura-layout`: estrutura e identidade visual.
- `feature/cardapio-carrinho`: cardápio e carrinho.
- `feature/firebase`: autenticação e banco de dados.
- `feature/testes-frontend`: testes e validações.
- `feature/pagamento-pix`: integração do pagamento Pix.

## Testes Front-End

Foram implementados nove testes automatizados
com Cypress, todos aprovados.

Os testes abrangem cardápio, carrinho, responsividade
mobile, validação de formulários e controle de acesso.

[Relatório de testes](tests/relatorio-cypress.md)

## Status

Projeto finalizado — versão inicial v1.0.0.

Desenvolvido para fins acadêmicos, com endereço fictício e utilização demonstrativa.
