// LinguaGoWords - Interactive Telegram Mini App Engine
// VisionCore Group

// 1. Initial State & Data Store
let tg_user_id = "6582564319";
let tg_user_name = "Muhammadrizo";
let activeLevel = "A1";
let currentSection = "sec-words";
let wordSearchQuery = "";

// User stats stored in localStorage
const defaultStats = {
    streak: 3,
    learnedWords: ["hello", "book", "water", "friend"],
    totalTests: 12,
    correctCount: 48,
    wrongCount: 12,
    rating: 142,
    lastActiveDate: new Date().toISOString().split('T')[0]
};

function getStoredStats() {
    try {
        const stored = localStorage.getItem('linguago_user_stats');
        if (stored) {
            return { ...defaultStats, ...JSON.parse(stored) };
        }
    } catch (e) {
        console.error("Storage error:", e);
    }
    return { ...defaultStats };
}

function saveStats(stats) {
    try {
        localStorage.setItem('linguago_user_stats', JSON.stringify(stats));
    } catch (e) {
        console.error("Save error:", e);
    }
}

let userStats = getStoredStats();

// 2. Vocabulary Database for Multiple Levels
const VOCABULARY = {
    A1: [
        { id: "a1-1", word: "Hello", type: "interj", trans: "[həˈloʊ]", uz: "Salom", ex: "Hello, nice to meet you! (Salom, siz bilan tanishganimdan xursandman!)" },
        { id: "a1-2", word: "Book", type: "noun", trans: "[bʊk]", uz: "Kitob", ex: "I love reading a book every evening. (Men har oqshom kitob o'qishni yoqtiraman.)" },
        { id: "a1-3", word: "Water", type: "noun", trans: "[ˈwɔː.tər]", uz: "Suv", ex: "Please give me a glass of water. (Iltimos, menga bir stakan suv bering.)" },
        { id: "a1-4", word: "Friend", type: "noun", trans: "[frend]", uz: "Do'st", ex: "He is my best friend from school. (U mening maktabdagi eng yaqin do'stim.)" },
        { id: "a1-5", word: "Family", type: "noun", trans: "[ˈfæm.əl.i]", uz: "Oila", ex: "Family is always the most important thing. (Oila har doim eng muhim narsadir.)" },
        { id: "a1-6", word: "School", type: "noun", trans: "[skuːl]", uz: "Maktab", ex: "The children walk to school together. (Bolalar maktabga birga piyoda boradilar.)" },
        { id: "a1-7", word: "Happy", type: "adj", trans: "[ˈhæp.i]", uz: "Baxtli / Xursand", ex: "Today is a very happy day for us. (Bugun biz uchun juda baxtli kun.)" },
        { id: "a1-8", word: "City", type: "noun", trans: "[ˈsɪt.i]", uz: "Shahar", ex: "Tashkent is a large and beautiful city. (Toshkent katta va go'zal shahar.)" }
    ],
    A2: [
        { id: "a2-1", word: "Travel", type: "verb", trans: "[ˈtræv.əl]", uz: "Sayohat qilmoq", ex: "I want to travel around the world. (Men dunyo bo'ylab sayohat qilishni xohlayman.)" },
        { id: "a2-2", word: "Weather", type: "noun", trans: "[ˈweð.ər]", uz: "Ob-havo", ex: "The weather is sunny and warm today. (Bugun ob-havo quyoshli va iliq.)" },
        { id: "a2-3", word: "Decide", type: "verb", trans: "[dɪˈsaɪd]", uz: "Qaror qabul qilmoq", ex: "You need to decide which path to take. (Qaysi yo'ldan borishni qaror qilishingiz kerak.)" },
        { id: "a2-4", word: "Knowledge", type: "noun", trans: "[ˈnɑː.lɪdʒ]", uz: "Bilim", ex: "Knowledge is power in the modern age. (Zamonaviy davrda bilim — kuchdir.)" },
        { id: "a2-5", word: "Healthy", type: "adj", trans: "[ˈhel.θi]", uz: "Sog'lom", ex: "Eating vegetables keeps you healthy. (Sabzavot yeyish sizni sog'lom saqlaydi.)" },
        { id: "a2-6", word: "Experience", type: "noun", trans: "[ɪkˈspɪr.i.əns]", uz: "Tajriba", ex: "Working here is a great experience. (Bu yerda ishlash ajoyib tajriba.)" }
    ],
    B1: [
        { id: "b1-1", word: "Achieve", type: "verb", trans: "[əˈtʃiːv]", uz: "Erishmoq / Qo'lga kiritmoq", ex: "Work hard to achieve your ambitious goals. (Ulkan maqsadlaringizga erishish uchun qattiq ishlang.)" },
        { id: "b1-2", word: "Confident", type: "adj", trans: "[ˈkɑːn.fə.dənt]", uz: "O'ziga ishongan", ex: "She felt confident during her English speech. (U ingliz tilidagi nutqida o'ziga ishongan edi.)" },
        { id: "b1-3", word: "Improve", type: "verb", trans: "[ɪmˈpruːv]", uz: "Yaxshilamoq / Rivojlantirmoq", ex: "Daily practice helps improve your fluency. (Kundalik mashq ravonlikni yaxshilashga yordam beradi.)" },
        { id: "b1-4", word: "Opportunity", type: "noun", trans: "[ˌɑː.pɚˈtuː.nə.t̬i]", uz: "Imkoniyat", ex: "Do not miss this great opportunity. (Ushbu ajoyib imkoniyatni qo'ldan boy bermang.)" },
        { id: "b1-5", word: "Challenge", type: "noun", trans: "[ˈtʃæl.ɪndʒ]", uz: "Qiyinchilik / Sinov", ex: "Every obstacle is a new challenge. (Har bir to'siq yangi sinovdir.)" }
    ],
    B2: [
        { id: "b2-1", word: "Resilient", type: "adj", trans: "[rɪˈzɪl.jənt]", uz: "Bardoshli / Matonatli", ex: "Successful learners stay resilient through difficulties. (Muvaffaqiyatli o'quvchilar qiyinchiliklarda bardoshli bo'ladilar.)" },
        { id: "b2-2", word: "Perspective", type: "noun", trans: "[pɚˈspek.tɪv]", uz: "Qarash / Nuqtai nazar", ex: "Traveling broadens your perspective on life. (Sayohat qilish hayotga bo'lgan nuqtai nazaringizni kengaytiradi.)" },
        { id: "b2-3", word: "Collaborate", type: "verb", trans: "[kəˈlæb.ə.reɪt]", uz: "Hamkorlik qilmoq", ex: "We need to collaborate with international teams. (Biz xalqaro jamoalar bilan hamkorlik qilishimiz zarur.)" },
        { id: "b2-4", word: "Sophisticated", type: "adj", trans: "[səˈfɪs.tə.keɪ.t̬ɪd]", uz: "Murakkab / Nafis", ex: "The platform uses sophisticated algorithms. (Platforma murakkab algoritmlardan foydalanadi.)" }
    ],
    C1: [
        { id: "c1-1", word: "Eloquent", type: "adj", trans: "[ˈel.ə.kwənt]", uz: "Fasahatli / Notiq", ex: "His eloquent speech inspired thousands. (Uning fasahatli nutqi minglab odamlarni ilhomlantirdi.)" },
        { id: "c1-2", word: "Perseverance", type: "noun", trans: "[ˌpɝː.səˈvɪr.əns]", uz: "Sabr-toqat / Matonat", ex: "Language mastery demands constant perseverance. (Tilni mukammal bilish doimiy sabr-toqatni talab qiladi.)" }
    ],
    C2: [
        { id: "c2-1", word: "Ubiquitous", type: "adj", trans: "[juːˈbɪk.wə.t̬əs]", uz: "Hamma joyda mavjud", ex: "Smartphones have become ubiquitous worldwide. (Smartfonlar butun dunyoda hamma joyda mavjud bo'lib qoldi.)" },
        { id: "c2-2", word: "Ephemeral", type: "adj", trans: "[əˈfem.ər.əl]", uz: "O'tkinchi / Vaqtinchalik", ex: "Fame can often be ephemeral. (Mashhurlik ko'pincha o'tkinchi bo'lishi mumkin.)" }
    ],
    IELTS: [
        { id: "ielts-1", word: "Detrimental", type: "adj", trans: "[ˌdet.rəˈmen.t̬əl]", uz: "Zararli", ex: "Pollution has a detrimental effect on health. (Atrof-muhit ifloslanishi salomatlikka zararli ta'sir ko'rsatadi.)" },
        { id: "ielts-2", word: "Substantiate", type: "verb", trans: "[səbˈstæn.ʃi.eɪt]", uz: "Isbotlamoq / Asoslamoq", ex: "Always substantiate your essay claims with evidence. (Inshongizdagi fikrlarni doimo dalillar bilan asoslang.)" },
        { id: "ielts-3", word: "Pervasive", type: "adj", trans: "[pɚˈveɪ.sɪv]", uz: "Keng tarqalgan", ex: "Technology plays a pervasive role in education. (Ta'limda texnologiya keng tarqalgan rol o'ynaydi.)" }
    ]
};

// 3. Test Session State
let testQuestions = [];
let currentQuestionIndex = 0;
let selectedOptionIndex = null;
let testScore = { correct: 0, wrong: 0 };

// 4. Safe Telegram WebApp Initialization
function initTelegramContext() {
    try {
        if (window.Telegram && window.Telegram.WebApp) {
            const webApp = window.Telegram.WebApp;
            webApp.ready();
            webApp.expand();

            if (webApp.initDataUnsafe && webApp.initDataUnsafe.user) {
                const u = webApp.initDataUnsafe.user;
                tg_user_id = u.id ? u.id.toString() : tg_user_id;
                tg_user_name = [u.first_name, u.last_name].filter(Boolean).join(" ") || u.username || tg_user_name;
            }
        }
    } catch (e) {
        console.warn("Telegram WebApp context init:", e);
    }

    // Render user profile bar
    const nameEl = document.getElementById('user-name');
    const idEl = document.getElementById('user-id');
    const avatarEl = document.getElementById('user-avatar');

    if (nameEl) nameEl.textContent = tg_user_name;
    if (idEl) idEl.textContent = tg_user_id;
    if (avatarEl) avatarEl.textContent = (tg_user_name.charAt(0) || "U").toUpperCase();
}

// 5. Toast System
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'info' ? 'info' : ''}`;
    toast.innerHTML = `
        <span>${message}</span>
        <button class="toast-close" aria-label="Yopish">&times;</button>
    `;

    container.appendChild(toast);

    const closeBtn = toast.querySelector('.toast-close');
    if (closeBtn) {
        closeBtn.onclick = () => toast.remove();
    }

    setTimeout(() => {
        if (toast.parentElement) toast.remove();
    }, 3500);
}

// 6. Navigation System
function switchSection(targetId) {
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(sec => {
        sec.classList.remove('active');
    });

    const targetSec = document.getElementById(targetId);
    if (targetSec) {
        targetSec.classList.add('active');
        currentSection = targetId;
    }

    // Update bottom nav active state
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        if (item.getAttribute('data-target') === targetId) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Special section initialization
    if (targetId === 'sec-tests') {
        startNewTestRound();
    } else if (targetId === 'sec-statistika') {
        renderStatistics();
    } else if (targetId === 'sec-admin') {
        renderAdminDashboard();
    }
}

// 7. Pronunciation Audio Support
function speakWord(text) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 0.9;
        window.speechSynthesis.speak(utterance);
    } else {
        showToast("Audio talaffuz brauzerda qo'llab-quvvatlanmaydi", "info");
    }
}

// 8. Word List Rendering
function renderWordsList() {
    const listEl = document.getElementById('words-list');
    const titleEl = document.getElementById('words-level-title');
    const countEl = document.getElementById('words-count');
    if (!listEl) return;

    const words = VOCABULARY[activeLevel] || [];
    const filtered = words.filter(item => {
        if (!wordSearchQuery) return true;
        const q = wordSearchQuery.toLowerCase();
        return item.word.toLowerCase().includes(q) || item.uz.toLowerCase().includes(q);
    });

    if (titleEl) {
        const levelNames = {
            A1: "A1 — Boshlang'ich",
            A2: "A2 — Oddiy",
            B1: "B1 — O'rta",
            B2: "B2 — O'rtadan yuqori",
            C1: "C1 — Ilg'or",
            C2: "C2 — Mukammal",
            IELTS: "IELTS Akademik"
        };
        titleEl.textContent = `${levelNames[activeLevel] || activeLevel} So'zlar`;
    }

    if (countEl) {
        countEl.textContent = `${filtered.length} ta so'z`;
    }

    if (filtered.length === 0) {
        listEl.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: var(--text-muted);">
                <p style="font-size: 1.5rem; margin-bottom: 8px;">🔍</p>
                <p>Hech qanday so'z topilmadi</p>
            </div>
        `;
        return;
    }

    listEl.innerHTML = filtered.map(item => {
        const isLearned = userStats.learnedWords.includes(item.word.toLowerCase());
        return `
            <div class="word-card ${isLearned ? 'is-learned' : ''}" data-word-id="${item.id}">
                <div class="word-card-top">
                    <div class="word-main-info">
                        <span class="word-term">${item.word}</span>
                        <span class="word-transcription">${item.trans}</span>
                        <span class="word-pos">${item.type}</span>
                    </div>
                    <button class="btn-sound" data-speak="${item.word}" title="Talaffuzni tinglash">🔊</button>
                </div>
                <div class="word-translation">${item.uz}</div>
                <div class="word-example">${item.ex}</div>
                <div class="word-card-actions">
                    <button class="btn-mark-learned ${isLearned ? 'learned' : ''}" data-toggle-learned="${item.word.toLowerCase()}">
                        <span>${isLearned ? '✅ Yodlangan' : '○ Yodlash'}</span>
                    </button>
                    <span style="font-size: 0.75rem; color: var(--text-muted);">${activeLevel} daraja</span>
                </div>
            </div>
        `;
    }).join('');

    // Attach listeners
    listEl.querySelectorAll('.btn-sound').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const w = btn.getAttribute('data-speak');
            if (w) speakWord(w);
        });
    });

    listEl.querySelectorAll('.btn-mark-learned').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetWord = btn.getAttribute('data-toggle-learned');
            toggleWordLearned(targetWord);
        });
    });
}

function toggleWordLearned(word) {
    const idx = userStats.learnedWords.indexOf(word);
    if (idx > -1) {
        userStats.learnedWords.splice(idx, 1);
        showToast(`"${word}" yodlanganlar ro'yxatidan olindi`, "info");
    } else {
        userStats.learnedWords.push(word);
        showToast(`Barakalla! "${word}" yodlandi ✨`, "info");
    }
    saveStats(userStats);
    renderWordsList();
    updateHeaderStats();
}

// 9. Level Selector
function selectLevel(level) {
    activeLevel = level;
    const cards = document.querySelectorAll('.level-card');
    cards.forEach(card => {
        if (card.getAttribute('data-level') === level) {
            card.classList.add('active-level');
        } else {
            card.classList.remove('active-level');
        }
    });

    renderWordsList();
    showToast(`${level} darajasi tanlandi`, "info");
}

// 10. Interactive Tests System
function generateTestQuestions(level) {
    const pool = VOCABULARY[level] || VOCABULARY.A1;
    const allWords = Object.values(VOCABULARY).flat();

    // Shuffle pool
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 5);

    return selected.map(item => {
        // Find 3 distinct wrong answers
        const wrongAnswers = allWords
            .filter(w => w.word !== item.word && w.uz !== item.uz)
            .sort(() => 0.5 - Math.random())
            .slice(0, 3)
            .map(w => w.uz);

        const options = [...wrongAnswers, item.uz].sort(() => 0.5 - Math.random());
        const correctIndex = options.indexOf(item.uz);

        return {
            word: item.word,
            trans: item.trans,
            correctAnswer: item.uz,
            options: options,
            correctIndex: correctIndex
        };
    });
}

function startNewTestRound() {
    testQuestions = generateTestQuestions(activeLevel);
    currentQuestionIndex = 0;
    selectedOptionIndex = null;
    testScore = { correct: 0, wrong: 0 };
    renderCurrentQuestion();
}

function renderCurrentQuestion() {
    const qNumEl = document.getElementById('current-q-num');
    const targetEl = document.getElementById('question-target');
    const optionsContainer = document.getElementById('options-container');
    const nextBtn = document.getElementById('btn-next-question');

    if (!qNumEl || !targetEl || !optionsContainer || !nextBtn) return;

    if (currentQuestionIndex >= testQuestions.length) {
        renderTestCompletionSummary();
        return;
    }

    const currentQ = testQuestions[currentQuestionIndex];
    qNumEl.textContent = `${currentQuestionIndex + 1}`;
    targetEl.innerHTML = `"${currentQ.word}" <span style="font-size:0.85rem; color:var(--text-muted); font-weight:normal;">${currentQ.trans}</span> tarjimasi nima?`;

    nextBtn.disabled = true;
    nextBtn.textContent = currentQuestionIndex === testQuestions.length - 1 ? "Natijani ko'rish 🏁" : "Keyingi savol ➡️";

    optionsContainer.innerHTML = currentQ.options.map((opt, i) => `
        <button class="option-btn" data-opt-idx="${i}">
            ${String.fromCharCode(65 + i)}) ${opt}
        </button>
    `).join('');

    optionsContainer.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-opt-idx'), 10);
            handleOptionSelect(idx);
        });
    });
}

function handleOptionSelect(chosenIndex) {
    if (selectedOptionIndex !== null) return; // already answered
    selectedOptionIndex = chosenIndex;

    const currentQ = testQuestions[currentQuestionIndex];
    const isCorrect = chosenIndex === currentQ.correctIndex;

    const buttons = document.querySelectorAll('#options-container .option-btn');
    buttons.forEach((btn, idx) => {
        btn.style.pointerEvents = 'none';
        if (idx === currentQ.correctIndex) {
            btn.classList.add('correct-ans');
        } else if (idx === chosenIndex && !isCorrect) {
            btn.classList.add('wrong-ans');
        }
    });

    if (isCorrect) {
        testScore.correct++;
        userStats.correctCount++;
        showToast("To'g'ri javob! 🎉", "info");
    } else {
        testScore.wrong++;
        userStats.wrongCount++;
        showToast(`Noto'g'ri. To'g'ri javob: ${currentQ.correctAnswer}`, "error");
    }

    const nextBtn = document.getElementById('btn-next-question');
    if (nextBtn) nextBtn.disabled = false;
}

function renderTestCompletionSummary() {
    const testBox = document.getElementById('test-box');
    if (!testBox) return;

    userStats.totalTests++;
    saveStats(userStats);

    const total = testScore.correct + testScore.wrong;
    const percent = total > 0 ? Math.round((testScore.correct / total) * 100) : 0;

    testBox.innerHTML = `
        <div style="text-align: center; padding: 20px 10px;">
            <div style="font-size: 3rem; margin-bottom: 10px;">${percent >= 80 ? '🏆' : percent >= 50 ? '👏' : '💪'}</div>
            <h3 style="font-size: 1.3rem; margin-bottom: 8px; color: var(--accent-blue);">Test yakunlandi!</h3>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 20px;">
                ${activeLevel} darajasidagi test natijalari
            </p>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 25px;">
                <div style="background: rgba(0,230,118,0.1); border: 1px solid var(--accent-green); padding: 12px; border-radius: 8px;">
                    <p style="font-size: 0.75rem; color: var(--accent-green);">TO'G'RI JAVOBLAR</p>
                    <h3 style="font-size: 1.4rem; color: var(--accent-green);">${testScore.correct}</h3>
                </div>
                <div style="background: rgba(255,82,82,0.1); border: 1px solid var(--error-red); padding: 12px; border-radius: 8px;">
                    <p style="font-size: 0.75rem; color: var(--error-red);">XATO JAVOBLAR</p>
                    <h3 style="font-size: 1.4rem; color: var(--error-red);">${testScore.wrong}</h3>
                </div>
            </div>

            <p style="font-size: 1.1rem; font-weight: bold; margin-bottom: 20px;">
                Umumiy aniqlik: <span style="color: var(--accent-orange);">${percent}%</span>
            </p>

            <div style="display: flex; gap: 10px;">
                <button id="btn-restart-test" class="action-btn" style="flex: 1;">Qayta yechish 🔄</button>
                <button id="btn-go-words" class="action-btn" style="flex: 1; background: #1a2a4e; border: 1px solid var(--accent-blue);">So'zlarga qaytish 📚</button>
            </div>
        </div>
    `;

    document.getElementById('btn-restart-test')?.addEventListener('click', () => {
        resetTestBoxTemplate();
        startNewTestRound();
    });

    document.getElementById('btn-go-words')?.addEventListener('click', () => {
        resetTestBoxTemplate();
        switchSection('sec-words');
    });
}

function resetTestBoxTemplate() {
    const testBox = document.getElementById('test-box');
    if (!testBox) return;
    testBox.innerHTML = `
        <div class="test-question-card">
            <p class="question-meta">Daraja: <span id="test-active-lvl">${activeLevel}</span> | Savol: <span id="current-q-num">1</span>/5</p>
            <h3 class="question-text" id="question-target">Yuklanmoqda...</h3>
        </div>
        <div class="options-grid" id="options-container"></div>
        <div class="test-footer-actions">
            <button id="btn-next-question" class="action-btn" disabled>Keyingi savol ➡️</button>
        </div>
    `;

    document.getElementById('btn-next-question')?.addEventListener('click', () => {
        currentQuestionIndex++;
        selectedOptionIndex = null;
        renderCurrentQuestion();
    });
}

// 11. User Statistics Screen
function renderStatistics() {
    const streakEl = document.getElementById('stat-streak');
    const wordsEl = document.getElementById('stat-words');
    const testsEl = document.getElementById('stat-tests');
    const accEl = document.getElementById('stat-accuracy');
    const ratingEl = document.getElementById('stat-rating');

    const totalAnswers = userStats.correctCount + userStats.wrongCount;
    const accuracy = totalAnswers > 0 ? Math.round((userStats.correctCount / totalAnswers) * 100) : 0;

    if (streakEl) streakEl.textContent = userStats.streak;
    if (wordsEl) wordsEl.textContent = userStats.learnedWords.length;
    if (testsEl) testsEl.textContent = userStats.totalTests;
    if (accEl) accEl.textContent = `${accuracy}%`;
    if (ratingEl) ratingEl.textContent = `#${userStats.rating}`;

    // Balance bar
    const barCorrect = document.getElementById('bar-correct-fill');
    const barWrong = document.getElementById('bar-wrong-fill');
    const txtCorrect = document.getElementById('txt-correct-count');
    const txtWrong = document.getElementById('txt-wrong-count');

    if (txtCorrect) txtCorrect.textContent = userStats.correctCount;
    if (txtWrong) txtWrong.textContent = userStats.wrongCount;

    if (barCorrect && barWrong) {
        const correctPercent = totalAnswers > 0 ? Math.round((userStats.correctCount / totalAnswers) * 100) : 50;
        const wrongPercent = 100 - correctPercent;
        barCorrect.style.width = `${correctPercent}%`;
        barWrong.style.width = `${wrongPercent}%`;
    }
}

function updateHeaderStats() {
    if (currentSection === 'sec-statistika') {
        renderStatistics();
    }
}

// 12. Admin Dashboard
function renderAdminDashboard() {
    const totalWordsInDb = Object.values(VOCABULARY).reduce((acc, cur) => acc + cur.length, 0);

    const elTotalUsers = document.getElementById('adm-total-users');
    const elTodayActive = document.getElementById('adm-today-active');
    const elDbWords = document.getElementById('adm-db-words');
    const elTotalLearned = document.getElementById('adm-total-learned');
    const elTotalTests = document.getElementById('adm-total-tests-db');
    const elTotalRevenue = document.getElementById('adm-total-revenue');

    if (elTotalUsers) elTotalUsers.textContent = "1,420";
    if (elTodayActive) elTodayActive.textContent = "384";
    if (elDbWords) elDbWords.textContent = `${totalWordsInDb}`;
    if (elTotalLearned) elTotalLearned.textContent = `${userStats.learnedWords.length + 8450}`;
    if (elTotalTests) elTotalTests.textContent = `${userStats.totalTests + 3210}`;
    if (elTotalRevenue) elTotalRevenue.textContent = "$1,890";
}

// 13. Graceful Remote Sync / Fallback
async function fetchLiveStatsFromPostgres() {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    try {
        const response = await fetch(`https://api.f0289.55fh.xyz/api/user-stats?user_id=${tg_user_id}`, {
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) throw new Error("Status " + response.status);
        const result = await response.json();

        if (result && result.status === "success" && result.data) {
            const userData = result.data;
            if (userData.first_name) {
                tg_user_name = userData.first_name;
                initTelegramContext();
            }
        }
    } catch (error) {
        // Safe offline mode fallback without throwing uncaught errors
        console.info("Lokal rejimda ishlamoqda (remote API unavailable or timeout)");
    }
}

// 14. Event Listeners Setup
function setupEventListeners() {
    // Bottom Navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetId = item.getAttribute('data-target');
            if (targetId) switchSection(targetId);
        });
    });

    // Version badge opens admin
    const versionTrigger = document.getElementById('version-trigger');
    if (versionTrigger) {
        versionTrigger.addEventListener('click', () => {
            switchSection('sec-admin');
            showToast("Admin boshqaruv paneli ochildi ⚙️", "info");
        });
    }

    // Admin close button
    const closeAdminBtn = document.getElementById('btn-close-admin');
    if (closeAdminBtn) {
        closeAdminBtn.addEventListener('click', () => {
            switchSection('sec-words');
        });
    }

    // Level buttons in Section 1
    const levelCards = document.querySelectorAll('.level-card');
    levelCards.forEach(card => {
        card.addEventListener('click', () => {
            const level = card.getAttribute('data-level');
            if (card.classList.contains('locked')) {
                showToast(`${level} darajasi keyingi bosqichda ochiladi 🔒`, "info");
            } else {
                selectLevel(level);
            }
        });
    });

    // Word search filter input
    const searchInput = document.getElementById('word-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            wordSearchQuery = e.target.value.trim();
            renderWordsList();
        });
    }

    // Test next question button
    const nextBtn = document.getElementById('btn-next-question');
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentQuestionIndex++;
            selectedOptionIndex = null;
            renderCurrentQuestion();
        });
    }
}

// 15. DOM Content Loaded
document.addEventListener("DOMContentLoaded", function() {
    initTelegramContext();
    setupEventListeners();
    renderWordsList();
    renderStatistics();
    fetchLiveStatsFromPostgres();
});
