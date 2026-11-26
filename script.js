let welcomeTimer = null;
let loveTimer = null;

function replayLoveAnimations() {
    const loveSplash = document.getElementById('love-splash');
    loveSplash.querySelectorAll('.love-text-side, .love-greeting-title, .love-greeting-sub, .love-heart, .love-orbit-ring, .love-heart-pulse, .mini-heart').forEach(el => {
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
    });
}

function playWelcomeSplash(autoHideMs = 0, includeLoveFirst = false) {
    if (welcomeTimer) clearTimeout(welcomeTimer);
    if (loveTimer) clearTimeout(loveTimer);

    const splash = document.getElementById('welcome-splash');
    const loveSplash = document.getElementById('love-splash');
    const title = splash.querySelector('.welcome-title');

    title.style.animation = 'none';
    void title.offsetWidth;
    title.style.animation = 'welcomePop 0.95s ease forwards';

    splash.classList.remove('hide');
    splash.classList.remove('show-splash');

    if (includeLoveFirst) {
        loveSplash.classList.remove('hidden-completely', 'hide');
        replayLoveAnimations();

        loveTimer = setTimeout(() => {
            loveSplash.classList.add('hide');
            splash.classList.add('show-splash');

            setTimeout(() => {
                loveSplash.classList.add('hidden-completely');
            }, 550);

            if (autoHideMs > 0) {
                welcomeTimer = setTimeout(() => {
                    hideWelcomeSplash();
                }, autoHideMs);
            }
        }, 2800);
    } else {
        loveSplash.classList.add('hidden-completely', 'hide');
        splash.classList.add('show-splash');

        if (autoHideMs > 0) {
            welcomeTimer = setTimeout(() => {
                hideWelcomeSplash();
            }, autoHideMs);
        }
    }
}

function hideWelcomeSplash() {
    if (welcomeTimer) clearTimeout(welcomeTimer);
    if (loveTimer) clearTimeout(loveTimer);
    const loveSplash = document.getElementById('love-splash');
    loveSplash.classList.add('hide', 'hidden-completely');

    const splash = document.getElementById('welcome-splash');
    splash.classList.add('hide');
    setTimeout(() => {
        splash.classList.remove('show-splash');
    }, 550);
}

function openLoginFromWelcome() {
    document.getElementById('auth-page').style.display = 'flex';
    setAuthPanel('login');
    hideWelcomeSplash();
}

playWelcomeSplash(0, true);

function goToWelcomeAnimation() {
    playWelcomeSplash(0, true);
}

function goToLoginPage() {
    hideWelcomeSplash();
    const shell = document.getElementById('app-shell');
    shell.style.display = 'none';

    document.getElementById('auth-page').style.display = 'flex';
    setAuthPanel('login');
}

function logoutToWelcomeAnimation() {
    const shell = document.getElementById('app-shell');
    shell.style.display = 'none';
    document.getElementById('auth-page').style.display = 'flex';
    document.getElementById('loginForm').reset();
    document.getElementById('loginMsg').innerText = '';
    setAuthPanel('login');
    playWelcomeSplash(0, true);
}

let currentAuthMode = 'login';

function setAuthPanel(mode) {
    currentAuthMode = mode;
    const container = document.getElementById('slidingAuthCard');
    const title = document.getElementById('overlayTitle');
    const sub = document.getElementById('overlaySub');
    const btn = document.getElementById('overlayBtn');

    document.getElementById('regMsg').innerText = '';
    document.getElementById('loginMsg').innerText = '';

    if (mode === 'login') {
        container.classList.add('login-active');
        title.innerText = 'Hello, Welcome!';
        sub.innerText = "Don't have an account?";
        btn.innerText = 'Register';
    } else {
        container.classList.remove('login-active');
        title.innerText = 'Welcome Back!';
        sub.innerText = 'Already have an account?';
        btn.innerText = 'Login';
    }
}

function toggleSlidingAuth() {
    setAuthPanel(currentAuthMode === 'register' ? 'login' : 'register');
}

const USER_DB_KEY = 'eduProMultiUsers_v4';
let userDb = JSON.parse(localStorage.getItem(USER_DB_KEY));

if (!Array.isArray(userDb)) {
    userDb = [];
    localStorage.setItem(USER_DB_KEY, JSON.stringify(userDb));
}

function saveUserDb() {
    localStorage.setItem(USER_DB_KEY, JSON.stringify(userDb));
}

function openMainSystem(targetTab = 'landing') {
    document.getElementById('auth-page').style.display = 'none';
    const shell = document.getElementById('app-shell');
    shell.style.display = 'flex';
    switchTab(targetTab);
}

function handleRegister(event) {
    event.preventDefault();
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const msg = document.getElementById('regMsg');

    if (password !== confirmPassword) {
        msg.style.color = '#f87171';
        msg.innerText = 'Password and Confirm Password do not match!';
        return;
    }

    const existingIdx = userDb.findIndex(u =>
        u.username.toLowerCase() === username.toLowerCase() ||
        u.email.toLowerCase() === email.toLowerCase()
    );

    if (existingIdx !== -1) {
        userDb[existingIdx] = { username, email, password, provider: 'Standard' };
    } else {
        userDb.push({ username, email, password, provider: 'Standard' });
    }

    saveUserDb();
    document.getElementById('registerForm').reset();
    msg.style.color = '#4ade80';
    msg.innerText = 'Account saved! Opening Home Page...';

    setTimeout(() => {
        msg.innerText = '';
        openMainSystem('landing');
    }, 350);
}

function handleLogin(event) {
    event.preventDefault();
    const rawIdentifier = document.getElementById('loginIdentifier').value.trim();
    const password = document.getElementById('loginPassword').value;
    const msg = document.getElementById('loginMsg');

    if (!rawIdentifier || !password) {
        msg.style.color = '#f87171';
        msg.innerText = 'Please enter a Name/Email and Password.';
        return;
    }

    const identifierLower = rawIdentifier.toLowerCase();
    const existingIdx = userDb.findIndex(u =>
        u.username.toLowerCase() === identifierLower || u.email.toLowerCase() === identifierLower
    );

    if (existingIdx !== -1) {
        userDb[existingIdx].password = password;
    } else {
        userDb.push({
            username: rawIdentifier,
            email: rawIdentifier.includes('@') ? rawIdentifier : `${identifierLower.replace(/\s+/g, '')}@educationpro.edu`,
            password: password,
            provider: 'Direct'
        });
    }

    saveUserDb();
    msg.innerText = '';
    openMainSystem('landing');
}

function openAppleLoginModal() {
    document.getElementById('appleAuthForm').reset();
    document.getElementById('appleMsg').innerText = '';
    document.getElementById('appleAuthModal').style.display = 'flex';
}

function closeAppleLoginModal() {
    document.getElementById('appleAuthModal').style.display = 'none';
}

function handleAppleSignIn(event) {
    event.preventDefault();
    const name = document.getElementById('appleName').value.trim();
    const email = document.getElementById('appleEmail').value.trim();
    const password = document.getElementById('applePassword').value;

    const existingIdx = userDb.findIndex(u =>
        u.username.toLowerCase() === name.toLowerCase() ||
        u.email.toLowerCase() === email.toLowerCase()
    );

    if (existingIdx !== -1) {
        userDb[existingIdx].password = password;
    } else {
        userDb.push({
            username: name,
            email: email,
            password: password,
            provider: 'Apple'
        });
    }

    saveUserDb();
    closeAppleLoginModal();
    openMainSystem('landing');
}

function prepareSocialAuth(provider, sourcePanel) {
    setAuthPanel('login');
    const msg = document.getElementById('loginMsg');
    msg.style.color = '#38bdf8';
    msg.innerText = `${provider} (${sourcePanel}) selected. Enter any Name and Password above and click Login.`;
}

function openForgotModal() {
    document.getElementById('resetMsg').innerText = '';
    document.getElementById('forgotForm').reset();
    document.getElementById('forgotModal').style.display = 'flex';
}

function closeForgotModal() {
    document.getElementById('forgotModal').style.display = 'none';
}

function handleResetPassword(event) {
    event.preventDefault();
    const rawIdentifier = document.getElementById('resetIdentifier').value.trim();
    const identifier = rawIdentifier.toLowerCase();
    const newPass = document.getElementById('resetNewPassword').value;
    const confirmPass = document.getElementById('resetConfirmPassword').value;
    const msg = document.getElementById('resetMsg');

    if (newPass !== confirmPass) {
        msg.style.color = '#f87171';
        msg.innerText = 'New Password and Confirm New Password do not match!';
        return;
    }

    const idx = userDb.findIndex(u =>
        u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier
    );

    if (idx !== -1) {
        userDb[idx].password = newPass;
    } else {
        userDb.push({
            username: rawIdentifier,
            email: rawIdentifier.includes('@') ? rawIdentifier : `${identifier.replace(/\s+/g, '')}@educationpro.edu`,
            password: newPass,
            provider: 'Reset'
        });
    }

    saveUserDb();
    msg.style.color = '#4ade80';
    msg.innerText = `Password saved for "${rawIdentifier}"! You can now Login with it.`;

    setTimeout(() => {
        closeForgotModal();
        setAuthPanel('login');
        document.getElementById('loginIdentifier').value = rawIdentifier;
    }, 700);
}

function switchTab(tabName) {
    document.querySelectorAll('section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-menu li').forEach(li => li.classList.remove('active'));

    document.getElementById('tab-' + tabName).classList.add('active');
    document.getElementById('btn-' + tabName).classList.add('active');

    if (tabName === 'dashboard' || tabName === 'overview' || tabName === 'attendance' || tabName === 'teachers' || tabName === 'staff') {
        refreshLiveMetrics();
    }
}

const studentTableBody = document.getElementById('student-table-body');
const attendanceTableBody = document.getElementById('attendance-table-body');
const daySelect = document.getElementById('attendance-day-select');
const teacherDaySelect = document.getElementById('teacher-attendance-day-select');
const teacherAttendanceTableBody = document.getElementById('teacher-attendance-table-body');
const studentClassFilter = document.getElementById('studentClassFilter');
const attendanceClassSelect = document.getElementById('attendanceClassSelect');

const classNamesPool = {
    "Class 6": ["Rahim Ahmed", "Fatima Akter", "Karim Hossain", "Sadia Islam", "Zahir Raihan", "Ayesha Siddika", "Imran Khan", "Tania Sultana", "Sakib Al Hasan", "Mehzabien Chowdhury", "Rashed Khan", "Nusrat Jahan", "Najmul Hossain", "Mim Akter", "Ripon Mia", "Puja Rani", "Shakil Ahmed", "Sohana Parveen", "Johnny Walker", "Farhana Yasmin", "Tanvir Hasan", "Nipa Roy", "Jubayer Ahmed", "Sumaiya Akter", "Arman Ali", "Bristi Rani", "Rakibul Islam", "Moumita Sen", "Sabbir Hossain", "Tasnim Zerin", "Al-Amin Sheikh", "Mehedi Hasan", "Sabrina Sultana", "Fahim Faisal", "Lamia Islam", "Joyanta Das", "Nayeem Uddin", "Sharmin Akter", "Jewel Rana", "Priya Das", "Rony Ahmed", "Jannatul Ferdous", "Habibur Rahman", "Afroza Khanom", "Ashraful Alam", "Mst. Rina", "Nazmul Huda", "Salma Akter", "Biplob Kumar", "Roksana Parvin", "Monir Hossain", "Poly Rani", "Delwar Hossain", "Sonia Akter", "Sharif Uddin", "Mitu Rani", "Rashedul Islam", "Farida Yasmin", "Shohag Mia", "Amena Begum", "Hasan Ali", "Sultana Razia", "Sohel Rana", "Nargis Akter", "Jahidul Islam", "Rozina Akter", "Kamal Hossain", "Taslima Begum", "Belal Hossain", "Nasrin Sultana"],
    "Class 7": ["Arifur Rahman", "Sharmin Sultana", "Mahmudul Hasan", "Tasnim Tabassum", "Robiul Islam", "Moushumi Akter", "Nazmul Haque", "Sadia Afrin", "Kamrul Islam", "Anika Tasnim", "Golam Rabbani", "Farzana Mimi", "Moniruzzaman", "Nusrat Tisha", "Shafiqul Islam", "Ritu Rani", "Anisur Rahman", "Popy Akter", "Mizanur Rahman", "Sharmin Jahan", "Sohel Rana", "Jannatun Nayeem", "Alamin Hossain", "Sraboni Das", "Babul Miah", "Nipa Moni", "Jahangir Alam", "Shathi Akter", "Liton Kumar", "Beauty Rani", "Shah Alam", "Tamanna Akter", "Foysal Ahmed", "Mehzabin Nisha", "Imtiaz Ahmed", "Sabina Yasmin", "Nasir Uddin", "Tania Khatun", "Selim Reza", "Mitu Akter", "Rafiqul Islam", "Sumona Akter", "Rubel Miah", "Bristy Khatun", "Ashikur Rahman", "Farhana Islam", "Tarek Monwar", "Sonia Parvin", "Mamunur Rashid", "Rokeya Begum"],
    "Class 8": ["Tanvir Mahmud", "Nusrat Mim", "Rakib Hasan", "Priya Rani", "Saiful Islam", "Taslima Akter", "Farid Ahmed", "Sumi Khatun", "Mehedi Rana", "Anju Ara", "Parvej Mosharrof", "Beauty Akter", "Shahidul Islam", "Rina Parvin", "Nazrul Islam", "Mst. Lima", "Monirul Islam", "Shirin Akter", "Alamgir Hossain", "Khadija Begum", "Jashim Uddin", "Kohinoor Akter", "Zillur Rahman", "Shahanaz Parvin", "Firoz Ahmed", "Salma Khatun", "Billal Hossain", "Rokeya Akter", "Mamun Mia", "Fahmida Yeasmin", "Shorif Uddin", "Nazma Begum", "Rashedul Islam", "Parvin Akter", "Moklesur Rahman", "Hosne Ara", "Belal Hossain", "Nilufa Yeasmin", "Liton Mia", "Sultana Begum", "Sohel Miah", "Jahanara Begum", "Monir Hossain", "Rasheda Begum", "Jahangir Hossain", "Mst. Asma", "Delwar Hossain", "Fatema Begum", "Shaheen Alam", "Ayesha Akter"],
    "Class 9": ["Mahfuzur Rahman", "Sabrina Sultana", "Nazmul Huda", "Jannatul Ferdous", "Shahriar Hossain", "Mst. Sharmin", "Ashraful Islam", "Umme Habiba", "Zubair Ahmed", "Farhana Yasmin", "Mahbub Alam", "Mst. Ripa", "Tariqul Islam", "Taslima Khatun", "Anwar Hossain", "Salma Begum", "Rashed Khan", "Nusrat Jahan", "Imran Hossain", "Sohana Parvin", "Habibur Rahman", "Afroza Khanom", "Rakibul Islam", "Moumita Sen", "Sabbir Hossain", "Tasnim Zerin", "Al-Amin Sheikh", "Mehedi Hasan", "Fahim Faisal", "Lamia Islam", "Joyanta Das", "Nayeem Uddin", "Sharmin Akter", "Jewel Rana", "Priya Das", "Rony Ahmed", "Hasan Ali", "Sultana Razia", "Sohel Rana", "Nargis Akter", "Jahidul Islam", "Rozina Akter", "Kamal Hossain", "Taslima Begum", "Belal Hossain", "Nasrin Sultana", "Monir Hossain", "Poly Rani", "Delwar Hossain", "Sonia Akter"],
    "Class 10": ["Shah Alam", "Tamanna Akter", "Foysal Ahmed", "Mehzabin Nisha", "Imtiaz Ahmed", "Sabina Yasmin", "Nasir Uddin", "Tania Khatun", "Selim Reza", "Mitu Akter", "Rafiqul Islam", "Sumona Akter", "Rubel Miah", "Bristy Khatun", "Ashikur Rahman", "Farhana Islam", "Tarek Monwar", "Sonia Parvin", "Mamunur Rashid", "Rokeya Begum", "Tanvir Mahmud", "Nusrat Mim", "Rakib Hasan", "Priya Rani", "Saiful Islam", "Taslima Akter", "Farid Ahmed", "Sumi Khatun", "Mehedi Rana", "Anju Ara", "Parvej Mosharrof", "Beauty Akter", "Shahidul Islam", "Rina Parvin", "Nazrul Islam", "Mst. Lima", "Monirul Islam", "Shirin Akter", "Alamgir Hossain", "Khadija Begum", "Jashim Uddin", "Kohinoor Akter", "Zillur Rahman", "Shahanaz Parvin", "Firoz Ahmed", "Salma Khatun", "Billal Hossain", "Rokeya Akter", "Mamun Mia", "Fahmida Yeasmin"]
};

const teacherNamesPool = [
    "Dr. Tariqul Islam", "Prof. Shirin Akter", "Md. Habibur Rahman", "Farhana Yasmin", "Kamrul Hasan",
    "Nusrat Jahan", "Sajjad Hossain", "Taslima Begum", "Mizanur Rahman", "Rubina Akter",
    "Ashraful Alam", "Sabina Yasmin", "Zahidul Karim", "Moushumi Khatun", "Anisur Rahman",
    "Rehana Parvin", "Golam Kibria", "Sharmin Sultana", "Firoz Mahmud", "Salma Khatun",
    "Nazmul Huda", "Laila Anjum", "Saiful Azam", "Rumana Akter", "Mahbubur Rashid",
    "Dilruba Yasmin", "Enamul Haque", "Shamima Nasrin", "Abul Kalam", "Jannatul Ferdous"
];

const staffNamesPool = [
    "Rafiqul Islam", "Nasrin Akter", "Shahin Alam", "Sumon Mia", "Parvin Sultana",
    "Delwar Hossain", "Roksana Begum", "Belal Uddin", "Mitu Khatun", "Sohel Mahmud",
    "Poly Akter", "Jashim Uddin", "Sonia Parvin", "Babul Akter", "Rina Khatun",
    "Monirul Haque", "Tania Akter", "Litonsaha Roy", "Shathi Begum", "Alamgir Kabir",
    "Nipa Akter", "Harunur Rashid", "Khaleda Yasmin", "Rashedul Karim", "Popy Khatun",
    "Zillur Rahman", "Beauty Akter", "Moklesur Rahman", "Salma Parvin", "Kawsar Ahmed",
    "Shahanaz Akter", "Nurul Amin", "Rozina Begum", "Shohag Hossain", "Afroza Akter",
    "Kamal Uddin", "Nargis Sultana", "Foysal Karim", "Hasina Begum", "Ripon Chandra",
    "Mina Khatun", "Anwarul Islam", "Sultana Akter", "Jewel Mia", "Lipa Rani",
    "Farid Uddin", "Rima Akter", "Sabbir Ahmed", "Sharmin Khatun", "Tarek Aziz",
    "Dipa Das", "Milon Hossain", "Laboni Akter", "Rony Chowdhury", "Tumpa Rani",
    "Khokon Mia", "Bithi Akter", "Sajibul Islam", "Popi Rani", "Nayeem Islam",
    "Rupa Khatun", "Arif Hossain", "Jharna Begum", "Mamunur Islam", "Champa Akter"
];

const teacherSubjects = [
    "Mathematics", "English Literature", "Physics", "Chemistry", "Biology",
    "Bangla", "ICT & Computer", "History & Civics", "Geography", "Higher Math"
];

const staffRoles = [
    "Accounts Officer", "Office Assistant", "Lab Assistant", "Library Staff",
    "Admission Desk", "IT Support", "Security & Campus"
];

let facultyList = teacherNamesPool.map((name, idx) => ({
    id: `TCH-${101 + idx}`,
    name,
    roleType: 'Teacher',
    dept: teacherSubjects[idx % teacherSubjects.length],
    attendanceRecords: new Array(30).fill(true)
}));

let adminStaffList = staffNamesPool.map((name, idx) => ({
    id: `STF-${201 + idx}`,
    name,
    roleType: 'Staff',
    dept: staffRoles[idx % staffRoles.length]
}));

let studentsData = [];
let submittedAttendanceRecords = [];
let globalUniqueId = 1;

/* Trading-style Live Up/Down state */
const BASE_FEE_PER_STUDENT = 1667;
let liveFeeDelta = 0;
let lastFeeValue = null;
let lastAttRate = null;
let lastStudentCount = null;
let lastStaffCount = null;
let liveTickCounter = 0;

let recentActivities = [
    { text: "Education Pro live counters active: 30 Teachers, 65 Staff & 30-day attendance.", time: "Today" },
    { text: "Trading-style live up/down feed enabled on Monthly Fee Collection & 30-day counts.", time: "Live Feed" }
];

function logActivity(text) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    recentActivities.unshift({ text, time: timeStr });
    if (recentActivities.length > 8) {
        recentActivities = recentActivities.slice(0, 8);
    }
}

for (let d = 1; d <= 30; d++) {
    const opt = document.createElement('option');
    opt.value = d;
    opt.innerText = "Day " + d;
    daySelect.appendChild(opt);

    const tOpt = document.createElement('option');
    tOpt.value = d;
    tOpt.innerText = "Day " + d;
    teacherDaySelect.appendChild(tOpt);
}

const todayIso = new Date().toISOString().split('T')[0];
document.getElementById('attendance-date').value = todayIso;
document.getElementById('teacher-attendance-date').value = todayIso;

Object.keys(classNamesPool).forEach(cls => {
    classNamesPool[cls].forEach((name, idx) => {
        studentsData.push({
            uniqueId: globalUniqueId,
            roll: idx + 1,
            name,
            cls,
            phone: "+880 17" + Math.floor(10000000 + Math.random() * 90000000),
            address: "Dhaka, Bangladesh - Holding No: " + globalUniqueId,
            gpa: (3.5 + Math.random() * 1.5).toFixed(2),
            attendanceRecords: new Array(30).fill(true)
        });
        globalUniqueId++;
    });
});

function getSelectedDayIndex() {
    const parsed = parseInt(daySelect.value, 10);
    return Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(29, parsed - 1));
}

function getSelectedTeacherDayIndex() {
    const parsed = parseInt(teacherDaySelect.value, 10);
    return Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(29, parsed - 1));
}

function calculateDailyAttendanceStats(dayIndex) {
    const totalStudents = studentsData.length;
    let presentCount = 0;
    studentsData.forEach(s => {
        if (s.attendanceRecords[dayIndex]) presentCount++;
    });
    const absentCount = totalStudents - presentCount;
    const rateNum = totalStudents > 0 ? (presentCount / totalStudents) * 100 : 0;
    const rate = rateNum.toFixed(1);
    const dayFee = Math.max(0, Math.round(presentCount * BASE_FEE_PER_STUDENT + (dayIndex === getSelectedDayIndex() ? liveFeeDelta : 0)));
    return { totalStudents, presentCount, absentCount, rate, rateNum, dayFee };
}

function getTotalMonthlyFeeLive() {
    const baseTotal = studentsData.length * BASE_FEE_PER_STUDENT;
    return Math.max(0, baseTotal + liveFeeDelta);
}

function applyFlashClass(el, direction) {
    if (!el) return;
    el.classList.remove('flash-up', 'flash-down');
    void el.offsetWidth;
    if (direction === 'up') el.classList.add('flash-up');
    else if (direction === 'down') el.classList.add('flash-down');
}

function nudgeLiveCollection(amount) {
    liveFeeDelta += amount;
    logActivity(`Collection ${amount >= 0 ? '▲ UP' : '▼ DOWN'} by ${amount >= 0 ? '+$' + amount : '-$' + Math.abs(amount)}.`);
    refreshLiveMetrics(true);
}

function resetLiveCollectionDelta() {
    liveFeeDelta = 0;
    logActivity("Collection counter reset to exact student enrollment base.");
    refreshLiveMetrics(true);
}

function openLiveCollectionModal() {
    renderLiveCollectionModalContent();
    document.getElementById('liveCollectionModal').style.display = 'flex';
}

function closeLiveCollectionModal() {
    document.getElementById('liveCollectionModal').style.display = 'none';
}

function renderLiveCollectionModalContent() {
    const dayIdx = getSelectedDayIndex();
    const dayNum = dayIdx + 1;
    const daily = calculateDailyAttendanceStats(dayIdx);
    const totalFee = getTotalMonthlyFeeLive();

    let cumulative30Fee = 0;
    let cumulative30Present = 0;
    const rowsHtml = [];

    for (let d = 0; d < 30; d++) {
        const st = calculateDailyAttendanceStats(d);
        cumulative30Fee += st.dayFee;
        cumulative30Present += st.presentCount;

        const isUp = st.rateNum >= 99.5;
        const badgeClass = isUp ? 'trade-up' : 'trade-down';
        const arrow = isUp ? '▲' : '▼';

        rowsHtml.push(`
            <div class="detail-list-item" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; ${d === dayIdx ? 'border-color:#38bdf8; background:#1e293b;' : ''}">
                <div>
                    <strong>Day ${d + 1}</strong> — ${st.presentCount}/${st.totalStudents} Present (${st.rate}%)
                </div>
                <div>
                    <strong>$${st.dayFee.toLocaleString('en-US')}</strong>
                    <span class="trade-pill ${badgeClass}">${arrow} ${st.rate}%</span>
                </div>
            </div>
        `);
    }

    document.getElementById('modalLiveFeeAmount').innerText = `$${totalFee.toLocaleString('en-US')}`;
    const deltaSign = liveFeeDelta >= 0 ? '▲ +$' : '▼ -$';
    document.getElementById('modalLiveFeeDelta').innerText = `${deltaSign}${Math.abs(liveFeeDelta).toLocaleString('en-US')} live adjustment`;
    document.getElementById('modalLiveFeeDelta').style.color = liveFeeDelta >= 0 ? '#4ade80' : '#f87171';

    document.getElementById('modal30DayCumulativeFee').innerText = `$${cumulative30Fee.toLocaleString('en-US')}`;
    document.getElementById('modal30DayTotalAttCount').innerText = `${cumulative30Present.toLocaleString('en-US')} Present Slots (30 Days)`;

    document.getElementById('modalActiveDayFee').innerText = `$${daily.dayFee.toLocaleString('en-US')}`;
    document.getElementById('modalActiveDayLabel').innerText = `Day ${dayNum} • ${daily.rate}% Rate`;

    const modalBadge = document.getElementById('modalCollectionDirectionBadge');
    modalBadge.className = `trade-pill ${liveFeeDelta >= 0 ? 'trade-up' : 'trade-down'}`;
    modalBadge.innerText = liveFeeDelta >= 0 ? `▲ +$${liveFeeDelta.toLocaleString('en-US')}` : `▼ -$${Math.abs(liveFeeDelta).toLocaleString('en-US')}`;

    document.getElementById('modal30DayCollectionList').innerHTML = rowsHtml.join('');
}

function selectDayFromGrid(dayNumber) {
    daySelect.value = String(dayNumber);
    teacherDaySelect.value = String(dayNumber);
    loadAttendanceTable();
    loadTeacherAttendanceTable();
    refreshLiveMetrics(true);
}

function onTeacherDayChange() {
    loadTeacherAttendanceTable();
    refreshLiveMetrics(true);
}

function loadTeacherAttendanceTable() {
    const dayIdx = getSelectedTeacherDayIndex();
    teacherAttendanceTableBody.innerHTML = '';

    facultyList.forEach((teacher, idx) => {
        if (!Array.isArray(teacher.attendanceRecords) || teacher.attendanceRecords.length !== 30) {
            teacher.attendanceRecords = new Array(30).fill(true);
        }
        const isPresent = teacher.attendanceRecords[dayIdx];
        const totalPresent = teacher.attendanceRecords.filter(Boolean).length;

        teacherAttendanceTableBody.innerHTML += `<tr>
            <td>${idx + 1}</td>
            <td><strong>${teacher.name}</strong><br><small style="color:#38bdf8; font-weight:700;">${teacher.id}</small></td>
            <td>${teacher.dept}</td>
            <td>
                <label style="color:#4ade80;font-weight:bold;cursor:pointer;margin-right:14px;">
                    <input type="radio" name="tch_att_${teacher.id}" ${isPresent ? 'checked' : ''} onchange="updateTeacherAttendanceStatus('${teacher.id}', true)"> Present
                </label>
                <label style="color:#f87171;font-weight:bold;cursor:pointer;">
                    <input type="radio" name="tch_att_${teacher.id}" ${!isPresent ? 'checked' : ''} onchange="updateTeacherAttendanceStatus('${teacher.id}', false)"> Absent
                </label>
            </td>
            <td id="tch_total_present_${teacher.id}" style="font-weight:700;">${totalPresent} / 30</td>
        </tr>`;
    });
}

function updateTeacherAttendanceStatus(teacherId, isPresent) {
    const teacher = facultyList.find(t => t.id === teacherId);
    if (!teacher) return;
    const dayIdx = getSelectedTeacherDayIndex();
    teacher.attendanceRecords[dayIdx] = isPresent;
    const totalPresent = teacher.attendanceRecords.filter(Boolean).length;
    const cell = document.getElementById(`tch_total_present_${teacherId}`);
    if (cell) cell.innerText = `${totalPresent} / 30`;
    refreshLiveMetrics(true);
}

function markAllTeachersPresent() {
    const dayIdx = getSelectedTeacherDayIndex();
    facultyList.forEach(teacher => {
        if (!Array.isArray(teacher.attendanceRecords) || teacher.attendanceRecords.length !== 30) {
            teacher.attendanceRecords = new Array(30).fill(true);
        }
        teacher.attendanceRecords[dayIdx] = true;
    });
    loadTeacherAttendanceTable();
    refreshLiveMetrics(true);
}

function submitTeacherAttendance() {
    const date = document.getElementById('teacher-attendance-date').value || todayIso;
    const day = parseInt(teacherDaySelect.value, 10) || 1;
    const dayIdx = day - 1;

    let presentCount = 0;
    let absentCount = 0;

    let csv = "data:text/csv;charset=utf-8,";
    csv += `Teacher Attendance Report - Date: ${date} (Day ${day})\n`;
    csv += "Sl,Teacher ID,Name,Department,Status,Total Present (Out of 30)\n";

    facultyList.forEach((t, idx) => {
        const isPresent = Boolean(t.attendanceRecords[dayIdx]);
        const status = isPresent ? 'Present' : 'Absent';
        if (isPresent) presentCount++;
        else absentCount++;
        const totalPresent = t.attendanceRecords.filter(Boolean).length;
        csv += `${idx + 1},${t.id},"${t.name}","${t.dept}",${status},${totalPresent}\n`;
    });

    logActivity(`Saved Teacher Day ${day} attendance (${presentCount} Present, ${absentCount} Absent).`);
    refreshLiveMetrics(true);

    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `teachers_attendance_day_${day}_${date}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    alert(`Day ${day} Teacher attendance saved & downloaded (${presentCount} Present, ${absentCount} Absent).`);
}

function updateClassFilterLabels() {
    const classes = ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10"];
    const icons = {
        "Class 6": "📘",
        "Class 7": "📗",
        "Class 8": "📙",
        "Class 9": "📕",
        "Class 10": "📓"
    };

    const currentStudentFilter = studentClassFilter.value;
    const currentAttClass = attendanceClassSelect.value;

    studentClassFilter.innerHTML = `<option value="all">📚 All Classes (${studentsData.length})</option>`;
    attendanceClassSelect.innerHTML = '';

    classes.forEach(cls => {
        const count = studentsData.filter(s => s.cls === cls).length;
        const sOpt = document.createElement('option');
        sOpt.value = cls;
        sOpt.textContent = `${icons[cls]} ${cls} (${count})`;
        studentClassFilter.appendChild(sOpt);

        const aOpt = document.createElement('option');
        aOpt.value = cls;
        aOpt.textContent = `${icons[cls]} ${cls} (${count})`;
        attendanceClassSelect.appendChild(aOpt);
    });

    studentClassFilter.value = currentStudentFilter;
    attendanceClassSelect.value = currentAttClass;
}

function renderTeachersDirectory() {
    const tDayIdx = getSelectedTeacherDayIndex();
    const tDayNum = tDayIdx + 1;
    const totalTeachers = facultyList.length;
    const presentTeachers = facultyList.filter(t => t.attendanceRecords && t.attendanceRecords[tDayIdx]).length;
    const absentTeachers = totalTeachers - presentTeachers;
    const tRate = totalTeachers > 0 ? ((presentTeachers / totalTeachers) * 100).toFixed(1) : "0.0";

    document.getElementById('sidebarTeacherCount').innerText = totalTeachers;
    document.getElementById('teachersSectionCount').innerText = totalTeachers;
    document.getElementById('teachersInfoCount').innerText = totalTeachers;
    document.getElementById('teacherLiveDayBadge').innerText = `Day ${tDayNum}`;
    document.getElementById('teacherTotalCountCard').innerText = totalTeachers;
    document.getElementById('teacherPresentCountCard').innerText = presentTeachers;
    document.getElementById('teacherAbsentCountCard').innerText = absentTeachers;
    document.getElementById('teacherAttendanceRateCard').innerText = `${tRate}% Attendance (Day ${tDayNum})`;

    const gridEl = document.getElementById('teachersDirectoryGrid');
    gridEl.innerHTML = facultyList.map((t, idx) => {
        const isPresent = Boolean(t.attendanceRecords && t.attendanceRecords[tDayIdx]);
        const totalPresent = Array.isArray(t.attendanceRecords) ? t.attendanceRecords.filter(Boolean).length : 0;
        return `
            <div class="card">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
                    <span class="role-icon-badge teacher-icon-badge">👨‍🏫</span>
                    <span style="font-size:12px; font-weight:700; color:${isPresent ? '#4ade80' : '#f87171'};">${isPresent ? '● Present' : '● Absent'} • ${t.id}</span>
                </div>
                <h3 style="font-size:17px; margin-top:2px;">${idx + 1}. ${t.name}</h3>
                <p style="font-size:13px; color:#94a3b8; margin-top:6px;"><strong>Subject / Dept:</strong> ${t.dept}</p>
                <p style="font-size:12.5px; color:#cbd5e1; font-weight:600; margin-top:4px;">30-Day Present: ${totalPresent} / 30</p>
            </div>
        `;
    }).join('');
}

function renderStaffDirectory() {
    document.getElementById('sidebarStaffCount').innerText = adminStaffList.length;
    document.getElementById('staffSectionCount').innerText = adminStaffList.length;
    document.getElementById('staffInfoCount').innerText = adminStaffList.length;

    const gridEl = document.getElementById('staffDirectoryGrid');
    gridEl.innerHTML = adminStaffList.map((st, idx) => `
        <div class="card">
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
                <span class="role-icon-badge staff-icon-badge">👔</span>
                <span style="font-size:12px; font-weight:700; color:#fbbf24;">${st.id}</span>
            </div>
            <h3 style="font-size:17px; margin-top:2px;">${idx + 1}. ${st.name}</h3>
            <p style="font-size:13px; color:#94a3b8; margin-top:6px;"><strong>Role / Dept:</strong> ${st.dept}</p>
        </div>
    `).join('');
}

function refreshLiveMetrics(forceFlash = false) {
    const classes = ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10"];
    const dayIdx = getSelectedDayIndex();
    const dayNum = dayIdx + 1;
    const daily = calculateDailyAttendanceStats(dayIdx);

    const teacherCount = facultyList.length;
    const staffCount = adminStaffList.length;
    const totalStaff = teacherCount + staffCount;
    const totalFee = getTotalMonthlyFeeLive();

    document.getElementById('dashboardActiveDayBadge').innerText = `Day ${dayNum}`;
    document.getElementById('dashboardTotalStudents').innerText = studentsData.length;
    document.getElementById('dashboardClassCountSub').innerText = `${classes.length} Active Classes • Live Count`;

    const studBadge = document.getElementById('studentTradeBadge');
    if (lastStudentCount !== null && studentsData.length !== lastStudentCount) {
        const up = studentsData.length > lastStudentCount;
        studBadge.className = `trade-pill ${up ? 'trade-up' : 'trade-down'}`;
        studBadge.innerText = `${up ? '▲' : '▼'} ${up ? '+' : ''}${studentsData.length - lastStudentCount}`;
        applyFlashClass(document.getElementById('cardStudentsBox'), up ? 'up' : 'down');
    }
    lastStudentCount = studentsData.length;

    document.getElementById('dashboardTotalStaff').innerText = totalStaff;
    document.getElementById('dashboardStaffBreakdownSub').innerText = `👔 ${staffCount} Staff (Click for staff names)`;

    const staffBadge = document.getElementById('staffTradeBadge');
    if (lastStaffCount !== null && totalStaff !== lastStaffCount) {
        const up = totalStaff > lastStaffCount;
        staffBadge.className = `trade-pill ${up ? 'trade-up' : 'trade-down'}`;
        staffBadge.innerText = `${up ? '▲' : '▼'} ${up ? '+' : ''}${totalStaff - lastStaffCount}`;
    }
    lastStaffCount = totalStaff;

    document.getElementById('dashboardDailyAttendanceRate').innerText = `${daily.rate}%`;
    document.getElementById('dashboardDailyAttendanceSub').innerText = `${daily.presentCount} Present / ${daily.absentCount} Absent (Day ${dayNum})`;

    const attBadge = document.getElementById('attTradeBadge');
    if (lastAttRate !== null && daily.rateNum !== lastAttRate) {
        const diff = (daily.rateNum - lastAttRate).toFixed(1);
        const up = daily.rateNum > lastAttRate;
        attBadge.className = `trade-pill ${up ? 'trade-up' : 'trade-down'}`;
        attBadge.innerText = `${up ? '▲ +' : '▼ '}${diff}%`;
        applyFlashClass(document.getElementById('cardAttendanceBox'), up ? 'up' : 'down');
    } else if (lastAttRate === null) {
        attBadge.className = 'trade-pill trade-up';
        attBadge.innerText = `▲ ${daily.rate}%`;
    }
    lastAttRate = daily.rateNum;

    document.getElementById('dashboardFeeCollection').innerText = `$${totalFee.toLocaleString('en-US')}`;
    const feeBadge = document.getElementById('feeTradeBadge');
    if (lastFeeValue !== null && totalFee !== lastFeeValue) {
        const diff = totalFee - lastFeeValue;
        const up = diff > 0;
        feeBadge.className = `trade-pill ${up ? 'trade-up' : 'trade-down'}`;
        feeBadge.innerText = `${up ? '▲ +$' : '▼ -$'}${Math.abs(diff).toLocaleString('en-US')}`;
        applyFlashClass(document.getElementById('cardFeeCollectionBox'), up ? 'up' : 'down');
    } else {
        feeBadge.className = `trade-pill ${liveFeeDelta >= 0 ? 'trade-up' : 'trade-down'}`;
        feeBadge.innerText = `${liveFeeDelta >= 0 ? '▲ +$' : '▼ -$'}${Math.abs(liveFeeDelta).toLocaleString('en-US')}`;
        if (forceFlash) applyFlashClass(document.getElementById('cardFeeCollectionBox'), liveFeeDelta >= 0 ? 'up' : 'down');
    }
    lastFeeValue = totalFee;

    let total30PresentSlots = 0;
    let total30PossibleSlots = studentsData.length * 30;
    for (let d = 0; d < 30; d++) {
        total30PresentSlots += calculateDailyAttendanceStats(d).presentCount;
    }
    const thirtyDayPct = total30PossibleSlots > 0 ? ((total30PresentSlots / total30PossibleSlots) * 100).toFixed(1) : "0.0";

    document.getElementById('tickerFeeText').innerHTML =
        `FEE COLLECTION: <span style="color:${liveFeeDelta >= 0 ? '#4ade80' : '#f87171'};">$${totalFee.toLocaleString('en-US')} ${liveFeeDelta >= 0 ? '▲' : '▼'}</span>`;
    document.getElementById('tickerAttText').innerText =
        `30D AUTO-COUNT: ${total30PresentSlots.toLocaleString('en-US')}/${total30PossibleSlots.toLocaleString('en-US')} (${thirtyDayPct}%)`;
    document.getElementById('tickerPulseText').innerText =
        `TICK #${liveTickCounter} • DAY ${dayNum} LIVE`;

    document.getElementById('overviewActiveDayBadge').innerText = `Day ${dayNum}`;
    document.getElementById('totalStudentsCount').innerText = studentsData.length;
    document.getElementById('overviewStudentDetail').innerText = `Click to view all ${studentsData.length} students`;

    const avgPerClass = classes.length > 0 ? (studentsData.length / classes.length).toFixed(1) : "0.0";
    document.getElementById('overviewActiveClasses').innerText = `${classes.length} Classes (6 to 10)`;
    document.getElementById('overviewClassAvgSize').innerText = `Avg ${avgPerClass} students / class`;

    document.getElementById('overviewAttendanceRate').innerText = `${daily.rate}%`;
    document.getElementById('overviewAttendanceCounts').innerText = `${daily.presentCount} Present • ${daily.absentCount} Absent (Day ${dayNum})`;

    document.getElementById('overviewTotalStaff').innerText = totalStaff;
    document.getElementById('overviewStaffDetail').innerText = `👔 ${staffCount} Staff (Click for staff names)`;

    renderTeachersDirectory();
    renderStaffDirectory();

    const selectedAttClass = attendanceClassSelect.value;
    const classStudents = studentsData.filter(s => s.cls === selectedAttClass);
    const classPresent = classStudents.filter(s => s.attendanceRecords[dayIdx]).length;
    const classAbsent = classStudents.length - classPresent;
    document.getElementById('liveDayAttendancePill').innerText =
        `Day ${dayNum} (${selectedAttClass}): ${classPresent} Present • ${classAbsent} Absent`;

    const thirtyGridEl = document.getElementById('thirtyDaysAutoGrid');
    thirtyGridEl.innerHTML = '';
    for (let d = 0; d < 30; d++) {
        const dStats = calculateDailyAttendanceStats(d);
        const isSelected = d === dayIdx ? 'selected-day' : '';
        thirtyGridEl.innerHTML += `
            <div class="day-count-tile ${isSelected}" onclick="selectDayFromGrid(${d + 1})">
                <div class="day-tile-title">Day ${d + 1}</div>
                <div class="day-tile-stat">${dStats.presentCount}/${dStats.totalStudents} P</div>
                <div class="day-tile-sub">${dStats.rate}% • ${dStats.absentCount} A</div>
                <div class="day-tile-fee">$${dStats.dayFee.toLocaleString('en-US')}</div>
            </div>
        `;
    }

    const breakdownEl = document.getElementById('classBreakdownList');
    document.getElementById('ratioDayLabel').innerText = `Day ${dayNum}`;
    breakdownEl.innerHTML = '';

    const classCounts = classes.map(cls => {
        const list = studentsData.filter(s => s.cls === cls);
        const cPresent = list.filter(st => st.attendanceRecords[dayIdx]).length;
        const pct = list.length > 0 ? Math.round((cPresent / list.length) * 100) : 0;

        breakdownEl.innerHTML += `
            <div class="class-stat-row">
                <div class="class-stat-meta">
                    <span>${cls} (${list.length} Students)</span>
                    <span>${cPresent}/${list.length} Present (${pct}%)</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill" style="width: ${pct}%;"></div>
                </div>
            </div>
        `;
        return list.length;
    });

    const barCanvas = document.getElementById('classEnrollmentChart');
    if (barCanvas && barCanvas.getContext) {
        const ctx = barCanvas.getContext('2d');
        ctx.clearRect(0, 0, barCanvas.width, barCanvas.height);

        const colors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];
        const maxVal = Math.max(...classCounts, 10);
        const barWidth = 42;
        const gap = 22;
        const startX = 28;
        const baseY = 165;
        const maxBarHeight = 120;

        ctx.strokeStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(16, baseY);
        ctx.lineTo(barCanvas.width - 14, baseY);
        ctx.stroke();

        classCounts.forEach((count, i) => {
            const h = Math.round((count / maxVal) * maxBarHeight);
            const x = startX + i * (barWidth + gap);
            const y = baseY - h;

            ctx.fillStyle = colors[i];
            ctx.fillRect(x, y, barWidth, h);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 12px Segoe UI, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(String(count), x + barWidth / 2, y - 6);

            ctx.fillStyle = '#cbd5e1';
            ctx.font = '11px Segoe UI, sans-serif';
            ctx.fillText(classes[i].replace('Class ', 'C'), x + barWidth / 2, baseY + 16);
        });
    }

    const donutCanvas = document.getElementById('attendanceRatioChart');
    if (donutCanvas && donutCanvas.getContext) {
        const dctx = donutCanvas.getContext('2d');
        dctx.clearRect(0, 0, donutCanvas.width, donutCanvas.height);

        const cx = donutCanvas.width / 2;
        const cy = donutCanvas.height / 2;
        const radius = 62;
        const total = Math.max(daily.totalStudents, 1);
        const presentAngle = (daily.presentCount / total) * Math.PI * 2;

        dctx.beginPath();
        dctx.moveTo(cx, cy);
        dctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + presentAngle);
        dctx.closePath();
        dctx.fillStyle = '#22c55e';
        dctx.fill();

        dctx.beginPath();
        dctx.moveTo(cx, cy);
        dctx.arc(cx, cy, radius, -Math.PI / 2 + presentAngle, Math.PI * 1.5);
        dctx.closePath();
        dctx.fillStyle = '#ef4444';
        dctx.fill();

        dctx.beginPath();
        dctx.arc(cx, cy, 34, 0, Math.PI * 2);
        dctx.fillStyle = '#111827';
        dctx.fill();

        dctx.fillStyle = '#f8fafc';
        dctx.font = 'bold 13px Segoe UI, sans-serif';
        dctx.textAlign = 'center';
        dctx.textBaseline = 'middle';
        dctx.fillText(`${daily.rate}%`, cx, cy);

        document.getElementById('ratioSummaryText').innerHTML =
            `<span style="color:#4ade80;">● Present: ${daily.presentCount}</span> &nbsp;|&nbsp; <span style="color:#f87171;">● Absent: ${daily.absentCount}</span>`;
    }

    const actList = document.getElementById('recentActivityList');
    actList.innerHTML = recentActivities.map(item => `
        <li class="activity-item">
            <span>${item.text}</span>
            <span class="activity-time">${item.time}</span>
        </li>
    `).join('');

    if (document.getElementById('liveCollectionModal').style.display === 'flex') {
        renderLiveCollectionModalContent();
    }
}

/* Automatic Trading-style Live Up/Down Pulse every 2.5 seconds */
setInterval(() => {
    liveTickCounter++;
    const stepOptions = [120, -90, 240, -150, 80, -60, 310, -110];
    const deltaStep = stepOptions[liveTickCounter % stepOptions.length];
    liveFeeDelta += deltaStep;
    refreshLiveMetrics(false);
}, 2500);

function onDayOrClassChange() {
    loadAttendanceTable();
    refreshLiveMetrics(true);
}

updateClassFilterLabels();
loadTeacherAttendanceTable();
refreshLiveMetrics(false);

function openStudentsOnlyModal() {
    document.getElementById('modalStudentTotalCount').innerText = studentsData.length;
    const listEl = document.getElementById('allStudentsOnlyList');
    listEl.innerHTML = studentsData.map((s, idx) => `
        <div class="detail-list-item">
            <strong>${idx + 1}. ${s.name}</strong> — <span style="color:#818cf8;">ID: #ST-10${s.uniqueId}</span>
        </div>
    `).join('');
    document.getElementById('allStudentsOnlyModal').style.display = 'flex';
}

function closeStudentsOnlyModal() {
    document.getElementById('allStudentsOnlyModal').style.display = 'none';
}

function openStaffDetailsModal() {
    document.getElementById('modalStaffTotalCount').innerText = adminStaffList.length;
    document.getElementById('modalStaffSummary').innerText =
        `Total Staff: ${adminStaffList.length}`;

    const listEl = document.getElementById('staffDetailsList');
    listEl.innerHTML = adminStaffList.map((member, idx) => `
        <div class="detail-list-item">
            <span class="role-icon-badge staff-icon-badge">👔</span>
            <strong>${idx + 1}. ${member.name}</strong>
            <span style="float:right; font-size:12px; font-weight:700; color:#fbbf24;">${member.id}</span><br>
            <small style="color:#94a3b8; margin-left:31px;">Staff • Role: ${member.dept}</small>
        </div>
    `).join('');
    document.getElementById('staffDetailsModal').style.display = 'flex';
}

function closeStaffDetailsModal() {
    document.getElementById('staffDetailsModal').style.display = 'none';
}

function renderStudentTable(list) {
    studentTableBody.innerHTML = '';
    list.forEach(student => {
        studentTableBody.innerHTML += `<tr>
            <td>${student.roll}</td>
            <td><a href="javascript:void(0)" onclick="showStudentDetails(${student.uniqueId})" style="color:#38bdf8;text-decoration:none;font-weight:bold;">${student.name}</a><br><small style="color:#94a3b8;">ID: #ST-10${student.uniqueId} | ${student.cls}</small></td>
            <td>${student.cls}</td>
            <td>${student.phone}</td>
            <td><button type="button" onclick="showStudentDetails(${student.uniqueId})" class="view-btn">View Profile</button></td>
        </tr>`;
    });
}
renderStudentTable(studentsData);

function filterStudents() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const cls = studentClassFilter.value;
    const filtered = studentsData.filter(s => {
        const matchClass = cls === 'all' || s.cls === cls;
        const matchText = s.name.toLowerCase().includes(search) || `#st-10${s.uniqueId}`.includes(search);
        return matchClass && matchText;
    });
    renderStudentTable(filtered);
}

function loadAttendanceTable() {
    const cls = attendanceClassSelect.value;
    const dayIdx = getSelectedDayIndex();
    attendanceTableBody.innerHTML = '';

    studentsData.filter(s => s.cls === cls).forEach(student => {
        const isPresent = student.attendanceRecords[dayIdx];
        const totalPresent = student.attendanceRecords.filter(Boolean).length;

        attendanceTableBody.innerHTML += `<tr>
            <td>${student.roll}</td>
            <td><strong>${student.name}</strong></td>
            <td>#ST-10${student.uniqueId}</td>
            <td>
                <label style="color:#4ade80;font-weight:bold;cursor:pointer;margin-right:14px;">
                    <input type="radio" name="att_${student.uniqueId}" ${isPresent ? 'checked' : ''} onchange="updateAttendanceStatus(${student.uniqueId}, true)"> Present
                </label>
                <label style="color:#f87171;font-weight:bold;cursor:pointer;">
                    <input type="radio" name="att_${student.uniqueId}" ${!isPresent ? 'checked' : ''} onchange="updateAttendanceStatus(${student.uniqueId}, false)"> Absent
                </label>
            </td>
            <td id="total_present_${student.uniqueId}">${totalPresent} / 30</td>
        </tr>`;
    });
}
loadAttendanceTable();

function updateAttendanceStatus(uniqueId, isPresent) {
    const student = studentsData.find(s => s.uniqueId === uniqueId);
    const dayIdx = getSelectedDayIndex();
    student.attendanceRecords[dayIdx] = isPresent;
    const totalPresent = student.attendanceRecords.filter(Boolean).length;
    document.getElementById(`total_present_${uniqueId}`).innerText = `${totalPresent} / 30`;
    refreshLiveMetrics(true);
}

function showStudentDetails(uniqueId) {
    const s = studentsData.find(item => item.uniqueId === uniqueId);
    const totalPresent = s.attendanceRecords.filter(Boolean).length;
    document.getElementById('modal-body').innerHTML = `
        <p><strong>Name:</strong> ${s.name}</p>
        <p><strong>Student ID:</strong> #ST-10${s.uniqueId}</p>
        <p><strong>Class:</strong> ${s.cls}</p>
        <p><strong>Roll:</strong> ${s.roll}</p>
        <p><strong>Mobile:</strong> ${s.phone}</p>
        <p><strong>Address:</strong> ${s.address}</p>
        <p><strong>GPA:</strong> ${s.gpa}</p>
        <p><strong>Total Present (30 Days):</strong> ${totalPresent} Days</p>
    `;
    document.getElementById('studentModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('studentModal').style.display = 'none';
}

function openAddModal() {
    document.getElementById('addStudentModal').style.display = 'flex';
}

function closeAddModal() {
    document.getElementById('addStudentModal').style.display = 'none';
}

function openAddStaffModal() {
    document.getElementById('addStaffForm').reset();
    document.getElementById('addStaffModal').style.display = 'flex';
}

function closeAddStaffModal() {
    document.getElementById('addStaffModal').style.display = 'none';
}

function addNewStaffMember(event) {
    event.preventDefault();
    const name = document.getElementById('staffName').value.trim();
    const roleType = document.getElementById('staffRoleType').value;
    const dept = document.getElementById('staffDept').value.trim();

    if (roleType === 'Teacher') {
        facultyList.push({
            id: `TCH-${101 + facultyList.length}`,
            name,
            roleType: 'Teacher',
            dept,
            attendanceRecords: new Array(30).fill(true)
        });
        loadTeacherAttendanceTable();
    } else {
        adminStaffList.push({ id: `STF-${201 + adminStaffList.length}`, name, roleType: 'Staff', dept });
    }

    logActivity(`Added ${roleType}: "${name}" (${dept}). Total: ${facultyList.length} Teachers & ${adminStaffList.length} Staff.`);
    closeAddStaffModal();
    refreshLiveMetrics(true);
    alert(`${name} added as ${roleType}!`);
}

function openRecordsModal() {
    renderRecordsList();
    document.getElementById('recordsModal').style.display = 'flex';
}

function closeRecordsModal() {
    document.getElementById('recordsModal').style.display = 'none';
}

function renderRecordsList() {
    const clsFilter = document.getElementById('recordClassFilter').value;
    const body = document.getElementById('records-body');
    body.innerHTML = '';

    const items = submittedAttendanceRecords.filter(r => clsFilter === 'all' || r.className === clsFilter);
    if (!items.length) {
        body.innerHTML = `<p style="color:#94a3b8;text-align:center;padding:18px;">No submitted attendance records yet.</p>`;
        return;
    }

    items.forEach(rec => {
        const presentNames = rec.students.filter(st => st.status === 'Present').map(st => st.name).join(', ') || 'None';
        const absentNames = rec.students.filter(st => st.status === 'Absent').map(st => st.name).join(', ') || 'None';

        body.innerHTML += `<div style="border:1px solid #283548;border-radius:8px;padding:14px;margin-bottom:12px;background:#131c31;">
            <h4 style="color:#f8fafc;margin-bottom:6px;">🏫 ${rec.className} — Day ${rec.day} (${rec.date})</h4>
            <p style="font-size:13px;color:#cbd5e1;">🟢 <strong>Present (${rec.presentCount}):</strong> ${presentNames}</p>
            <p style="font-size:13px;color:#cbd5e1;margin-top:4px;">🔴 <strong>Absent (${rec.absentCount}):</strong> ${absentNames}</p>
        </div>`;
    });
}

function addNewStudent(event) {
    event.preventDefault();
    const name = document.getElementById('newName').value.trim();
    const cls = document.getElementById('newClass').value;
    const phone = document.getElementById('newPhone').value.trim();
    const address = document.getElementById('newAddress').value.trim();
    const gpa = parseFloat(document.getElementById('newGpa').value).toFixed(2);
    const roll = studentsData.filter(s => s.cls === cls).length + 1;

    studentsData.push({
        uniqueId: globalUniqueId++,
        roll,
        name,
        cls,
        phone,
        address,
        gpa,
        attendanceRecords: new Array(30).fill(true)
    });

    logActivity(`Admitted new student "${name}" to ${cls} (Roll ${roll}). Total students: ${studentsData.length}.`);
    updateClassFilterLabels();
    filterStudents();
    loadAttendanceTable();
    refreshLiveMetrics(true);
    closeAddModal();
    document.getElementById('addStudentForm').reset();
    alert(`${name} added to ${cls}!`);
}

function submitAttendance() {
    const date = document.getElementById('attendance-date').value;
    const day = daySelect.value;
    const cls = attendanceClassSelect.value;
    const classStudents = studentsData.filter(s => s.cls === cls);

    let presentCount = 0;
    let absentCount = 0;
    const studentStatusList = [];

    let csv = "data:text/csv;charset=utf-8,";
    csv += `Attendance Report - ${cls} - Date: ${date} (Day ${day})\n`;
    csv += "Roll,Student ID,Name,Status,Total Present (Out of 30)\n";

    classStudents.forEach(st => {
        const isPresent = st.attendanceRecords[day - 1];
        const status = isPresent ? 'Present' : 'Absent';
        if (isPresent) presentCount++;
        else absentCount++;

        studentStatusList.push({ name: st.name, status });
        const totalPresent = st.attendanceRecords.filter(Boolean).length;
        csv += `${st.roll},#ST-10${st.uniqueId},"${st.name}",${status},${totalPresent}\n`;
    });

    submittedAttendanceRecords.unshift({
        className: cls,
        day,
        date,
        presentCount,
        absentCount,
        students: studentStatusList
    });

    logActivity(`Submitted & exported ${cls} Day ${day} attendance (${presentCount} Present, ${absentCount} Absent).`);
    refreshLiveMetrics(true);

    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `attendance_${cls.toLowerCase().replace(/\s+/g, '_')}_day_${day}_${date}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    alert(`${cls} (Day ${day}) attendance saved & downloaded! Open "View Stored Records" to inspect names.`);
}