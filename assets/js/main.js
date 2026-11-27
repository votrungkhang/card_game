const ROUNDS = [
  { round: 1, images: [1, 2], cols: 2 },
  { round: 2, images: [1, 2, 3], cols: 3 },
  { round: 3, images: [4, 5, 6], cols: 3 },
  { round: 4, images: [1, 2, 3, 4], cols: 4 },
  { round: 5, images: [1, 2, 3, 4, 5], cols: 5 },
];

const FUN_FACTS = [
  "Thành viên của GDSC - DUT không chỉ giới hạn ở sinh viên CNTT mà còn mở rộng cho mọi sinh viên đam mê công nghệ và sáng tạo!",
  "GDSC là viết tắt của Google Developer Student Clubs – cộng đồng sinh viên lập trình được Google hỗ trợ trên toàn cầu.",
  "Slogan đặc trưng của GDSC - DUT là “By community, for community” – xây dựng sản phẩm công nghệ để giải quyết các vấn đề cộng đồng.",
  "UniHack là cuộc thi Hackathon thường niên lớn nhất vào mùa hè do GDSC - DUT tổ chức dành cho sinh viên yêu thích công nghệ.",
  "Bên cạnh các phòng ban Tech (Front-end, Back-end, Mobile...), GDSC - DUT còn có các phòng ban Non-tech như Event, Media, Human Resources và Partner Relationship.",
  "Google được đặt tên theo thuật ngữ toán học “Googol” – con số 1 theo sau bởi 100 chữ số 0.",
  "Thông điệp trên trang chủ Google ban đầu vô cùng tối giản vì hai nhà sáng lập Larry Page và Sergey Brin chưa rành HTML.",
  "Logo Google sử dụng 4 màu chủ đạo (Xanh dương, Đỏ, Vàng, Xanh lá), trong đó màu Xanh lá ở chữ “l” thể hiện tinh thần phá cách.",
  "Đà Nẵng có tới 2 hệ GDG chạy song song: Nhiều người hay nhầm lẫn, nhưng ở Đà Nẵng có hai cộng đồng độc lập cùng thuộc hệ sinh thái Google: GDG MienTrung (chuyên về lập trình đa nền tảng, tổng hợp) và GDG Cloud Da Nang (chuyên sâu về hạ tầng đám mây, dữ liệu và AI).",
  `Một "thành phố Đà Nẵng thu nhỏ" chạy bằng AI: Giao diện website đăng ký của DevFest Da Nang 2026 được thiết kế như một mô hình thành phố Đà Nẵng thu nhỏ, và toàn bộ mã nguồn được đội ngũ tổ chức "vibe-code" bằng công cụ Gemini Argon.`,
  `Song hành hai "hệ" GDG: Vốn tách nhánh từ GDG MienTrung (thành lập 2015) vào năm 2022 để chuyên sâu về Cloud & AI, GDG Cloud Da Nang đã biến Đà Nẵng thành một trong số ít thành phố có hai cộng đồng Google hoạt động song song.`
];

const MASCOTS = [
  "./assets/img/maco/Mascot_01.png",
  "./assets/img/maco/Mascot_02.png",
  "./assets/img/maco/Mascot_03.png",
  "./assets/img/maco/Mascot_04.png",
  "./assets/img/maco/Mascot_05.png",
  "./assets/img/maco/Mascot_06.png",
  "./assets/img/maco/Mascot_07.png",
  "./assets/img/maco/Mascot_08.png",
  "./assets/img/maco/Mascot_09.png",
];

const deck = document.getElementById("cardDeck");
const roundDisplay = document.querySelector(".round-current");
const movesDisplay = document.querySelector(".moves");
const timerDisplay = document.querySelector(".timer-display");
const restartBtn = document.getElementById("restartBtn");

const funFactModal = document.getElementById("funFactModal");
const funFactMascot = document.getElementById("funFactMascot");
const funFactRoundBadge = document.getElementById("funFactRoundBadge");
const funFactText = document.getElementById("funFactText");
const nextRoundBtn = document.getElementById("nextRoundBtn");

const resultModal = document.getElementById("resultModal");
const modalResultText = document.getElementById("modalResultText");
const playAgainBtn = document.getElementById("playAgainBtn");

const state = {
  currentRoundIndex: 0,
  totalMoves: 0,
  roundMatches: 0,
  cardsSelect: [],
  isLocked: false,
  hasStarted: false,
  isTimerRunning: false,
  accumulatedMs: 0,
  lastStartTime: 0,
  timerInterval: null,
  mismatchTimeout: null,
  modalTimeout: null,
  usedFactIndices: [],
  usedMascotIndices: [],
};

function formatTime(ms) {
  const totalTenths = Math.floor(ms / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);

  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return `${mm}:${ss}.${tenths}`;
}

function getElapsedMs() {
  if (!state.isTimerRunning) {
    return state.accumulatedMs;
  }
  return state.accumulatedMs + (Date.now() - state.lastStartTime);
}

function updateTimerUI() {
  timerDisplay.textContent = formatTime(getElapsedMs());
}

function startTimer() {
  if (state.isTimerRunning) return;
  state.isTimerRunning = true;
  state.lastStartTime = Date.now();
  clearInterval(state.timerInterval);
  state.timerInterval = setInterval(updateTimerUI, 100);
}

function pauseTimer() {
  if (!state.isTimerRunning) return;
  state.accumulatedMs += Date.now() - state.lastStartTime;
  state.isTimerRunning = false;
  clearInterval(state.timerInterval);
  state.timerInterval = null;
  updateTimerUI();
}

function resetTimer() {
  clearInterval(state.timerInterval);
  state.timerInterval = null;
  state.isTimerRunning = false;
  state.hasStarted = false;
  state.accumulatedMs = 0;
  state.lastStartTime = 0;
  updateTimerUI();
}

// Fisher-Yates shuffle
function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getRandomUniqueItem(list, usedIndices) {
  if (usedIndices.length >= list.length) {
    usedIndices.length = 0;
  }
  let index;
  do {
    index = Math.floor(Math.random() * list.length);
  } while (usedIndices.includes(index));

  usedIndices.push(index);
  return list[index];
}

function getRandomFunFact() {
  return getRandomUniqueItem(FUN_FACTS, state.usedFactIndices);
}

function getRandomMascot() {
  return getRandomUniqueItem(MASCOTS, state.usedMascotIndices);
}

function initRound(roundIndex) {
  const config = ROUNDS[roundIndex];
  const cardValues = shuffle([...config.images, ...config.images]);

  state.currentRoundIndex = roundIndex;
  state.roundMatches = 0;
  state.cardsSelect = [];
  state.isLocked = false;

  roundDisplay.textContent = config.round;
  deck.setAttribute("data-round", config.round);
  deck.innerHTML = "";

  const fragment = document.createDocumentFragment();
  cardValues.forEach((value) => {
    const cardEl = document.createElement("div");
    cardEl.className = "card";
    cardEl.dataset.cardValue = value;

    const imgEl = document.createElement("img");
    imgEl.className = "hidden";
    imgEl.src = `./assets/img/${value}.png`;
    imgEl.alt = `Card ${value}`;

    cardEl.appendChild(imgEl);
    fragment.appendChild(cardEl);
  });

  deck.appendChild(fragment);
}

function resetGame() {
  clearTimeout(state.mismatchTimeout);
  clearTimeout(state.modalTimeout);
  state.mismatchTimeout = null;
  state.modalTimeout = null;

  resetTimer();
  state.totalMoves = 0;
  state.usedFactIndices = [];
  state.usedMascotIndices = [];
  movesDisplay.textContent = "0";

  funFactModal.classList.remove("is-open");
  funFactModal.setAttribute("aria-hidden", "true");
  resultModal.classList.remove("is-open");
  resultModal.setAttribute("aria-hidden", "true");

  initRound(0);
}

function flipCard(card) {
  card.classList.add("open", "show");
  const img = card.querySelector("img");
  if (img) img.classList.remove("hidden");
}

function hideCard(card) {
  card.classList.remove("open", "show");
  const img = card.querySelector("img");
  if (img) img.classList.add("hidden");
}

function showRoundFunFactModal() {
  const completedRound = ROUNDS[state.currentRoundIndex].round;
  funFactMascot.src = getRandomMascot();
  funFactRoundBadge.textContent = `Hoàn thành Round ${completedRound}/${ROUNDS.length}!`;
  funFactText.textContent = getRandomFunFact();

  // Re-trigger gift burst animation by cloning or toggling class
  funFactModal.classList.remove("is-open");
  void funFactModal.offsetWidth;
  funFactModal.classList.add("is-open");
  funFactModal.setAttribute("aria-hidden", "false");
}

function showFinalResultModal() {
  const totalTimeFormatted = formatTime(getElapsedMs());
  modalResultText.innerHTML = `
    <h2>Chúc mừng bạn!</h2>
    <p class="result-desc">Bạn đã chinh phục toàn bộ 5 Round của GDSC - DUT Matching Game.</p>
    <div class="result-stats">
      <div class="result-stat-box">
        <span class="result-stat-label">Tổng thời gian</span>
        <span class="result-stat-value" style="color: #ea4335;">${totalTimeFormatted}</span>
      </div>
      <div class="result-stat-box">
        <span class="result-stat-label">Tổng lượt lật</span>
        <span class="result-stat-value" style="color: #4285f4;">${state.totalMoves}</span>
      </div>
    </div>
  `;
  resultModal.classList.add("is-open");
  resultModal.setAttribute("aria-hidden", "false");
}

function handleMatch() {
  const [firstCard, secondCard] = state.cardsSelect;
  firstCard.classList.remove("open", "show");
  firstCard.classList.add("match");
  secondCard.classList.remove("open", "show");
  secondCard.classList.add("match");

  state.cardsSelect = [];
  state.roundMatches++;
  state.isLocked = false;

  const targetPairs = ROUNDS[state.currentRoundIndex].images.length;
  if (state.roundMatches === targetPairs) {
    pauseTimer();

    if (state.currentRoundIndex < ROUNDS.length - 1) {
      state.modalTimeout = setTimeout(() => {
        showRoundFunFactModal();
      }, 280);
    } else {
      state.modalTimeout = setTimeout(() => {
        showFinalResultModal();
      }, 280);
    }
  }
}

function handleMismatch() {
  state.mismatchTimeout = setTimeout(() => {
    state.cardsSelect.forEach((card) => hideCard(card));
    state.cardsSelect = [];
    state.isLocked = false;
  }, 550);
}

deck.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card || state.isLocked) return;
  if (card.classList.contains("open") || card.classList.contains("match")) return;
  if (state.cardsSelect.length >= 2) return;

  if (!state.hasStarted) {
    state.hasStarted = true;
    startTimer();
  }

  flipCard(card);
  state.cardsSelect.push(card);

  if (state.cardsSelect.length === 2) {
    state.isLocked = true;
    state.totalMoves++;
    movesDisplay.textContent = state.totalMoves;

    const [firstCard, secondCard] = state.cardsSelect;
    if (firstCard.dataset.cardValue === secondCard.dataset.cardValue) {
      handleMatch();
    } else {
      handleMismatch();
    }
  }
});

nextRoundBtn.addEventListener("click", () => {
  funFactModal.classList.remove("is-open");
  funFactModal.setAttribute("aria-hidden", "true");
  initRound(state.currentRoundIndex + 1);
  startTimer();
});

restartBtn.addEventListener("click", resetGame);
playAgainBtn.addEventListener("click", resetGame);

resetGame();
