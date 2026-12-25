const menu = document.getElementById("M-Page");
const game = document.getElementById("CYBERPUNK-GAME");
const PATHH = document.getElementById("Path");
const bird = document.getElementById("flappy");
const pipe = document.getElementById("pipe");
const show = document.getElementById("show");
const SCOREEE = document.getElementById("score");
const C0OINE = document.getElementById("coin");
const Store = document.getElementById("BUY");
const Gohome = document.getElementById("HOME");
const Bag = document.getElementById("BAG");
const Baggy = document.getElementById("baggy");
const Owned = document.getElementById("Owned");
const Homies = document.getElementById("HOMIES");
const Coins = document.getElementById("FLAPPYCOIN");
const start = document.getElementById("Play");
const finalScreen = document.getElementById("FINAL");
const restartBtn = document.getElementById("RESTART");
const goHomeBtn = document.getElementById("HOM");
const finalScore = document.querySelector("#FINAL #score");
const GameHis = document.getElementById("GAMEHIS");
const GPlayed = document.getElementById("GPLAYED");
const MCoin = document.getElementById("MCOIN");
const HScore = document.getElementById("Hscore");
const HisBack = document.getElementById("HISBACK");
const HistoryBtn = document.getElementById("G-History");

const GAP_HEIGHT = 150;
const BIRD_PAD_X = 10;
const BIRD_PAD_Y = 10;
const JUMP_POWER = 50;
const JUMP_LOCK_MS = 100;
const FALL_STEP = 3;
const FALL_INTERVAL_MS = 20;
const PIPE_INTERVAL_MS = 20;
const GROUND_Y = 540;

let jumping = false;
let score = 0;
let alive = false;
let passed = false;
let fallTimer = null;
let pipeTimer = null;
let coinCollected = false;
let coinsThisRun = 0;
let jumpLock = null;

let saved = {};
try {
  saved = JSON.parse(localStorage.getItem("cyberflap")) || {};
} catch (e) {
  saved = {};
}

const changes = {
  coins: saved.coins ?? 0,
  gamesPlayed: saved.gamesPlayed ?? 0,
  mostCoins: saved.mostCoins ?? 0,
  highScore: saved.highScore ?? 0
};

function save() {
  localStorage.setItem("cyberflap", JSON.stringify({
    coins: changes.coins,
    gamesPlayed: changes.gamesPlayed,
    mostCoins: changes.mostCoins,
    highScore: changes.highScore
  }));
}

function updateMoney() {
  const money = document.getElementById("MONEY");
  const coincheck = document.getElementById("Check");
  if (money) money.textContent = "FLAPPYCOIN: " + changes.coins;
  if (Coins) Coins.textContent = "FLAPPYCOIN: " + changes.coins;
  if (coincheck) coincheck.textContent = "";
  save();
}

function showPanel(el) {
  if (el) el.style.display = "flex";
}

function hidePanel(el) {
  if (el) el.style.display = "none";
}

function showHistory() {
  GPlayed.textContent = "GAMES PLAYED: " + changes.gamesPlayed;
  MCoin.textContent = "MOST COIN EARNED: " + changes.mostCoins;
  HScore.textContent = "HIGHEST SCORE: " + changes.highScore;
}

Store.addEventListener("click", () => {
  alert("🚧 STORE UNDER CONSTRUCTION 🚧");
});

Gohome.addEventListener("click", () => hidePanel(Baggy));

Bag.addEventListener("click", () => {
  showPanel(Baggy);
  if (Owned) Owned.innerHTML = "<p>Inventory empty</p>";
});

Homies.addEventListener("click", () => hidePanel(Baggy));

HistoryBtn.addEventListener("click", () => {
  showHistory();
  showPanel(GameHis);
});

HisBack.addEventListener("click", () => hidePanel(GameHis));


function randomGap() {
  const top = -(Math.random() * 350 + 150);
  const gapTop = top + 600;

  PATHH.style.top = top + "px";
  pipe.style.setProperty("--gap-top", gapTop + "px");
  game.style.setProperty("--gap-top", gapTop + "px");

  if (C0OINE) C0OINE.style.display = "block";
  coinCollected = false;

}

function birdTouchesPipe() {
  const birdBox = bird.getBoundingClientRect();
  const pipeBox = pipe.getBoundingClientRect();

  const xOverlap =
    birdBox.right - BIRD_PAD_X > pipeBox.left &&
    birdBox.left + BIRD_PAD_X < pipeBox.right;
  if (!xOverlap) return false;

  const gapTop = pipeBox.top + parseFloat(pipe.style.getPropertyValue("--gap-top"));
  const gapBottom = gapTop + GAP_HEIGHT;

  return birdBox.top + BIRD_PAD_Y < gapTop || birdBox.bottom - BIRD_PAD_Y > gapBottom;
}

function spawncoin() {
  if (!C0OINE || coinCollected) return;

  C0OINE.style.animation = "none";
  C0OINE.style.transform = "none";
  C0OINE.style.margin = "0";
  C0OINE.style.position = "absolute";

  const pipeBox = pipe.getBoundingClientRect();
  const gapTop = pipeBox.top + parseFloat(pipe.style.getPropertyValue("--gap-top"));


  const parent = C0OINE.offsetParent || document.body;
  const parentBox = parent.getBoundingClientRect();
  const padLeft = parent.clientLeft;
  const padTop = parent.clientTop;

  const viewX = pipeBox.left + pipeBox.width / 2;
  const viewY = gapTop + GAP_HEIGHT / 2;


  const localX = viewX - parentBox.left - padLeft - C0OINE.offsetWidth / 2;
  const localY = viewY - parentBox.top - padTop - C0OINE.offsetHeight / 2;

  C0OINE.style.left = localX + "px";
  C0OINE.style.top = localY + "px";
}

function birdTouchesCoin() {
  if (!C0OINE || coinCollected) return false;
  const b = bird.getBoundingClientRect();
  const c = C0OINE.getBoundingClientRect();
  return b.right > c.left && b.left < c.right && b.bottom > c.top && b.top < c.bottom;
}

function addCoin() {
  changes.coins += 1;
  coinsThisRun += 1;
  updateMoney();
}

function startGame() {
  clearInterval(fallTimer);
  clearInterval(pipeTimer);
  clearTimeout(jumpLock);

  hidePanel(menu);
  hidePanel(finalScreen);

  show.style.display = "block";
  pipe.style.display = "block";
  PATHH.style.display = "block";
  bird.style.display = "block";
  bird.style.top = "200px";

  score = 0;
  passed = false;
  coinsThisRun = 0;
  jumping = false;
  alive = true;
  SCOREEE.textContent = "Score: 0";

  randomGap();
  spawncoin();
                
  fallTimer = setInterval(() => {
    if (!alive || jumping) return;
    const top = parseInt(getComputedStyle(bird).top, 10);
    bird.style.top = (top + FALL_STEP) + "px";
    if (top > GROUND_Y) gameOver();
  }, FALL_INTERVAL_MS);

  pipeTimer = setInterval(() => {
    if (!alive) return;

    if (birdTouchesPipe()) return gameOver();

    spawncoin();

    if (birdTouchesCoin()) {
      coinCollected = true;
      C0OINE.style.display = "none";
      addCoin();
    }

    const behind = pipe.getBoundingClientRect().right < bird.getBoundingClientRect().left;
    if (behind && !passed) {
      score++;
      SCOREEE.textContent = "Score: " + score;
    }
    passed = behind;
  }, PIPE_INTERVAL_MS);
}

function jump() {
  if (!alive || jumping) return;
  jumping = true;
  const top = parseInt(getComputedStyle(bird).top, 10);
  bird.style.top = (top - JUMP_POWER) + "px";
  jumpLock = setTimeout(() => { jumping = false; }, JUMP_LOCK_MS);
}

function gameOver() {
  alive = false;
  clearInterval(fallTimer);
  clearInterval(pipeTimer);
  clearTimeout(jumpLock);

  changes.gamesPlayed += 1;
  if (score > changes.highScore) changes.highScore = score;
  if (coinsThisRun > changes.mostCoins) changes.mostCoins = coinsThisRun;
  save();

  hidePanel(show);
  hidePanel(pipe);
  hidePanel(PATHH);
  hidePanel(bird);
  hidePanel(C0OINE);

  finalScore.textContent = "Score: " + score;
  finalScreen.style.display = "flex";
}


document.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    jump();
  }
});

game.addEventListener("click", jump);

restartBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  startGame();
});

goHomeBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  hidePanel(finalScreen);
  menu.style.display = "flex";
});

start.addEventListener("click", (e) => {
  e.stopPropagation();
  startGame();
});

PATHH.addEventListener("animationiteration", randomGap);

updateMoney();