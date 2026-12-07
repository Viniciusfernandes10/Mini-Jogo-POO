// ============================================================
// CLASSE FILHA 2: TanqueInimigo (herda de Tanque)
// ============================================================
class TanqueInimigo extends Tanque {
  constructor(x, y, cor = "#1d4ed8", intervaloTiro = 2500, vida = 2) {
    // [REQUISITO: super() - 2 de 3]
    super(x, y, cor, vida, 1.2);

    // [REQUISITO: NOVO ATRIBUTO da classe filha]
    this.intervaloTiro = intervaloTiro;   // de quanto em quanto tempo atira (ms)

    this.ultimoTiro = millis();
    this.direcao = random(TWO_PI);        // direção em que está andando
    this.proximaTroca = millis() + random(1000, 2500);
    this.corBala = "#90e0ef";
    this.velocidadeBala = 3.2;            // bala mais lenta que a do jogador
  }

  // Move aleatoriamente, mira no jogador e atira de vez em quando.
  // Devolve a lista de balas criadas neste frame (pode ser vazia).
  atualizar(alvo) {
    // O canhão sempre aponta para o jogador
    this.angulo = atan2(alvo.y - this.y, alvo.x - this.x);

    // De tempos em tempos escolhe uma nova direção para andar
    if (millis() > this.proximaTroca) {
      this.direcao = random(TWO_PI);
      this.proximaTroca = millis() + random(1000, 2500);
    }
    this.x = this.x + cos(this.direcao) * this.velocidade;
    this.y = this.y + sin(this.direcao) * this.velocidade;

    // Bateu na parede? Escolhe outra direção
    if (this.manterNaTela()) {
      this.direcao = random(TWO_PI);
    }

    // Hora de atirar?
    if (millis() - this.ultimoTiro > this.intervaloTiro) {
      this.ultimoTiro = millis();
      return this.atirar(random(-0.2, 0.2));   // erra a mira um pouquinho
    }
    return [];
  }
}
