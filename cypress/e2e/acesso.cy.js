describe("Testes de autenticacao e acesso", () => {

    // Verifica a validação do formulário de login
    it("Deve identificar um e-mail invalido", () => {

        cy.visit(
            "https://apkerror.github.io/Lancheria/cadastro-login.html"
        );

        cy.get("#login-email", { timeout: 20000 })
            .should("be.enabled")
            .type("email-invalido");

        cy.get("#login-email").should(elemento => {

            expect(elemento[0].validity.typeMismatch)
                .to.equal(true);
        });
    });

    // Verifica a proteção do painel administrativo
    it("Deve bloquear o acesso administrativo sem login", () => {

        cy.visit(
            "https://apkerror.github.io/Lancheria/admin.html"
        );

        cy.get("#mensagem-gerenciamento", { timeout: 20000 })
            .should("contain.text", "Entre na sua conta");

        cy.get("#painel-admin")
            .should("not.be.visible");

        cy.get("#link-login")
            .should("be.visible");
    });

});