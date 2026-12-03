const cardItems = [
  { name: 'paladino', img: 'img/paladino.png', alt: 'Paladino' },
  { name: 'arqueira', img: 'img/arqueira.png', alt: 'Arqueira Elfa' },
  { name: 'mago', img: 'img/mago.png', alt: 'Mago Arcano' },
  { name: 'dragao', img: 'img/dragao.png', alt: 'Dragão Vermelho' },
  { name: 'goblin', img: 'img/goblin.png', alt: 'Guerreiro Goblin' },
  { name: 'lobo', img: 'img/lobo.png', alt: 'Lobo Gigante' },
  { name: 'templo', img: 'img/templo.png', alt: 'Templo Antigo' },
  { name: 'esqueleto', img: 'img/esqueleto.png', alt: 'Esqueleto Guerreiro' }
];

const gameBoard = document.getElementById('game-board');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const pairsEl = document.getElementById('pairs');
const restartBtn = document.getElementById('restart-btn');
const winModal = document.getElementById('win-modal');
const finalMovesEl = document.getElementById('final-moves');
const finalTimeEl = document.getElementById('final-time');
const playAgainBtn = document.getElementById('play-again-btn');

let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let moves = 0;
let matchedPairs = 0;
let seconds = 0;
let timerInterval = null;
let gameStarted = false;

function formatTime(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function startTimer() {
  if (gameStarted) return;
  gameStarted = true;
  timerInterval = setInterval(() => {
    seconds++;
    timerEl.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function createBoard() {
  gameBoard.innerHTML = '';
  const deck = [...cardItems, ...cardItems];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  deck.forEach(item => {
    const card = document.createElement('div');
    card.classList.add('memory-card');
    card.dataset.framework = item.name;

    card.innerHTML = `
      <img class="front-face" src="${item.img}" alt="${item.alt}" />
      <img class="back-face" src="img/card-back.png" alt="Verso da carta" />
    `;

    card.addEventListener('click', flipCard);
    gameBoard.appendChild(card);
  });
}

function flipCard() {
  if (lockBoard) return;
  if (this === firstCard) return;

  startTimer();
  this.classList.add('flip');

  if (!hasFlippedCard) {
    hasFlippedCard = true;
    firstCard = this;
    return;
  }

  secondCard = this;
  moves++;
  movesEl.textContent = moves;
  checkForMatch();
}

function checkForMatch() {
  const isMatch = firstCard.dataset.framework === secondCard.dataset.framework;
  isMatch ? disableCards() : unflipCards();
}

function disableCards() {
  firstCard.removeEventListener('click', flipCard);
  secondCard.removeEventListener('click', flipCard);
  firstCard.classList.add('matched');
  secondCard.classList.add('matched');

  matchedPairs++;
  pairsEl.textContent = `${matchedPairs} / 8`;

  resetBoard();

  if (matchedPairs === cardItems.length) {
    stopTimer();
    setTimeout(() => {
      finalMovesEl.textContent = moves;
      finalTimeEl.textContent = formatTime(seconds);
      winModal.classList.remove('hidden');
    }, 500);
  }
}

function unflipCards() {
  lockBoard = true;
  setTimeout(() => {
    firstCard.classList.remove('flip');
    secondCard.classList.remove('flip');
    resetBoard();
  }, 1000);
}

function resetBoard() {
  [hasFlippedCard, lockBoard] = [false, false];
  [firstCard, secondCard] = [null, null];
}

function initGame() {
  stopTimer();
  hasFlippedCard = false;
  lockBoard = false;
  firstCard = null;
  secondCard = null;
  moves = 0;
  matchedPairs = 0;
  seconds = 0;
  gameStarted = false;

  movesEl.textContent = '0';
  timerEl.textContent = '00:00';
  pairsEl.textContent = '0 / 8';
  winModal.classList.add('hidden');

  createBoard();
}

restartBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', initGame);

initGame();
