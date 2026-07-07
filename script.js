const WORDS = [
  'apple','brave','crane','dance','eagle','flame','grape','house','image','joker',
  'knife','lemon','mango','noble','ocean','pearl','quiet','robot','snake','tiger',
  'unity','vivid','whale','xenon','yield','zebra','beach','chair','dream','earth',
  'fable','globe','heart','ivory','jelly','koala','lucky','music','night','olive',
  'piano','queen','river','sugar','trust','urban','value','world','young','zesty'
];

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;

let answer = '';
let currentRow = 0;
let currentGuess = '';
let gameOver = false;

const board = document.getElementById('board');
const keyboard = document.getElementById('keyboard');
const message = document.getElementById('message');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalWord = document.getElementById('modal-word');
const restartBtn = document.getElementById('restart-btn');

const KEY_ROWS = [
  ['q','w','e','r','t','y','u','i','o','p'],
  ['a','s','d','f','g','h','j','k','l'],
  ['enter','z','x','c','v','b','n','m','back']
];

function initBoard() {
  board.innerHTML = '';
  for (let r = 0; r < MAX_GUESSES; r++) {
    const row = document.createElement('div');
    row.className = 'row';
    row.id = `row-${r}`;
    for (let c = 0; c < WORD_LENGTH; c++) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.id = `tile-${r}-${c}`;
      row.appendChild(tile);
    }
    board.appendChild(row);
  }
}

function initKeyboard() {
  keyboard.innerHTML = '';
  KEY_ROWS.forEach(rowKeys => {
    const row = document.createElement('div');
    row.className = 'keyboard-row';
    rowKeys.forEach(k => {
      const btn = document.createElement('button');
      btn.className = 'key';
      btn.id = `key-${k}`;
      if (k === 'enter' || k === 'back') btn.classList.add('wide');
      btn.textContent = k === 'back' ? '⌫' : (k === 'enter' ? 'ENTER' : k);
      btn.addEventListener('click', () => handleKey(k));
      row.appendChild(btn);
    });
    keyboard.appendChild(row);
  });
}

function showMessage(text, duration = 1500) {
  message.textContent = text;
  if (duration) {
    setTimeout(() => { message.textContent = ''; }, duration);
  }
}

function handleKey(key) {
  if (gameOver) return;
  if (key === 'enter') {
    submitGuess();
  } else if (key === 'back') {
    currentGuess = currentGuess.slice(0, -1);
    updateRow();
  } else if (/^[a-z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
    currentGuess += key;
    updateRow();
    popLastTile();
  }
}

function updateRow() {
  for (let c = 0; c < WORD_LENGTH; c++) {
    const tile = document.getElementById(`tile-${currentRow}-${c}`);
    const letter = currentGuess[c] || '';
    tile.textContent = letter;
    tile.classList.toggle('filled', !!letter);
  }
}

function popLastTile() {
  const c = currentGuess.length - 1;
  const tile = document.getElementById(`tile-${currentRow}-${c}`);
  tile.classList.remove('pop');
  void tile.offsetWidth;
  tile.classList.add('pop');
}

function shakeRow() {
  const row = document.getElementById(`row-${currentRow}`);
  row.querySelectorAll('.tile').forEach(t => {
    t.classList.remove('shake');
    void t.offsetWidth;
    t.classList.add('shake');
  });
}

function submitGuess() {
  if (currentGuess.length < WORD_LENGTH) {
    showMessage('글자가 부족해요');
    shakeRow();
    return;
  }
  if (!WORDS.includes(currentGuess)) {
    showMessage('목록에 없는 단어예요');
    shakeRow();
    return;
  }

  const result = evaluateGuess(currentGuess, answer);
  applyResult(result);

  if (currentGuess === answer) {
    gameOver = true;
    setTimeout(() => endGame(true), 700);
    return;
  }

  currentRow++;
  currentGuess = '';

  if (currentRow === MAX_GUESSES) {
    gameOver = true;
    setTimeout(() => endGame(false), 700);
  }
}

function evaluateGuess(guess, answer) {
  const result = new Array(WORD_LENGTH).fill('absent');
  const answerLetters = answer.split('');
  const used = new Array(WORD_LENGTH).fill(false);

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === answerLetters[i]) {
      result[i] = 'correct';
      used[i] = true;
    }
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === 'correct') continue;
    const idx = answerLetters.findIndex((l, j) => l === guess[i] && !used[j]);
    if (idx !== -1) {
      result[i] = 'present';
      used[idx] = true;
    }
  }

  return result;
}

function applyResult(result) {
  const priority = { absent: 0, present: 1, correct: 2 };
  for (let c = 0; c < WORD_LENGTH; c++) {
    const tile = document.getElementById(`tile-${currentRow}-${c}`);
    const letter = currentGuess[c];
    setTimeout(() => {
      tile.classList.add('flip');
      setTimeout(() => tile.classList.add(result[c]), 250);
    }, c * 200);

    const keyBtn = document.getElementById(`key-${letter}`);
    if (keyBtn) {
      const currentStatus = keyBtn.dataset.status || 'absent';
      if (priority[result[c]] >= priority[currentStatus]) {
        keyBtn.dataset.status = result[c];
        keyBtn.classList.remove('correct', 'present', 'absent');
        keyBtn.classList.add(result[c]);
      }
    }
  }
}

function endGame(won) {
  modalTitle.textContent = won ? '정답입니다! 🎉' : '아쉬워요!';
  modalWord.textContent = `정답: ${answer.toUpperCase()}`;
  modal.classList.remove('hidden');
}

function newGame() {
  answer = WORDS[Math.floor(Math.random() * WORDS.length)];
  currentRow = 0;
  currentGuess = '';
  gameOver = false;
  message.textContent = '';
  modal.classList.add('hidden');
  initBoard();
  initKeyboard();
}

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'enter') handleKey('enter');
  else if (key === 'backspace') handleKey('back');
  else if (/^[a-z]$/.test(key)) handleKey(key);
});

restartBtn.addEventListener('click', newGame);

newGame();
