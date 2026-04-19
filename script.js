/*
  Quiz App - script.js
  Simple vanilla JavaScript quiz
  No frameworks, no libraries
*/

// ---- QUESTIONS ----
const questions = [
  {
    category: "HTML",
    question: "What does HTML stand for?",
    options: [
      "Hyper Text Markup Language",
      "High Tech Modern Language",
      "Hyper Transfer Markup Logic",
      "Home Tool Markup Language"
    ],
    answer: 0
  },
  {
    category: "CSS",
    question: "Which property is used to change the text color in CSS?",
    options: ["font-color", "text-color", "color", "foreground"],
    answer: 2
  },
  {
    category: "JavaScript",
    question: "Which keyword is used to declare a variable in modern JavaScript (ES6)?",
    options: ["var", "let", "define", "Both A and B"],
    answer: 3
  },
  {
    category: "HTML",
    question: "Which tag is used to create a hyperlink in HTML?",
    options: ["<link>", "<href>", "<a>", "<url>"],
    answer: 2
  },
  {
    category: "CSS",
    question: "What does the CSS 'display: flex' property do?",
    options: [
      "Makes an element invisible",
      "Enables flexbox layout on a container",
      "Makes text bold",
      "Adds a border around elements"
    ],
    answer: 1
  },
  {
    category: "JavaScript",
    question: "Which method is used to add an item to the end of an array?",
    options: ["push()", "append()", "add()", "insert()"],
    answer: 0
  },
  {
    category: "HTML",
    question: "Which HTML attribute specifies alternate text for an image?",
    options: ["title", "alt", "src", "name"],
    answer: 1
  },
  {
    category: "CSS",
    question: "Which CSS property controls spacing INSIDE an element's border?",
    options: ["margin", "spacing", "padding", "border-gap"],
    answer: 2
  },
  {
    category: "JavaScript",
    question: "What will 'typeof undefined' return in JavaScript?",
    options: ["null", "object", "undefined", "string"],
    answer: 2
  },
  {
    category: "Web Dev",
    question: "What does API stand for?",
    options: [
      "Applied Program Interface",
      "Application Programming Interface",
      "Automated Process Integration",
      "Active Page Interface"
    ],
    answer: 1
  }
];

// ---- STATE VARIABLES ----
var currentIndex  = 0;
var score         = 0;
var correctCount  = 0;
var wrongCount    = 0;
var answered      = false;
var timerInterval = null;
var timeLeft      = 20;
var startTime     = null;
var playerName    = "Player";

var TIMER_LIMIT = 20;
var labels = ["A", "B", "C", "D"];

// ---- START QUIZ ----
function startQuiz() {
  var nameInput = document.getElementById("player-name").value.trim();
  playerName = nameInput !== "" ? nameInput : "Player";

  // reset everything
  currentIndex  = 0;
  score         = 0;
  correctCount  = 0;
  wrongCount    = 0;
  answered      = false;
  startTime     = Date.now();

  // switch screens
  document.getElementById("start-screen").style.display = "none";
  document.getElementById("result-screen").classList.add("hidden");
  document.getElementById("quiz-screen").classList.remove("hidden");

  document.getElementById("player-label").textContent = playerName;

  loadQuestion();
}

// ---- LOAD QUESTION ----
function loadQuestion() {
  answered = false;

  var q = questions[currentIndex];

  // update top bar
  document.getElementById("q-number").textContent =
    "Question " + (currentIndex + 1) + " of " + questions.length;
  document.getElementById("score-label").textContent = "Score: " + score;

  // update progress bar
  var pct = ((currentIndex + 1) / questions.length) * 100;
  document.getElementById("progress-bar").style.width = pct + "%";

  // category and question
  document.getElementById("category-badge").textContent = q.category;
  document.getElementById("question-text").textContent  = q.question;

  // build option buttons
  var list = document.getElementById("options-list");
  list.innerHTML = "";

  for (var i = 0; i < q.options.length; i++) {
    var btn = document.createElement("button");
    btn.className = "option-btn";

    // store the index as a data attribute
    btn.setAttribute("data-index", i);

    btn.innerHTML =
      '<span class="opt-label">' + labels[i] + '</span>' +
      '<span>' + q.options[i] + '</span>';

    // use an IIFE to capture i correctly in the loop
    btn.addEventListener("click", (function(idx) {
      return function() {
        checkAnswer(idx);
      };
    })(i));

    list.appendChild(btn);
  }

  // hide feedback and next button
  var fb = document.getElementById("feedback");
  fb.className = "feedback hidden";
  fb.textContent = "";

  document.getElementById("next-btn").classList.add("hidden");

  // start the countdown timer
  startTimer();
}

// ---- TIMER ----
function startTimer() {
  clearInterval(timerInterval);
  timeLeft = TIMER_LIMIT;
  updateTimerDisplay();

  timerInterval = setInterval(function() {
    timeLeft--;
    updateTimerDisplay();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      if (!answered) {
        timeUp();
      }
    }
  }, 1000);
}

function updateTimerDisplay() {
  var el = document.getElementById("timer-display");
  el.textContent = "⏱ " + timeLeft + "s";

  // change colour when getting low
  el.className = "";
  if (timeLeft <= 5) {
    el.className = "danger";
  } else if (timeLeft <= 10) {
    el.className = "warning";
  }
}

function timeUp() {
  answered = true;
  wrongCount++;

  // reveal which one was correct
  highlightCorrect();

  showFeedback(false, "⏰ Time's up! The correct answer is highlighted above.");
  showNextBtn();
}

// ---- CHECK ANSWER ----
function checkAnswer(selectedIndex) {
  if (answered) return;
  answered = true;

  clearInterval(timerInterval);

  var correct = questions[currentIndex].answer;
  var buttons = document.querySelectorAll(".option-btn");

  // disable all buttons first
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].disabled = true;
  }

  if (selectedIndex === correct) {
    // mark selected as correct
    buttons[selectedIndex].classList.add("correct");
    score++;
    correctCount++;
    showFeedback(true, "✓ Correct! Well done.");
  } else {
    // mark selected as wrong
    buttons[selectedIndex].classList.add("wrong");
    wrongCount++;
    // also show which was right
    buttons[correct].classList.add("reveal-correct");
    showFeedback(false, "✗ Wrong. The correct answer is highlighted above.");
  }

  // update score in top bar immediately
  document.getElementById("score-label").textContent = "Score: " + score;

  showNextBtn();
}

// ---- HIGHLIGHT CORRECT (used on time up) ----
function highlightCorrect() {
  var correct = questions[currentIndex].answer;
  var buttons = document.querySelectorAll(".option-btn");

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].disabled = true;
  }

  buttons[correct].classList.add("reveal-correct");
}

// ---- FEEDBACK ----
function showFeedback(isCorrect, message) {
  var fb = document.getElementById("feedback");
  fb.textContent = message;
  fb.className   = "feedback " + (isCorrect ? "correct-msg" : "wrong-msg");
}

// ---- SHOW NEXT BUTTON ----
function showNextBtn() {
  var btn = document.getElementById("next-btn");
  btn.classList.remove("hidden");

  if (currentIndex === questions.length - 1) {
    btn.textContent = "See Results →";
  } else {
    btn.textContent = "Next →";
  }
}

// ---- NEXT QUESTION ----
function nextQuestion() {
  clearInterval(timerInterval);

  if (currentIndex < questions.length - 1) {
    currentIndex++;
    loadQuestion();
  } else {
    showResults();
  }
}

// ---- SHOW RESULTS ----
function showResults() {
  var totalTime = Math.round((Date.now() - startTime) / 1000);
  var pct = Math.round((score / questions.length) * 100);

  // switch screens
  document.getElementById("quiz-screen").classList.add("hidden");
  document.getElementById("result-screen").classList.remove("hidden");
  document.getElementById("result-screen").style.display = "flex";

  // pick emoji and heading based on score
  var emoji, heading, sub;

  if (pct >= 80) {
    emoji   = "🏆";
    heading = "Excellent!";
    sub     = "You really know your Web Dev basics!";
  } else if (pct >= 60) {
    emoji   = "👍";
    heading = "Good Job!";
    sub     = "Solid performance. Keep practising!";
  } else if (pct >= 40) {
    emoji   = "📚";
    heading = "Not Bad!";
    sub     = "A bit more study and you'll ace it.";
  } else {
    emoji   = "💡";
    heading = "Keep Going!";
    sub     = "Everyone starts somewhere. Try again!";
  }

  document.getElementById("result-emoji").textContent   = emoji;
  document.getElementById("result-heading").textContent  = heading;
  document.getElementById("result-sub").textContent      = sub;
  document.getElementById("final-score").textContent     = score;
  document.getElementById("final-pct").textContent       = pct + "%";
  document.getElementById("time-taken").textContent      = totalTime + "s";
  document.getElementById("correct-count").textContent   = "✓ " + correctCount + " Correct";
  document.getElementById("wrong-count").textContent     = "✗ " + wrongCount + " Wrong";
}

// ---- RESTART ----
function restartQuiz() {
  document.getElementById("result-screen").style.display = "none";
  document.getElementById("result-screen").classList.add("hidden");
  document.getElementById("start-screen").style.display  = "flex";
  document.getElementById("player-name").value = playerName;
}