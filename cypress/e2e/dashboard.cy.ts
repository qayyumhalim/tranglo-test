describe('Currency Dashboard E2E', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should display the dashboard header', () => {
    cy.get('.dash-title').should('contain', 'Currency Dashboard');
    cy.contains('Currency Dashboard').should('be.visible');
  });

  it('should have a working currency converter', () => {
    cy.get('app-converter').should('exist');
    
    cy.get('p-inputnumber input').first().clear().type('100');
    
    cy.get('.converter-result-amount').should('exist');
  });

  it('should be able to toggle dark mode', () => {
    cy.get('.dash-header-actions p-togglebutton').click();
    cy.get('html').should('have.class', 'dark-theme');
  });
});
