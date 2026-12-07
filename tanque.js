// ============================================================
// CLASSE PAI: Tanque
// Tudo que é comum a todos os tanques fica aqui.
// As classes filhas (TanqueJogador, TanqueInimigo...) herdam isso.
// ============================================================
class Tanque {
  // [REQUISITO: atributo PRIVATE - classe 1 de 3]
  #vida;

  constructor(x, y, cor, vida, velocidade, vidaMax = vida) {
    this.x = x;
    this.y = y;
    this.cor = cor;
    this.velocidade = velocidade;
    this.angulo = 0;            // para onde o tanque está apontando
    this.raio = 18;             // tamanho (usado para desenhar e para colisão)
    this.vidaMax = vidaMax;
    this.#vida = vida;
    this.corBala = "yellow";
    this.velocidadeBala = 7;
  }

  // [REQUISITO: par GET/SET - 1 de 3]
  get vida() {
    return this.#vida;
  }

  set vida(valor) {
    // constrain mantém o valor entre 0 e vidaMax
    this.#vida = constrain(valor, 0, this.vidaMax);
  }

  // [REQUISITO: método ESTÁTICO - 2 de 3]
  // Testa colisão entre DOIS objetos que tenham x, y e raio
  // (tanque x bala, tanque x tanque, tanque x coletável...).
  // Colisão de círculos: se a distância entre os centros for menor
  // que a soma dos raios, eles estão se tocando.
  static colidem(a, b) {
    return dist(a.x, a.y, b.x, b.y) < a.raio + b.raio;
  }

  // Cria a(s) bala(s) saindo da ponta do canhão.
  // "desvio" serve para errar a mira de leve (ou abrir o leque do chefe).
  // Devolve uma LISTA de balas para o sketch guardar nos vetores.
  atirar(desvio = 0) {
    let a = this.angulo + desvio;
    let distanciaCanhao = this.raio * 1.8;
    let bx = this.x + cos(a) * distanciaCanhao;
    let by = this.y + sin(a) * distanciaCanhao;
    return [new Bala(bx, by, a, this.corBala, this.velocidadeBala)];
  }

  show() {
    push();
    translate(this.x, this.y);   // move a "origem" para o centro do tanque
    rotate(this.angulo);         // gira tudo que for desenhado depois
    scale(this.raio / 18);       // tanque maior (chefe) = desenho maior
    rectMode(CENTER);
    noStroke();

    fill(40);                    // esteiras
    rect(0, -12, 36, 7, 2);
    rect(0, 12, 36, 7, 2);

    fill(this.cor);              // corpo
    rect(0, 0, 32, 20, 3);

    fill(0, 0, 0, 70);           // torre (círculo mais escuro)
    circle(0, 0, 16);

    fill(this.cor);              // canhão apontando para a direita (angulo 0)
    rect(15, 0, 32, 6);
    pop();
  }

  // Barra de vida pequena em cima do tanque
  desenharBarraVida() {
    let largura = 36;
    let x = this.x - largura / 2;
    let y = this.y - this.raio - 14;
    noStroke();
    fill(60);
    rect(x, y, largura, 5);
    fill(220, 40, 40);
    rect(x, y, largura * this.vida / this.vidaMax, 5);
  }

  // Impede o tanque de sair da tela.
  // Devolve true se ele bateu na parede (os inimigos usam isso).
  manterNaTela() {
    let xAntes = this.x;
    let yAntes = this.y;
    this.x = constrain(this.x, this.raio, width - this.raio);
    this.y = constrain(this.y, this.raio + 30, height - this.raio); // 30 = faixa do HUD
    return xAntes !== this.x || yAntes !== this.y;
  }

  // Empurra este tanque para longe de outro (usado na batida)
  afastarDe(outro, distancia = 40) {
    let a = atan2(this.y - outro.y, this.x - outro.x);
    this.x = this.x + cos(a) * distancia;
    this.y = this.y + sin(a) * distancia;
    this.manterNaTela();
  }
}
