// ============================================================
// CLASSE Bala
// ============================================================
class Bala {
  // [REQUISITO: atributo PRIVATE - classe 2 de 3]
  // O "#" na frente faz o atributo ser privado: só código DENTRO
  // da classe Bala consegue mexer direto nele.
  #dano;

  constructor(x, y, angulo, cor, velocidade = 6, dano = 1) {
    this.x = x;
    this.y = y;
    this.angulo = angulo;       // direção em que a bala vai (em radianos)
    this.cor = cor;
    this.velocidade = velocidade;
    this.raio = 4;
    this.#dano = dano;
  }

  // [REQUISITO: par GET/SET - 2 de 3]
  get dano() {
    return this.#dano;
  }

  set dano(valor) {
    // validação: dano nunca pode ser negativo
    this.#dano = valor < 0 ? 0 : valor;
  }

  // PULO DO GATO: cos(angulo) dá o quanto andar em X e
  // sin(angulo) dá o quanto andar em Y, na direção do ângulo.
  automove() {
    this.x = this.x + cos(this.angulo) * this.velocidade;
    this.y = this.y + sin(this.angulo) * this.velocidade;
  }

  show() {
    noStroke();
    fill(this.cor);
    circle(this.x, this.y, this.raio * 2);
  }

  // [REQUISITO: método ESTÁTICO - 1 de 3]
  // Estático = pertence à CLASSE, não a um objeto.
  // Chamamos assim: Bala.saiuDaTela(minhaBala)
  static saiuDaTela(bala) {
    return bala.x < 0 || bala.x > width || bala.y < 0 || bala.y > height;
  }
}
