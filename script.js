
const cover = document.getElementById("cover");
const quizArea = document.getElementById("quizArea");
const fileInput = document.getElementById("fileInput");

const startBtn = document.getElementById("startBtn");
const continueBtn = document.getElementById("continueBtn");
const restartBtn = document.getElementById("restartBtn");

const questionEl = document.getElementById("question");
const answerEl = document.getElementById("answer");
const feedbackEl = document.getElementById("feedback");
const scoreEl = document.getElementById("score");

const actionBtn = document.getElementById("actionBtn");
const saveBtn = document.getElementById("saveBtn");
const endArea = document.getElementById("endArea");

const reviewBtn = document.getElementById("reviewBtn");

let words = [];
let remaining = [];
let current = null;
let correct = 0;
let answered = false;
let wrongSet = new Map();

/* ---------- 表紙 ---------- */

startBtn.onclick = () => {
  fileInput.value = "";
  fileInput.click();
};

continueBtn.onclick = () => {
  const saved = localStorage.getItem("quizState");

  if (!saved) {
    alert("続きデータがありません");
    return;
  }

  const data = JSON.parse(saved);

  words = data.words;
  remaining = data.remaining;
  correct = data.correct;
  wrongSet = new Map(data.wrongSet);

  startQuiz();
};

restartBtn.onclick = () => location.reload();

/* ---------- CSV読み込み ---------- */

fileInput.addEventListener("change", e => {
  const file = e.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    words = reader.result
      .split("\n")
      .map(l => l.trim())
      .filter(l => l)
      .map(l => l.split(","));

    remaining = [...words];
    correct = 0;
    wrongSet.clear();

    startQuiz();
  };

  reader.readAsText(file, "UTF-8");
});

/* ---------- クイズ ---------- */

function startQuiz() {
  cover.style.display = "none";
  quizArea.style.display = "block";
  endArea.style.display = "none";

  nextQuestion();
}

function nextQuestion() {
  if (remaining.length === 0) {
    finishQuiz();
    return;
  }

  current = remaining[Math.floor(Math.random() * remaining.length)];

  answered = false;

  actionBtn.textContent = "答える";

  questionEl.textContent = "意味: " + current[1];

  answerEl.value = "";
  feedbackEl.textContent = "";

  scoreEl.textContent = `正解: ${correct}`;

  answerEl.focus();

  saveState();
}

/* ---------- 答え判定 ---------- */

function checkAnswer() {
  if (answered) return;

  const normalize = str =>
    str
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();

  const user = normalize(answerEl.value);

  const rawAnswer = normalize(current[0]);

  // 全パターン生成
  function generatePatterns(str) {
    let results = [str];

    const matches = [...str.matchAll(/\(.*?\)/g)];

    matches.forEach(match => {
      const full = match[0];
      const inside = full.slice(1, -1);

      const newResults = [];

      results.forEach(r => {
        // カッコごと削除
        newResults.push(r.replace(full, ""));

        // 中身だけ残す
        newResults.push(r.replace(full, inside));
      });

      results = newResults;
    });

    return [
      ...new Set(
        results.map(r =>
          normalize(
            r.replace(/\(~\)/g, "~")
          )
        )
      )
    ];
  }

  const patterns = generatePatterns(rawAnswer);

  if (patterns.includes(user)) {
    correct++;

    remaining = remaining.filter(w => w !== current);

    feedbackEl.textContent = "正解！🎉";
  } else {
    feedbackEl.textContent =
      `不正解 ❌（正解: ${current[0]}）`;

    wrongSet.set(current[0], current[1]);
  }

  answered = true;

  // 同じボタンを次へに変更
  actionBtn.textContent = "次へ";

  saveState();
}

/* ---------- 統合ボタン ---------- */

actionBtn.onclick = () => {
  if (answered) {
    nextQuestion();
  } else {
    checkAnswer();
  }
};

answerEl.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    answered ? nextQuestion() : checkAnswer();
  }
});

/* ---------- 終了 ---------- */

function finishQuiz() {
  questionEl.textContent = "終了！";

  feedbackEl.textContent = "お疲れさまでした";

  endArea.style.display = "flex";

  localStorage.removeItem("quizState");
}

/* ---------- 間違えた問題だけ復習 ---------- */

reviewBtn.onclick = () => {
  remaining = Array.from(wrongSet.entries()).map(([en, jp]) => [en, jp]);

  correct = 0;

  wrongSet.clear();

  endArea.style.display = "none";

  nextQuestion();
};

/* ---------- 保存 ---------- */

saveBtn.onclick = () => {
  if (wrongSet.size === 0) {
    alert("保存する単語がありません");
    return;
  }

  let csv = "";

  wrongSet.forEach((jp, en) => {
    csv += `${en},${jp}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });

  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");

  a.href = url;
  a.download = "wrong_words.csv";

  a.click();

  URL.revokeObjectURL(url);
};

/* ---------- 続き保存 ---------- */

function saveState() {
  const data = {
    words,
    remaining,
    correct,
    wrongSet: Array.from(wrongSet.entries())
  };

  localStorage.setItem("quizState", JSON.stringify(data));
}

/* ---------- ダークモード ---------- */

const themeToggle = document.getElementById("themeToggle");

let currentTheme = localStorage.getItem("appTheme") || "light";

function applyTheme() {
  document.documentElement.setAttribute("data-theme", currentTheme);

  themeToggle.textContent =
    currentTheme === "dark" ? "☀️" : "🌙";
}

themeToggle.onclick = () => {
  currentTheme =
    currentTheme === "light" ? "dark" : "light";

  localStorage.setItem("appTheme", currentTheme);

  applyTheme();
};

applyTheme();
