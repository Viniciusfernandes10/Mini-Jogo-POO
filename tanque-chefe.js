// ============================================================
// CLASSE FILHA 3: TanqueChefe (herda de TanqueInimigo)
// Mais vida, maior e atira 3 balas de uma vez (em leque).
// ============================================================
class TanqueChefe extends TanqueInimigo {
  constructor(x, y) {
    // [REQUISITO: super() - 3 de 3]
    // Cor roxa, atira a cada 2200 ms e tem 4 de vida
    super(x, y, "#5a189a", 2200, 4);

    // [REQUISITO: NOVO ATRIBUTO da classe filha]
    this.abertura = 0.3;        // ângulo entre as 3 balas do leque

    this.raio = 26;             // maior que os outros tanques
    this.velocidade = 0.9;      // um pouco mais lento
  }

  // POLIMORFISMO: mesmo nome (atirar), comportamento diferente.
  // O sketch chama inimigo.atirar() sem saber se é comum ou chefe.
  atirar(desvio = 0) {
    let centro   = super.atirar(desvio);                  // usa o atirar() do pai
    let esquerda = super.atirar(desvio - this.abertura);
    let direita  = super.atirar(desvio + this.abertura);
    return centro.concat(esquerda, direita);              // junta as 3 listas
  }
}
