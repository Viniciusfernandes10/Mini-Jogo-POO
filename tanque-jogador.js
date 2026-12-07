// ============================================================
// CLASSE FILHA 1: TanqueJogador (herda de Tanque)
// ============================================================
class TanqueJogador extends Tanque {
  constructor(x, y) {
    // [REQUISITO: super() - 1 de 3]
    // Chama o construtor do pai: x, y, cor, vida inicial 2, velocidade 3, vida máxima 3
    super(x, y, "#d62828", 2, 3, 3);

    // [REQUISITO: NOVO ATRIBUTO da classe filha]
    this.pontos = 0;

    this.recarga = 350;         // tempo mínimo entre tiros (milissegundos)
    this.ultimoTiro = 0;
    this.protegidoAte = 0;      // até quando o escudo/invulnerabilidade dura
    this.corBala = "#ffd60a";
  }

  // Lê o teclado: andando OU girando sozinho.
  atualizar() {
    let dx = 0;
    let dy = 0;
    if (keyIsDown(87) || keyIsDown(UP_ARROW))    dy = dy - 1;  // W
    if (keyIsDown(83) || keyIsDown(DOWN_ARROW))  dy = dy + 1;  // S
    if (keyIsDown(65) || keyIsDown(LEFT_ARROW))  dx = dx - 1;  // A
    if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) dx = dx + 1;  // D

    if (dx !== 0 || dy !== 0) {
      // PULO DO GATO: atan2(dy, dx) transforma a direção apertada
      // em um ângulo. O tanque aponta para lá e anda nessa direção.
      this.angulo = atan2(dy, dx);
      this.x = this.x + cos(this.angulo) * this.velocidade;
      this.y = this.y + sin(this.angulo) * this.velocidade;
    } else {
      // Nenhuma tecla de direção: o tanque gira sozinho.
      this.angulo = this.angulo + 0.05;
    }
    this.manterNaTela();
  }

  // Só atira se já passou o tempo de recarga
  tentarAtirar() {
    if (millis() - this.ultimoTiro < this.recarga) {
      return [];                // lista vazia = não atirou
    }
    this.ultimoTiro = millis();
    return this.atirar();       // atirar() vem da classe pai
  }

  estaProtegido() {
    return millis() < this.protegidoAte;
  }

  ativarEscudo(duracao) {
    this.protegidoAte = millis() + duracao;
  }

  // [REQUISITO: PENALIZAÇÃO] perder vida quando o inimigo acerta.
  // Depois de levar dano, fica protegido por um tempinho para não
  // perder toda a vida de uma vez.
  levarDano(dano) {
    if (this.estaProtegido()) {
      return false;
    }
    this.vida = this.vida - dano;   // usa o set vida() da classe pai
    this.protegidoAte = millis() + 1200;
    return true;
  }

  // Sobrescreve show(): desenha o tanque normal + anel de proteção
  show() {
    super.show();               // reaproveita o desenho do pai
    if (this.estaProtegido()) {
      push();
      noFill();
      stroke(0, 220, 255, 200);
      strokeWeight(3);
      circle(this.x, this.y, this.raio * 2 + 14);
      pop();
    }
  }
}
