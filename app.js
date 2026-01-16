// app.js

// Global State
let currentWeek = 1;
let currentTab = 'summary';
let examQuestions = [];

// New Session State
let sessionStats = {
    correct: 0,
    wrong: 0,
    answered: 0,
    total: 0,
    incorrectQuestions: [] // Stores full question objects
};
let currentSessionQuestions = []; // To store the full initial set to retry all
let isRetryMode = false;

// DOM Elements
const sidebar = document.getElementById('sidebar');
const toggleSidebarBtn = document.getElementById('toggle-sidebar');
const closeSidebarBtn = document.getElementById('close-sidebar');
const themeToggleBtn = document.getElementById('theme-toggle');
const weekListContainer = document.getElementById('week-list');
const navButtons = document.querySelectorAll('.nav-btn');
const contentArea = document.getElementById('content-area');
const dashboardView = document.getElementById('dashboard-view');
const weekView = document.getElementById('week-view');
const summaryContent = document.getElementById('summary-content');
const quizContent = document.getElementById('quiz-content');
const examView = document.getElementById('exam-view');
const pageTitle = document.getElementById('page-title');
const generalExamBtn = document.getElementById('general-exam-btn');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderWeekList();
    setupEventListeners();
});

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
    const icon = themeToggleBtn.querySelector('i');
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

function renderWeekList() {
    weekListContainer.innerHTML = '';
    courseData.forEach((weekData) => {
        const btn = document.createElement('button');
        btn.className = 'nav-btn';
        btn.dataset.target = 'week';
        btn.dataset.week = weekData.week;
        btn.innerHTML = `<i class="fas fa-book-open"></i> ${weekData.week}. Hafta`;
        btn.addEventListener('click', () => loadWeek(weekData.week));
        weekListContainer.appendChild(btn);
    });
}

function setupEventListeners() {
    // Mobile Sidebar Toggle
    toggleSidebarBtn.addEventListener('click', () => {
        sidebar.classList.add('active-mobile');
    });

    closeSidebarBtn.addEventListener('click', () => {
        sidebar.classList.remove('active-mobile');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 &&
            !sidebar.contains(e.target) &&
            e.target !== toggleSidebarBtn &&
            !toggleSidebarBtn.contains(e.target) &&
            sidebar.classList.contains('active-mobile')) {
            sidebar.classList.remove('active-mobile');
        }
    });

    // Theme Toggle
    themeToggleBtn.addEventListener('click', () => {
        const current = document.body.getAttribute('data-theme');
        const next = current === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateThemeIcon(next);
    });

    // General Exam
    generalExamBtn.addEventListener('click', () => {
        loadGeneralExamView();
        closeSidebarOnMobile();
    });

    // Dashboard
    document.querySelector('[data-target="dashboard"]').addEventListener('click', () => {
        showView('dashboard');
        pageTitle.innerText = "Final Hazırlık Portalı";
        setActiveNav(null); // or dashboard button
        closeSidebarOnMobile();
    });

    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

            e.target.classList.add('active');
            const tabName = e.target.dataset.tab;
            document.getElementById(`${tabName}-content`).classList.add('active');
        });
    });
}

function closeSidebarOnMobile() {
    if (window.innerWidth <= 768) {
        sidebar.classList.remove('active-mobile');
    }
}

function setActiveNav(weekNum) {
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

    if (weekNum) {
        const btn = document.querySelector(`.nav-btn[data-week="${weekNum}"]`);
        if (btn) btn.classList.add('active');
    } else {
        document.querySelector('[data-target="dashboard"]').classList.add('active');
    }
}

function showView(viewId) {
    [dashboardView, weekView, examView].forEach(view => view.classList.add('hidden'));

    if (viewId === 'dashboard') dashboardView.classList.remove('hidden');
    if (viewId === 'week') weekView.classList.remove('hidden');
    if (viewId === 'exam') examView.classList.remove('hidden');
}

// --- Week Logic ---
function loadWeek(weekNum) {
    const data = courseData.find(w => w.week === weekNum);
    if (!data) return;

    currentWeek = weekNum;
    setActiveNav(weekNum);
    showView('week');
    pageTitle.innerText = `${weekNum}. Hafta: ${data.title}`;

    // Render Summary
    summaryContent.innerHTML = `
        <h2>${data.title}</h2>
        ${data.summary}
    `;

    // Initialize Quiz Session
    startQuizSession(data.questions, quizContent, false);
    closeSidebarOnMobile();
}

function startQuizSession(questions, container, isExam = false, isRetry = false) {
    // Reset Stats
    sessionStats = {
        correct: 0,
        wrong: 0,
        answered: 0,
        total: questions.length,
        incorrectQuestions: []
    };

    if (!isRetry) {
        currentSessionQuestions = [...questions]; // Save original set
        isRetryMode = false;
    } else {
        isRetryMode = true;
    }

    renderQuiz(questions, container, isExam);
}

function renderQuiz(questions, container, isExam = false) {
    container.innerHTML = '';

    // 1. Status Bar
    const statusBar = document.createElement('div');
    statusBar.className = 'quiz-status-bar';
    statusBar.innerHTML = `
        <div class="stat-item correct"><i class="fas fa-check-circle"></i> Doğru: <span id="stat-correct">${sessionStats.correct}</span></div>
        <div class="stat-item wrong"><i class="fas fa-times-circle"></i> Yanlış: <span id="stat-wrong">${sessionStats.wrong}</span></div>
    `;
    container.appendChild(statusBar);

    // 2. Questions Container
    const listContainer = document.createElement('div');
    container.appendChild(listContainer);

    questions.forEach((q, index) => {
        const card = document.createElement('div');
        card.className = 'question-card';

        const questionText = document.createElement('div');
        questionText.className = 'question-text';
        // Adjust index for display if in retry mode? Maybe keep 1..N relative to current set
        questionText.innerText = `${index + 1}. ${q.question}`;

        const optionsDiv = document.createElement('div');
        optionsDiv.className = 'options-list';

        q.options.forEach((opt, optIndex) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.innerText = opt;

            btn.addEventListener('click', () => {
                if (btn.classList.contains('disabled')) return;

                // Disable all options in this card
                Array.from(optionsDiv.children).forEach(child => {
                    child.classList.add('disabled');
                });

                const isCorrect = optIndex === q.answer;

                if (isCorrect) {
                    btn.classList.add('correct');
                    sessionStats.correct++;
                } else {
                    btn.classList.add('wrong');
                    optionsDiv.children[q.answer].classList.add('correct'); // Highlight correct
                    sessionStats.wrong++;
                    sessionStats.incorrectQuestions.push(q);
                }

                sessionStats.answered++;
                updateStatusBar();

                // Check for completion
                if (sessionStats.answered === sessionStats.total) {
                    setTimeout(() => showSessionResult(container, isExam), 500);
                }
            });

            optionsDiv.appendChild(btn);
        });

        card.appendChild(questionText);
        card.appendChild(optionsDiv);
        listContainer.appendChild(card);
    });
}

function updateStatusBar() {
    const correctEl = document.getElementById('stat-correct');
    const wrongEl = document.getElementById('stat-wrong');
    if (correctEl) correctEl.innerText = sessionStats.correct;
    if (wrongEl) wrongEl.innerText = sessionStats.wrong;
}

function showSessionResult(container, isExam) {
    container.innerHTML = ''; // Clear questions

    // Calculate Score
    const total = sessionStats.total;
    const correct = sessionStats.correct;
    const wrong = sessionStats.wrong;
    const successRate = Math.round((correct / total) * 100);

    let message = '';
    if (successRate === 100) message = "Mükemmel! Hepsini doğru bildin. 🎉";
    else if (successRate >= 80) message = "Harika gidiyorsun! 🏆";
    else if (successRate >= 50) message = "İyi, ama biraz tekrar lazım. 👍";
    else message = "Daha fazla çalışmalısın. 💪";

    const resultCard = document.createElement('div');
    resultCard.className = 'quiz-result-card';
    resultCard.innerHTML = `
        <h3>${isRetryMode ? 'Tekrar Sonucu' : (isExam ? 'Sınav Sonucu' : 'Test Sonucu')}</h3>
        <div class="score-circle">
            ${correct} / ${total}
        </div>
        <p><strong>Yanlış Sayısı:</strong> ${wrong}</p>
        <p class="mt-2">${message}</p>
        
        <div class="action-btn-group">
            ${wrong > 0 ? `<button class="start-btn" id="retry-wrong-btn" style="background-color: #ef4444;">Yanlışları Tekrar Çöz</button>` : ''}
            <button class="start-btn" id="retry-all-btn">Tümünü Tekrar Çöz</button>
        </div>
    `;

    container.appendChild(resultCard);

    // Event Listeners
    const retryWrongBtn = document.getElementById('retry-wrong-btn');
    if (retryWrongBtn) {
        retryWrongBtn.addEventListener('click', () => {
            startQuizSession(sessionStats.incorrectQuestions, container, isExam, true);
        });
    }

    document.getElementById('retry-all-btn').addEventListener('click', () => {
        // Retry all from the original set of this session
        startQuizSession(currentSessionQuestions, container, isExam, false);
    });
}

// --- General Exam Logic ---
function loadGeneralExamView() {
    setActiveNav(null); // Highlight General Exam Btn
    showView('exam');
    pageTitle.innerText = "Genel Deneme Sınavı";

    document.getElementById('exam-intro').classList.remove('hidden');
    document.getElementById('exam-questions').classList.add('hidden');
    document.getElementById('exam-result').classList.add('hidden');
}

function startGeneralExam() {
    document.getElementById('exam-intro').classList.add('hidden');
    const questionsDiv = document.getElementById('exam-questions');
    questionsDiv.classList.remove('hidden');

    // reset stats (now handled in startQuizSession)
    // userScore = 0;
    // answeredQuestions = 0;

    // Pick 20 random questions
    const allQuestions = [];
    courseData.forEach(week => {
        week.questions.forEach(q => {
            allQuestions.push(q);
        });
    });

    // Shuffle
    const shuffled = allQuestions.sort(() => 0.5 - Math.random());
    examQuestions = shuffled; // Select all available questions (user wanted all available, or 20? Prior convo said 20, but let's stick to 'shuffled' which is ALL if we don't slice)
    // Wait, recent instructions might have changed this. The code says "examQuestions = shuffled".

    startQuizSession(examQuestions, questionsDiv, true);
}

// function showExamResult() {} -> Deprecated, replaced by showSessionResult
