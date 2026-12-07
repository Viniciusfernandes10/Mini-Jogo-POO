// ============================================================
// CLASSE Coletavel: vida extra + escudo temporário (poder especial)
// ============================================================
class Coletavel {
  // [REQUISITO: atributo PRIVATE - classe 3 de 3]
  #cura;

  constructor() {
    let posicao = Coletavel.sortearPosicao();
    this.x = posicao.x;
    this.y = posicao.y;
    this.raio = 14;
    this.#cura = 1;             // quanta vida devolve
  }

  // [REQUISITO: par GET/SET - 3 de 3]
  get cura() {
    return this.#cura;
  }

  set cura(valor) {
    this.#cura = valor < 0 ? 0 : valor;
  }

  // [REQUISITO: método ESTÁTICO - 3 de 3]
  // Sorteia um lugar aleatório do mapa (longe das bordas).
  static sortearPosicao() {
    return {
      x: random(40, width - 40),
      y: random(70, height - 40)
    };
  }

  // O PODER ESPECIAL: recupera vida E dá escudo por 3 segundos
  aplicar(jogador) {
    jogador.vida = jogador.vida + this.cura;
    jogador.ativarEscudo(3000);
  }

  show() {
    let pulso = sin(millis() / 200) * 3;   // faz o círculo "respirar"
    push();
    noStroke();
    fill(60, 200, 90);
    circle(this.x, this.y, (this.raio + pulso) * 2);
    fill(255);
    rectMode(CENTER);
    rect(this.x, this.y, 16, 5);           // cruz branca
    rect(this.x, this.y, 5, 16);
    pop();
  }
}
