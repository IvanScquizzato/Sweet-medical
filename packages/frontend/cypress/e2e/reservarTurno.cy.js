describe("Reservar un turno", () => {
  it("el paciente puede preseleccionar y reservar un turno disponible", () => {
    cy.visit("/login");

    cy.get('input[placeholder="Nombre de usuario"]').type("juan_perez");
    cy.get('input[placeholder="Contraseña"]').type("paciente123");
    cy.contains("button", "Ingresar").click();

    cy.url().should("not.include", "/login");

    cy.contains("a", "Buscar Turnos").click();
    cy.url().should("include", "/buscar-turnos");

    cy.contains(".turno-card button", "Preseleccionar", { timeout: 10000 }).should("be.visible");

    cy.get(".turno-card")
      .first()
      .then(($card) => {
        cy.wrap({
          turnoReservadoTexto: $card.text(),
          fechaTurnoReservado: $card.find(".ant-card-head-title").text(),
          medicoTurnoReservado: $card.find(".turno-medico").text(),
        }).as("datosTurno");
      });

    cy.get(".turno-card")
      .first()
      .within(() => {
        cy.contains("button", "Preseleccionar").click();
      });

    cy.get(".preseleccion").contains("button", "Reservar").click();

    cy.get(".ant-modal-confirm").should("be.visible");
    cy.get(".ant-modal-confirm").contains("button", "OK").click();

    cy.get(".ant-modal-confirm").should("not.exist");

    cy.get("@datosTurno").then(({ turnoReservadoTexto }) => {
      cy.get(".turno-card", { timeout: 10000 }).should(($cards) => {
        const textos = $cards.toArray().map((el) => el.innerText);
        expect(textos).to.not.include(turnoReservadoTexto);
      });
    });

    // También debe aparecer en "Turnos Reservados", con estado Reservado
    cy.contains("a", "Turnos Reservados").click();
    cy.url().should("include", "/turnos-reservados");

    cy.get("@datosTurno").then(({ medicoTurnoReservado, fechaTurnoReservado }) => {
      // Solo comparamos día y mes: la hora no sirve como huella porque esta pantalla
      // fuerza formato 24hs (hour12: false) y el buscador usa el formato 12hs por defecto,
      // así que el texto de la hora no es idéntico entre ambas.
      const diaYMes = fechaTurnoReservado.split(",").slice(0, 2).join(",");

      cy.get(".turno-card-agendado", { timeout: 10000 }).should(($cards) => {
        const coincide = $cards
          .toArray()
          .some(
            (el) =>
              el.innerText.includes(medicoTurnoReservado) &&
              el.innerText.includes(diaYMes) &&
              el.innerText.includes("Reservado"),
          );
        expect(coincide).to.be.true;
      });
    });
  });
});
