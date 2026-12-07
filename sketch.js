// ============================================================
// CÓDIGO PRINCIPAL - Batalha de Tanques
// Estados do jogo: "abertura", "transicao", "jogando", "gameover", "vitoria"
// ============================================================

const TOTAL_FASES = 3;

let estado = "abertura";
let fase = 1;
let jogador;
let inimigos = [];
let balasJogador = [];
let balasInimigos = [];     // separado do vetor do jogador (como no ebook)
let coletavel = null;       // null = não tem nenhum na tela agora
let proximoColetavel = 0;
let fimTransicao = 0;
let demoVermelho, demoAzul; // tanques decorativos da tela de abertura

function setup() {
  createCanvas(640, 480);
  demoVermelho = new TanqueJogador(200, 400);
  demoAzul = new TanqueInimigo(440, 400);
}

function draw() {
  background(70, 100, 60);
  desenharChao();

  if (estado === "abertura") {
    telaAbertura();
  } else if (estado === "transicao") {
    telaTransicao();
  } else if (estado === "jogando") {
    jogar();
  } else if (estado === "gameover") {
    telaGameOver();
  } else if (estado === "vitoria") {
    telaVitoria();
  }
}

// ------------------------------------------------------------
// ENTRADA DO TECLADO
// keyPressed só dispara UMA vez por aperto (bom para o tiro)
// ------------------------------------------------------------
function keyPressed() {
  if (keyCode === ENTER) {
    if (estado === "abertura" || estado === "gameover" || estado === "vitoria") {
      novoJogo();
    }
  }

  if (keyCode === 32) {                       // barra de espaço
    if (estado === "jogando") {
      let tiros = jogador.tentarAtirar();     // lista de balas (pode vir vazia)
      for (let t of tiros) {
        balasJogador.push(t);
      }
    }
    return false;                             // evita a página rolar com o espaço
  }
}

// ------------------------------------------------------------
// FLUXO DO JOGO
// ------------------------------------------------------------
function novoJogo() {
  jogador = new TanqueJogador(width / 2, height - 60);
  fase = 1;
  prepararFase();
}

function prepararFase() {
  balasJogador = [];
  balasInimigos = [];
  coletavel = null;
  jogador.x = width / 2;
  jogador.y = height - 60;
  jogador.vida = max(jogador.vida, 2);  // começa cada fase com pelo menos 2 de vida

  if (fase === 1) {                      // 1 vs 1
    inimigos = [new TanqueInimigo(width / 2, 80)];
  } else if (fase === 2) {               // 1 vs 2
    inimigos = [new TanqueInimigo(160, 80), new TanqueInimigo(480, 80)];
  } else {                               // 1 vs 3 (um deles é o chefe)
    inimigos = [
      new TanqueInimigo(100, 80),
      new TanqueChefe(width / 2, 90),
      new TanqueInimigo(540, 80)
    ];
  }

  estado = "transicao";
  fimTransicao = millis() + 2000;
}

function comecarFase() {
  estado = "jogando";
  for (let inimigo of inimigos) {
    inimigo.ultimoTiro = millis();       // ninguém atira no primeiro instante
  }
  proximoColetavel = millis() + 5000;
}

function jogar() {
  jogador.atualizar();

  for (let inimigo of inimigos) {
    let novosTiros = inimigo.atualizar(jogador);
    for (let t of novosTiros) {
      balasInimigos.push(t);
    }
  }

  moverBalas(balasJogador);
  moverBalas(balasInimigos);
  verificarColisoes();
  atualizarColetavel();
  desenharCena();
  verificarFimDeFase();
}

function moverBalas(lista) {
  // PULO DO GATO: percorrer de TRÁS PARA FRENTE ao usar splice.
  // Assim, remover um item não "pula" o item seguinte.
  for (let i = lista.length - 1; i >= 0; i--) {
    lista[i].automove();
    if (Bala.saiuDaTela(lista[i])) {
      lista.splice(i, 1);
    }
  }
}

function verificarColisoes() {
  // 1) Tiros do jogador acertando inimigos
  for (let i = balasJogador.length - 1; i >= 0; i--) {
    for (let j = inimigos.length - 1; j >= 0; j--) {
      if (Tanque.colidem(balasJogador[i], inimigos[j])) {
        inimigos[j].vida = inimigos[j].vida - balasJogador[i].dano;
        balasJogador.splice(i, 1);
        if (inimigos[j].vida <= 0) {
          inimigos.splice(j, 1);
          jogador.pontos = jogador.pontos + 100;
        }
        break;                           // essa bala já sumiu, vai para a próxima
      }
    }
  }

  // 2) Tiros dos inimigos acertando o jogador  [PENALIZAÇÃO]
  for (let i = balasInimigos.length - 1; i >= 0; i--) {
    if (Tanque.colidem(balasInimigos[i], jogador)) {
      jogador.levarDano(balasInimigos[i].dano);
      balasInimigos.splice(i, 1);
    }
  }

  // 3) Jogador batendo no tanque inimigo  [COLISÃO JOGADOR x INIMIGO]
  for (let inimigo of inimigos) {
    if (Tanque.colidem(jogador, inimigo)) {
      jogador.levarDano(1);              // [PENALIZAÇÃO]
      jogador.afastarDe(inimigo);
    }
  }
}

function atualizarColetavel() {
  // Hora de aparecer um novo em lugar aleatório?
  if (coletavel === null && millis() > proximoColetavel) {
    coletavel = new Coletavel();
  }
  // Jogador pegou?
  if (coletavel !== null && Tanque.colidem(jogador, coletavel)) {
    coletavel.aplicar(jogador);
    coletavel = null;
    proximoColetavel = millis() + 8000;
  }
}

function verificarFimDeFase() {
  if (jogador.vida <= 0) {
    estado = "gameover";
    return;
  }
  if (inimigos.length === 0) {
    if (fase < TOTAL_FASES) {
      fase = fase + 1;
      prepararFase();
    } else {
      estado = "vitoria";
    }
  }
}

// ------------------------------------------------------------
// DESENHO
// ------------------------------------------------------------
function desenharChao() {
  stroke(0, 0, 0, 25);
  strokeWeight(1);
  for (let x = 0; x < width; x += 40) {
    line(x, 0, x, height);
  }
  for (let y = 0; y < height; y += 40) {
    line(0, y, width, y);
  }
  noStroke();
}

function desenharCena() {
  if (coletavel !== null) {
    coletavel.show();
  }
  for (let b of balasJogador) {
    b.show();
  }
  for (let b of balasInimigos) {
    b.show();
  }
  for (let inimigo of inimigos) {
    inimigo.show();
    inimigo.desenharBarraVida();
  }
  jogador.show();
  jogador.desenharBarraVida();
  desenharHUD();
}

function desenharHUD() {
  push();
  noStroke();
  fill(0, 0, 0, 120);
  rect(0, 0, width, 30);

  fill(255);
  textSize(16);
  textAlign(LEFT, CENTER);
  text("Fase " + fase + "/" + TOTAL_FASES + "     Pontos: " + jogador.pontos, 10, 15);

  // Barra de vida: um quadradinho por ponto de vida
  textAlign(RIGHT, CENTER);
  text("Vida:", width - 12 - jogador.vidaMax * 22 - 6, 15);
  for (let i = 0; i < jogador.vidaMax; i++) {
    if (i < jogador.vida) {
      fill(230, 50, 50);
    } else {
      fill(90);
    }
    rect(width - 12 - (jogador.vidaMax - i) * 22, 8, 18, 14, 3);
  }
  pop();
}

function escurecerTela() {
  push();
  noStroke();
  fill(0, 0, 0, 150);
  rect(0, 0, width, height);
  pop();
}

// ------------------------------------------------------------
// TELAS
// ------------------------------------------------------------
function telaAbertura() {
  // tanques decorativos girando
  demoVermelho.angulo = demoVermelho.angulo + 0.03;
  demoAzul.angulo = demoAzul.angulo - 0.03;
  demoVermelho.show();
  demoAzul.show();

  escurecerTela();
  push();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(42);
  text("BATALHA DE TANQUES", width / 2, 110);
  textSize(16);
  text("Destrua os tanques azuis em 3 fases!", width / 2, 170);
  text("WASD ou setas: andar (parado, o tanque gira sozinho)", width / 2, 215);
  text("ESPAÇO: atirar na direção do canhão", width / 2, 240);
  text("Pegue a cruz verde: vida extra + escudo", width / 2, 265);
  text("Cuidado: 2 tiros e você perde!", width / 2, 290);
  if (floor(millis() / 500) % 2 === 0) {
    textSize(22);
    text("Aperte ENTER para começar", width / 2, 340);
  }
  pop();
}

function telaTransicao() {
  desenharCena();
  escurecerTela();
  push();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(48);
  text("FASE " + fase, width / 2, height / 2 - 20);
  textSize(24);
  text("1 vs " + inimigos.length, width / 2, height / 2 + 30);
  pop();

  if (millis() > fimTransicao) {
    comecarFase();
  }
}

function telaGameOver() {
  desenharCena();
  escurecerTela();
  push();
  textAlign(CENTER, CENTER);
  fill(230, 50, 50);
  textSize(52);
  text("GAME OVER", width / 2, height / 2 - 40);
  fill(255);
  textSize(20);
  text("Você chegou até a fase " + fase + " com " + jogador.pontos + " pontos", width / 2, height / 2 + 15);
  text("Aperte ENTER para tentar de novo", width / 2, height / 2 + 50);
  pop();
}

function telaVitoria() {
  desenharCena();
  escurecerTela();
  push();
  textAlign(CENTER, CENTER);
  fill(255, 214, 10);
  textSize(48);
  text("VOCÊ VENCEU!", width / 2, height / 2 - 40);
  fill(255);
  textSize(20);
  text("Pontos: " + jogador.pontos, width / 2, height / 2 + 15);
  text("Aperte ENTER para jogar de novo", width / 2, height / 2 + 50);
  pop();
}
