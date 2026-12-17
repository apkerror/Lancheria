describe("Testes do cardápio Brasa Nobre", () => {

    // Acessa o cardápio antes de cada teste
    beforeEach(() => {

        cy.visit(
            "https://apkerror.github.io/Lancheria/cardapio-carrinho.html"
        );

        // Aguarda os produtos do Firebase
        cy.get(".produto-card", { timeout: 20000 })
            .should("have.length.greaterThan", 0);
    });

    // Testa o carregamento dos produtos
    it("Deve carregar os produtos do cardápio", () => {

        cy.get(".produto-card").first()
            .should("be.visible");
    });

    // Testa o filtro de categorias
    it("Deve filtrar os combos", () => {

        cy.contains("#filtros-categorias button", "Combos")
            .click();

        cy.get(".produto-card").each(card => {

            cy.wrap(card)
                .find(".produto-categoria")
                .invoke("text")
                .should("match", /^\s*combos\s*$/i);
        });
    });

    // Testa a inclusão de um produto
    it("Deve adicionar um produto ao carrinho", () => {

        cy.get(".btn-adicionar").first().click();

        cy.get("#quantidade-carrinho")
            .should("have.text", "1");
    });

    // Testa a remoção de um produto
    it("Deve remover um produto do carrinho", () => {

        cy.get(".btn-adicionar").first().click();

        cy.get("#itens-carrinho .btn-remover")
            .first()
            .click();

        cy.get("#quantidade-carrinho")
            .should("have.text", "0");
    });

    // Testa o cálculo do total e a quantidade
    it("Deve atualizar a quantidade e o valor total", () => {

        cy.get(".produto-card").first()
            .find(".produto-preco")
            .invoke("text")
            .then(preco => {

                const centavos = Number(
                    preco.replace(/\D/g, "")
                );

                cy.get(".btn-adicionar").first().click();

                cy.get(".btn-aumentar").first().click();

                cy.get("#quantidade-carrinho")
                    .should("have.text", "2");

                cy.get("#total-carrinho").should(elemento => {

                    const total = Number(
                        elemento.text().replace(/\D/g, "")
                    );

                    expect(total).to.equal(centavos * 2);
                });
            });
    });

    // Testa a persistência do carrinho
    it("Deve manter o carrinho ao atualizar a pagina", () => {

        cy.get(".btn-adicionar").first().click();

        cy.reload();

        cy.get("#quantidade-carrinho", { timeout: 20000 })
            .should("have.text", "1");
    });

    // Testa a utilização do cardápio no celular
    it("Deve funcionar em uma tela mobile", () => {

        cy.viewport(390, 844);

        cy.get(".produto-card").first()
            .should("be.visible");

        cy.get(".btn-adicionar").first().click();

        cy.get("#quantidade-carrinho")
            .should("have.text", "1");
    });

});