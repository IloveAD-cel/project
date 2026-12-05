import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: ${{ secrets.API_KEY }},
  authDomain: "efhub-4fb3e.firebaseapp.com",
  projectId: "efhub-4fb3e",
  storageBucket: "efhub-4fb3e.firebasestorage.app",
  messagingSenderId: "144553165940",
  appId: "1:144553165940:web:5c9d85051eb95ebe103d21",
  measurementId: "G-BDS3ZTE25J"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentLang = localStorage.getItem('efhub_lang') || 'en';
let state = { search: '', pos: 'ALL', card: 'ALL', showAll: false, player: null, level: 1, b1: null, b2: null, posTokens: [], pts: {} };
let currentAuthMode = 'signup';
let currentUser = null;
let currentUserProfile = null;
let activeModalType = null;
let activeModalId = null;
const CATS = ['shooting', 'passing', 'dribbling', 'dexterity', 'lowerBody', 'aerial', 'defending', 'gk1', 'gk2', 'gk3'];

const I18N = {
    en: {
        nav_players: "Players",
        nav_managers: "Managers",
        nav_team: "Dev Team",
        nav_news: "News",
        search_placeholder: "Search players & managers...",
        latest_players: "Latest Players",
        latest_managers: "Latest Managers",
        tap_manager_hint: "Tap manager to inspect playstyle",
        pos_label: "POS",
        card_label: "CARD",
        all_option: "ALL",
        show_less: "Show less",
        see_all_players: "See all new players",
        no_players_found: "No players found.",
        height: "Height",
        weight: "Weight",
        age: "Age",
        foot: "Foot",
        foot_left: "Left",
        foot_right: "Right",
        condition: "Condition",
        booster_1: "Booster 1",
        booster_2: "Booster 2",
        pos_boosters: "Position Boosters",
        pts: "Pts",
        auto_btn: "Auto",
        reset_btn: "Reset",
        not_enough_pts: "Not enough points!",
        select_booster_slot: "Select Booster (Slot {slot})",
        remove_booster: "Remove Booster",
        full_boosted: "Full (Boosted)",
        secondary_pos: "Secondary",
        no_sec_pos: "No secondary positions available.",
        max_pos_tokens: "Max 2 Position tokens!",
        manager_badge: "MANAGER",
        club_label: "Club",
        booster_label: "Booster",
        sign_in: "Sign In",
        sign_up: "Sign Up",
        sign_out: "Sign Out",
        signup_subtitle: "Create a cloud account to sync your builds",
        create_account: "Create Account",
        already_have_account: "Already have an account?",
        signin_subtitle: "Sign in with your email to access cloud squads",
        dont_have_account: "Don't have an account?",
        signing_in: "Signing...",
        toast_fill_fields: "Please enter both Email and Password!",
        toast_signup_success: "Registration successful! Welcome {name}",
        toast_signin_success: "Signed in successfully! Welcome {name}",
        toast_signout_success: "Signed out.",
        toast_error: "Error: {msg}",
        toast_signout_error: "Sign out error: {msg}",
        bd_goals: "Goals",
        bd_assists: "Assists",
        bd_matches: "Matches",
        bd_trophies: "Major Trophies:",
        cats: {
            shooting: "Shooting",
            passing: "Passing",
            dribbling: "Dribbling",
            dexterity: "Dexterity",
            lowerBody: "Lower Body",
            aerial: "Aerial",
            defending: "Defending",
            gk1: "GK 1",
            gk2: "GK 2",
            gk3: "GK 3"
        },
        groups: {
            Attacking: "Attacking",
            Physical: "Physical",
            "Def & GK": "Def & GK"
        },
        tactics: {
            Possession: "Possession Game",
            QuickCounter: "Quick Counter",
            LongBallCounter: "Long Ball Counter",
            OutWide: "Out Wide",
            LongBall: "Long Ball"
        },
        stats: {
            attackingAwareness: "Attacking Awareness",
            ballControl: "Ball Control",
            dribbling: "Dribbling",
            tightPossession: "Tight Possession",
            lowPass: "Low Pass",
            loftedPass: "Lofted Pass",
            finishing: "Finishing",
            heading: "Heading",
            placeKicking: "Place Kicking",
            curl: "Curl",
            speed: "Speed",
            acceleration: "Acceleration",
            kickingPower: "Kicking Power",
            jump: "Jump",
            physicalContact: "Physical Contact",
            balance: "Balance",
            stamina: "Stamina",
            defensiveAwareness: "Defensive Awareness",
            tackling: "Tackling",
            aggression: "Aggression",
            defensiveEngagement: "Defensive Engagement",
            gkAwareness: "GK Awareness",
            gkCatching: "GK Catching",
            gkParrying: "GK Parrying",
            gkReflexes: "GK Reflexes",
            gkReach: "GK Reach"
        }
    },
    vi: {
        nav_players: "Cầu thủ",
        nav_managers: "HLV",
        nav_team: "Nhóm phát triển",
        nav_news: "Trang báo",
        search_placeholder: "Tìm cầu thủ & HLV...",
        latest_players: "Cầu thủ mới nhất",
        latest_managers: "Huấn luyện viên mới nhất",
        tap_manager_hint: "Nhấn vào HLV để xem lối chơi",
        pos_label: "VỊ TRÍ",
        card_label: "THẺ",
        all_option: "TẤT CẢ",
        show_less: "Thu gọn",
        see_all_players: "Xem tất cả cầu thủ mới",
        no_players_found: "Không tìm thấy cầu thủ nào.",
        height: "Chiều cao",
        weight: "Cân nặng",
        age: "Tuổi",
        foot: "Chân thuận",
        foot_left: "Trái",
        foot_right: "Phải",
        condition: "Phong độ",
        booster_1: "Booster 1",
        booster_2: "Booster 2",
        pos_boosters: "Thẻ vị trí",
        pts: "Điểm",
        auto_btn: "Tự động",
        reset_btn: "Đặt lại",
        not_enough_pts: "Không đủ điểm nâng cấp!",
        select_booster_slot: "Chọn Booster (Ô {slot})",
        remove_booster: "Gỡ Booster",
        full_boosted: "Tối đa (Đã kích hoạt)",
        secondary_pos: "Vị trí phụ",
        no_sec_pos: "Không có vị trí phụ khả dụng.",
        max_pos_tokens: "Tối đa 2 thẻ vị trí!",
        manager_badge: "HLV",
        club_label: "CLB",
        booster_label: "Hiệu ứng",
        sign_in: "Đăng nhập",
        sign_up: "Đăng ký",
        sign_out: "Đăng xuất",
        signup_subtitle: "Tạo tài khoản đám mây để đồng bộ đội hình",
        create_account: "Tạo tài khoản",
        already_have_account: "Đã có tài khoản?",
        signin_subtitle: "Đăng nhập bằng email để truy cập đội hình",
        dont_have_account: "Chưa có tài khoản?",
        signing_in: "Đang xử lý...",
        toast_fill_fields: "Vui lòng nhập đầy đủ Email và Password!",
        toast_signup_success: "Đăng ký thành công! Xin chào {name}",
        toast_signin_success: "Đăng nhập thành công! Xin chào {name}",
        toast_signout_success: "Đã đăng xuất.",
        toast_error: "Lỗi: {msg}",
        toast_signout_error: "Lỗi đăng xuất: {msg}",
        bd_goals: "Bàn thắng",
        bd_assists: "Kiến tạo",
        bd_matches: "Số trận",
        bd_trophies: "Danh hiệu nổi bật:",
        cats: {
            shooting: "Dứt điểm",
            passing: "Chuyền bóng",
            dribbling: "Rê bóng",
            dexterity: "Khéo léo",
            lowerBody: "Thân dưới",
            aerial: "Không chiến",
            defending: "Phòng ngự",
            gk1: "Thủ môn 1",
            gk2: "Thủ môn 2",
            gk3: "Thủ môn 3"
        },
        groups: {
            Attacking: "Tấn công",
            Physical: "Thể chất",
            "Def & GK": "Phòng ngự & Thủ môn"
        },
        tactics: {
            Possession: "Kiểm soát bóng",
            QuickCounter: "Phản công nhanh",
            LongBallCounter: "Phản công bóng dài",
            OutWide: "Tấn công biên",
            LongBall: "Bóng dài"
        },
        stats: {
            attackingAwareness: "Nhận thức tấn công",
            ballControl: "Kiểm soát bóng",
            dribbling: "Rê bóng",
            tightPossession: "Giữ bóng chặt",
            lowPass: "Chuyền sệt",
            loftedPass: "Chuyền bổng",
            finishing: "Dứt điểm",
            heading: "Đánh đầu",
            placeKicking: "Đá phạt",
            curl: "Sút xoáy",
            speed: "Tốc độ",
            acceleration: "Tăng tốc",
            kickingPower: "Lực sút",
            jump: "Bật nhảy",
            physicalContact: "Tì đè",
            balance: "Thăng bằng",
            stamina: "Thể lực",
            defensiveAwareness: "Nhận thức phòng ngự",
            tackling: "Tắc bóng",
            aggression: "Quyết liệt",
            defensiveEngagement: "Tham gia phòng ngự",
            gkAwareness: "Phán đoán TM",
            gkCatching: "Bắt bóng TM",
            gkParrying: "Đẩy bóng TM",
            gkReflexes: "Phản xạ TM",
            gkReach: "Sải tay TM"
        }
    }
};

function t(key, vars = {}) {
    const dict = I18N[currentLang] || I18N.en;
    let str = dict[key] ?? I18N.en[key] ?? key;
    Object.entries(vars).forEach(([k, v]) => {
        str = str.replace(`{${k}}`, v);
    });
    return str;
}

function getStatLabel(statKey) {
    return (I18N[currentLang]?.stats?.[statKey])
        || statKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
}

function injectNavNewsButton() {
    const existing = document.getElementById('navNewsBtn');
    const teamBtn = document.getElementById('navTeamBtn');
    const mainNav = document.getElementById('mainNav')
        || teamBtn?.parentElement
        || document.getElementById('navPlayersBtn')?.parentElement
        || document.querySelector('header nav');

    if (!mainNav) return;

    const btn = existing || document.createElement('button');
    btn.id = 'navNewsBtn';
    btn.type = 'button';
    btn.setAttribute('onclick', "switchNavTab('news')");
    if (!existing) {
        btn.className = 'text-slate-400 hover:text-ef-lime transition cursor-pointer';
    }
    btn.textContent = t('nav_news');

    // Luôn đặt ở cuối cùng sau Players, Managers và Dev Team
    if (teamBtn && teamBtn.parentElement === mainNav) {
        teamBtn.insertAdjacentElement('afterend', btn);
    } else {
        mainNav.appendChild(btn);
    }
}

function injectLanguageSwitcher() {
    if (document.getElementById('langSwitcherBox')) return;
    const box = document.createElement('div');
    box.id = 'langSwitcherBox';
    box.className = 'flex items-center gap-1 bg-ef-bg p-1 rounded-full border border-white/10 shrink-0';
    box.innerHTML = `
        <button type="button" id="btn-en" onclick="setLanguage('en')" class="px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer">EN</button>
        <button type="button" id="btn-vi" onclick="setLanguage('vi')" class="px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer">VI</button>
    `;

    const authNav = document.getElementById('authNavContainer');
    if (authNav && authNav.parentNode) {
        authNav.parentNode.insertBefore(box, authNav);
    } else if (document.body) {
        box.className = 'fixed bottom-4 right-4 z-50 flex items-center gap-1 bg-black/80 backdrop-blur p-1 rounded-full border border-white/15 shadow-lg';
        document.body.appendChild(box);
    }
}

function applyStaticTranslations() {
    document.documentElement.lang = currentLang;
    injectNavNewsButton();
    injectLanguageSwitcher();

    const navMap = {
        navPlayersBtn: 'nav_players',
        navManagersBtn: 'nav_managers',
        navTeamBtn: 'nav_team',
        navNewsBtn: 'nav_news'
    };
    Object.entries(navMap).forEach(([id, key]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = t(key);
    });

    ['topSearch', 'heroSearch'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.setAttribute('placeholder', t('search_placeholder'));
    });

    const playersTitle = document.querySelector('#playersSection h2');
    if (playersTitle) playersTitle.textContent = t('latest_players');

    const managersTitle = document.querySelector('#managersSection h2');
    if (managersTitle) managersTitle.textContent = t('latest_managers');

    const managersHint = document.querySelector('#managersSection span');
    if (managersHint) managersHint.textContent = t('tap_manager_hint');

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const translated = t(key);
        if (translated && translated !== key) el.textContent = translated;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        const translated = t(key);
        if (translated && translated !== key) el.setAttribute('placeholder', translated);
    });

    const btnVi = document.getElementById('btn-vi');
    const btnEn = document.getElementById('btn-en');
    if (btnVi && btnEn) {
        btnVi.className = currentLang === 'vi'
            ? 'px-2.5 py-1 rounded-full text-[11px] font-bold bg-ef-lime text-black transition cursor-pointer'
            : 'px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-300 hover:text-white transition cursor-pointer';
        btnEn.className = currentLang === 'en'
            ? 'px-2.5 py-1 rounded-full text-[11px] font-bold bg-ef-lime text-black transition cursor-pointer'
            : 'px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-300 hover:text-white transition cursor-pointer';
    }
}

function setLanguage(lang) {
    if (!I18N[lang]) return;
    currentLang = lang;
    localStorage.setItem('efhub_lang', lang);

    applyStaticTranslations();
    renderFilters();
    renderPlayers();
    renderManagers();
    updateAuthUI();

    if (state.player) renderPlayerModal();

    const mainModal = document.getElementById('mainModal');
    if (mainModal && !mainModal.classList.contains('hidden')) {
        if (activeModalType === 'manager' && activeModalId) openManager(activeModalId);
        else if (activeModalType === 'ballonDor' && activeModalId) openBallonDorDetail(activeModalId);
    }

    const authModal = document.getElementById('authModal');
    if (authModal && !authModal.classList.contains('hidden')) {
        openAuthModal(currentAuthMode, true);
    }
}

function toggleLanguage() {
    setLanguage(currentLang === 'en' ? 'vi' : 'en');
}

const BOOSTERS = [
    { id: 'strikers_instinct', name: "Striker's Instinct +1", stats: { attackingAwareness: 1, ballControl: 1, dribbling: 1, finishing: 1 } },
    { id: 'agility', name: "Agility +1", stats: { speed: 1, acceleration: 1, balance: 1, stamina: 1 } },
    { id: 'balancer', name: "Balancer +1", stats: { attackingAwareness: 1, acceleration: 1, stamina: 1, defensiveAwareness: 1 } },
    { id: 'ball_carrying', name: "Ball-carrying +1", stats: { dribbling: 1, tightPossession: 1, balance: 1, speed: 1 } },
    { id: 'duelling', name: "Duelling +1", stats: { defensiveAwareness: 1, tackling: 1, aggression: 1, physicalContact: 1 } },
    { id: 'fantasista', name: "Fantasista +1", stats: { ballControl: 1, dribbling: 1, tightPossession: 1, finishing: 1 } },
    { id: 'freekick', name: "Free-kick Taking +1", stats: { finishing: 1, placeKicking: 1, curl: 1, kickingPower: 1 } },
    { id: 'goalkeeping', name: "Goalkeeping +1", stats: { gkAwareness: 1, gkCatching: 1, gkParrying: 1, gkReflexes: 1 } },
    { id: 'passing', name: "Passing +1", stats: { lowPass: 1, loftedPass: 1, curl: 1, kickingPower: 1 } },
    { id: 'shooting', name: "Shooting +1", stats: { finishing: 1, kickingPower: 1, curl: 1, physicalContact: 1 } },
    { id: 'shutdown', name: "Shutdown +1", stats: { defensiveAwareness: 1, tackling: 1, defensiveEngagement: 1, speed: 1 } }
];

const ARCHETYPES = {
    wizard:       [87,92,93,92,85,82,86,62,86,89, 83,89,81,64,65,91,79, 48,45,50,47, 40,40,40,40,40],
    striker:      [90,84,83,82,76,71,90,84,78,80, 89,88,88,83,82,81,82, 46,44,55,48, 40,40,40,40,40],
    holePlayer:   [86,88,87,88,86,83,84,74,79,82, 84,86,83,75,76,85,86, 66,64,68,67, 40,40,40,40,40],
    orchestrator: [81,90,87,90,91,90,78,66,87,88, 78,81,83,68,71,86,85, 74,73,72,75, 40,40,40,40,40],
    destroyerDmf: [72,81,79,80,83,82,70,81,68,70, 81,80,84,84,87,77,89, 88,89,90,89, 40,40,40,40,40],
    centerBack:   [60,74,70,72,77,78,58,88,60,61, 82,79,79,89,90,73,83, 90,91,89,90, 40,40,40,40,40],
    fullback:     [77,82,83,81,81,84,69,72,75,81, 89,90,82,76,75,83,89, 82,84,82,83, 40,40,40,40,40],
    goalkeeper:   [45,58,52,54,64,72,42,56,68,48, 62,64,83,85,82,68,66, 52,48,50,50, 90,88,89,91,90]
};
const STAT_KEYS = ['attackingAwareness','ballControl','dribbling','tightPossession','lowPass','loftedPass','finishing','heading','placeKicking','curl','speed','acceleration','kickingPower','jump','physicalContact','balance','stamina','defensiveAwareness','tackling','aggression','defensiveEngagement','gkAwareness','gkCatching','gkParrying','gkReflexes','gkReach'];

function buildStats(type, boost = 0) {
    const arr = ARCHETYPES[type] || ARCHETYPES.wizard;
    const obj = {};
    STAT_KEYS.forEach((k, i) => obj[k] = arr[i] > 45 ? Math.min(99, arr[i] + boost) : arr[i]);
    return obj;
}

const PLAYERS = [
    { id: 1, name: "Lionel Messi", eraDate: "01 Dec '09", image: "messi_2009.png", pos: "SS", baseOvr: 90, maxOvr: 107, card: "BigTime", theme: "card-bigtime", booster: "fantasista", fullPos: ["SS","RWF","AMF"], secPos: ["CF","RMF"], club: "FC Barcelona '09", league: "Spanish League", nation: "Argentina", flag: "🇦🇷", style: "Roaming Flank", maxLvl: 35, age: 22, height: 170, weight: 72, foot: "Left", condition: "B", arch: "wizard", boost: 3, skills: ["Double Touch","Marseille Turn","Long-Range Curler","First-time Shot","One-touch Pass","Through Passing"] },
    { id: 2, name: "Lamine Yamal", eraDate: "Live '26", image: "yamal_2026.png", pos: "RWF", baseOvr: 87, maxOvr: 105, card: "Trending", theme: "card-trending", booster: "ball_carrying", fullPos: ["RWF","RMF"], secPos: ["AMF","SS","LWF"], club: "FC Barcelona", league: "Spanish League", nation: "Spain", flag: "🇪🇸", style: "Prolific Winger", maxLvl: 38, age: 19, height: 180, weight: 72, foot: "Left", condition: "A", arch: "wizard", boost: 3, skills: ["Double Touch","Flip Flap","Long-Range Curler","Outside Curler","Through Passing","Pinpoint Crossing"] },
    { id: 3, name: "Cristiano Ronaldo", eraDate: "21 May '08", image: "cr7_2008.png", pos: "LWF", baseOvr: 89, maxOvr: 106, card: "BigTime", theme: "card-bigtime", booster: "shooting", fullPos: ["LWF","CF","RWF"], secPos: ["SS","LMF","RMF"], club: "Man Utd '08", league: "English League", nation: "Portugal", flag: "🇵🇹", style: "Prolific Winger", maxLvl: 35, age: 23, height: 187, weight: 83, foot: "Right", condition: "B", arch: "striker", boost: 3, skills: ["Knuckle Shot","Scissors Feint","Long-Range Shooting","Heading","First-time Shot","Aerial Superiority"] },
    { id: 4, name: "Jude Bellingham", eraDate: "Live '26", image: "bellingham_2026.png", pos: "AMF", baseOvr: 87, maxOvr: 104, card: "ShowTime", theme: "card-showtime", booster: "balancer", fullPos: ["AMF","CMF"], secPos: ["SS","LMF","DMF"], club: "Madrid Chamartin", league: "Spanish League", nation: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", style: "Hole Player", maxLvl: 33, age: 23, height: 186, weight: 75, foot: "Right", condition: "A", arch: "holePlayer", boost: 2, skills: ["Double Touch","Marseille Turn","First-time Shot","One-touch Pass","Through Passing","Interception"] },
    { id: 5, name: "Thierry Henry", eraDate: "16 Nov '02", image: "henry_2002.png", pos: "CF", baseOvr: 89, maxOvr: 106, card: "BigTime", theme: "card-bigtime", booster: "strikers_instinct", fullPos: ["CF","LWF"], secPos: ["SS","LMF"], club: "Arsenal FC", league: "English League", nation: "France", flag: "🇫🇷", style: "Goal Poacher", maxLvl: 35, age: 25, height: 188, weight: 83, foot: "Right", condition: "B", arch: "striker", boost: 3, skills: ["Double Touch","Long-Range Curler","First-time Shot","Outside Curler","Chip Shot Control","One-touch Pass"] },
    { id: 6, name: "Patrick Vieira", eraDate: "15 May '04", image: "vieira_2004.png", pos: "DMF", baseOvr: 88, maxOvr: 106, card: "BigTime", theme: "card-bigtime", booster: "duelling", fullPos: ["DMF","CMF"], secPos: ["CB"], club: "Arsenal FC", league: "English League", nation: "France", flag: "🇫🇷", style: "Destroyer", maxLvl: 34, age: 27, height: 192, weight: 82, foot: "Right", condition: "B", arch: "destroyerDmf", boost: 3, skills: ["Man Marking","Interception","Blocker","Aerial Superiority","Sliding Tackle","Fighting Spirit"] },
    { id: 7, name: "Andrea Pirlo", eraDate: "09 Jul '06", image: "pirlo_2006.png", pos: "CMF", baseOvr: 87, maxOvr: 104, card: "Epic", theme: "card-epic", booster: "passing", fullPos: ["CMF","DMF"], secPos: ["AMF"], club: "Milano RN", league: "Italian League", nation: "Italy", flag: "🇮🇹", style: "Orchestrator", maxLvl: 33, age: 27, height: 177, weight: 68, foot: "Right", condition: "B", arch: "orchestrator", boost: 2, skills: ["One-touch Pass","Through Passing","Weighted Pass","Low Lofted Pass","Pinpoint Crossing","Long-Range Curler"] },
    { id: 8, name: "Paolo Maldini", eraDate: "28 May '03", image: "maldini_2003.png", pos: "CB", baseOvr: 88, maxOvr: 105, card: "BigTime", theme: "card-bigtime", booster: "shutdown", fullPos: ["CB","LB"], secPos: ["RB"], club: "Milano RN", league: "Italian League", nation: "Italy", flag: "🇮🇹", style: "Build Up", maxLvl: 34, age: 34, height: 186, weight: 85, foot: "Right", condition: "B", arch: "centerBack", boost: 3, skills: ["Man Marking","Interception","Blocker","Aerial Superiority","Sliding Tackle","Acrobatic Clearance"] },
    { id: 9, name: "Roberto Carlos", eraDate: "30 Jun '02", image: "carlos_2002.png", pos: "LB", baseOvr: 87, maxOvr: 104, card: "Legend", theme: "card-legend", booster: "freekick", fullPos: ["LB","LMF"], secPos: ["LWF"], club: "Brazil Legends", league: "National", nation: "Brazil", flag: "🇧🇷", style: "Offensive Full-back", maxLvl: 33, age: 29, height: 168, weight: 70, foot: "Left", condition: "B", arch: "fullback", boost: 2, skills: ["Knuckle Shot","Dipping Shot","Pinpoint Crossing","Long-Range Shooting","Weighted Pass","Outside Curler"] },
    { id: 10, name: "Peter Schmeichel", eraDate: "26 May '99", image: "schmeichel_1999.png", pos: "GK", baseOvr: 88, maxOvr: 105, card: "Epic", theme: "card-epic", booster: "goalkeeping", fullPos: ["GK"], secPos: [], club: "Man Utd", league: "English League", nation: "Denmark", flag: "🇩🇰", style: "Defensive GK", maxLvl: 32, age: 35, height: 191, weight: 92, foot: "Right", condition: "B", arch: "goalkeeper", boost: 3, skills: ["GK Long Throw","GK Low Punt","GK High Punt","GK Penalty Saver","Captaincy"] }
].map(p => ({ ...p, baseStats: buildStats(p.arch, p.boost) }));

const MANAGERS = [
    { id: 1, name: "Pep Guardiola", image: "pep.png", club: "Manchester B", booster: "+1 Tight Possession", boosterVi: "+1 Giữ bóng chặt", desc: "Increases Tight Possession by +1 for all players.", descVi: "Tăng +1 chỉ số Giữ bóng chặt cho toàn bộ cầu thủ.", style: "Possession Game", prof: { Possession: 88, QuickCounter: 74, LongBallCounter: 55, OutWide: 76, LongBall: 48 } },
    { id: 2, name: "Xabi Alonso", image: "alonso.png", club: "Leverkusen", booster: "+1 Acceleration", boosterVi: "+1 Tăng tốc", desc: "Increases Acceleration by +1 for all players.", descVi: "Tăng +1 chỉ số Tăng tốc cho toàn bộ cầu thủ.", style: "Quick Counter", prof: { Possession: 80, QuickCounter: 88, LongBallCounter: 72, OutWide: 78, LongBall: 54 } },
    { id: 3, name: "Carlo Ancelotti", image: "ancelotti.png", club: "Madrid Chamartin", booster: "+1 Ball Control", boosterVi: "+1 Kiểm soát bóng", desc: "Increases Ball Control by +1 for all players.", descVi: "Tăng +1 chỉ số Kiểm soát bóng cho toàn bộ cầu thủ.", style: "Long Ball Counter", prof: { Possession: 82, QuickCounter: 87, LongBallCounter: 88, OutWide: 75, LongBall: 65 } }
];

function renderFilters() {
    const filterBars = document.getElementById('filterBars');
    if (!filterBars) return;

    const positions = ['ALL', 'CF', 'SS', 'RWF', 'LWF', 'AMF', 'CMF', 'DMF', 'CB', 'LB', 'GK'];
    const cards = ['ALL', 'BigTime', 'Epic', 'Legend', 'ShowTime', 'Trending'];
    filterBars.innerHTML = `
        <select onchange="state.pos=this.value; renderPlayers()" class="bg-ef-surface border border-white/10 rounded-lg px-2.5 py-1.5 text-xs outline-none">
            ${positions.map(p => `<option value="${p}" ${state.pos===p?'selected':''}>${t('pos_label')}: ${p === 'ALL' ? t('all_option') : p}</option>`).join('')}
        </select>
        <select onchange="state.card=this.value; renderPlayers()" class="bg-ef-surface border border-white/10 rounded-lg px-2.5 py-1.5 text-xs outline-none">
            ${cards.map(c => `<option value="${c}" ${state.card===c?'selected':''}>${t('card_label')}: ${c === 'ALL' ? t('all_option') : c}</option>`).join('')}
        </select>
    `;
}

function renderPlayers() {
    const list = PLAYERS.filter(p =>
        (state.pos === 'ALL' || p.pos === state.pos) &&
        (state.card === 'ALL' || p.card === state.card) &&
        (!state.search || [p.name, p.club, p.pos, p.style, p.eraDate].some(v => v.toLowerCase().includes(state.search)))
    );
    const isFiltering = state.search || state.pos !== 'ALL' || state.card !== 'ALL';
    const displayed = (state.showAll || isFiltering) ? list : list.slice(0, 5);

    const btn = document.getElementById('toggleAllBtn');
    if (btn) {
        btn.style.display = isFiltering ? 'none' : 'inline-block';
        btn.innerHTML = state.showAll
            ? `${t('show_less')} <i class="fa-solid fa-arrow-up ml-1"></i>`
            : `${t('see_all_players')} (${list.length}) <i class="fa-solid fa-arrow-right ml-1"></i>`;
    }

    const grid = document.getElementById('playersGrid');
    if (grid) {
        grid.innerHTML = displayed.length ? displayed.map(p => `
    <div onclick="openPlayer(${p.id})" class="ef-card ${p.theme} rounded-xl p-2.5 cursor-pointer aspect-[3/4] flex flex-col justify-between select-none shadow-md">
        <img src="${p.image}" alt="${p.name}" onerror="this.classList.add('hidden')" class="portrait-mask absolute inset-0 w-full h-full">
        <div class="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/85"></div>
        <div class="relative z-10 flex justify-between items-start gap-1">
            <div class="bg-black/75 backdrop-blur-sm px-2 py-1 rounded-lg leading-none border border-white/10">
                <div class="font-display font-extrabold text-2xl text-white">${p.baseOvr}</div>
                <div class="font-display font-bold text-xs text-amber-300 mt-0.5">${p.pos}</div>
            </div>
            <div class="flex flex-col items-end gap-1">
                <span class="text-[10px] font-black bg-black/80 text-ef-lime px-1.5 py-0.5 rounded border border-ef-lime/30">MAX ${p.maxOvr}</span>
                <span class="text-[9px] font-bold bg-black/80 text-amber-200 px-1.5 py-0.5 rounded border border-white/10">${p.eraDate}</span>
            </div>
        </div>
        <div class="relative z-10 pt-4 text-center">
            <div class="font-bold text-xs sm:text-sm text-white truncate drop-shadow">${p.name}</div>
            <div class="text-[10px] text-slate-300/90 truncate">${p.style}</div>
            <div class="flex justify-center gap-1.5 mt-1.5">
                <span class="w-4 h-4 rounded-full bg-black/70 border border-emerald-400/80 text-[8px] flex items-center justify-center text-emerald-300"><i class="fa-solid fa-bolt"></i></span>
                <span class="w-4 h-4 rounded-full bg-black/70 border border-ef-lime/80 text-[8px] flex items-center justify-center text-ef-lime"><i class="fa-solid fa-plus"></i></span>
            </div>
        </div>
    </div>
`).join('') : `<p class="col-span-full text-center text-slate-400 py-8 text-sm">${t('no_players_found')}</p>`;
    }
}

function toggleShowAllPlayers() {
    state.showAll = !state.showAll;
    renderPlayers();
}

function renderManagers() {
    const list = MANAGERS.filter(m => !state.search || [m.name, m.club, m.style].some(v => v.toLowerCase().includes(state.search)));
    const grid = document.getElementById('managersGrid');
    if (grid) {
        grid.innerHTML = list.map(m => `
            <div onclick="openManager(${m.id})" class="group cursor-pointer text-center space-y-2">
                <div class="relative aspect-square rounded-2xl bg-ef-surface border-2 border-white/15 group-hover:border-ef-lime overflow-hidden transition">
                    <img src="${m.image}" onerror="this.classList.add('hidden')" class="w-full h-full object-cover object-top">
                    <div class="absolute bottom-1.5 inset-x-0 flex justify-center gap-1">
                        <span class="px-2 py-0.5 rounded bg-black/80 border border-emerald-400 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                            <i class="fa-solid fa-bolt text-[9px]"></i> ${Math.max(...Object.values(m.prof))}
                        </span>
                    </div>
                </div>
                <div class="text-xs font-semibold text-slate-200 group-hover:text-ef-lime truncate">${m.name}</div>
            </div>
        `).join('');
    }
}

function resetPts() { CATS.forEach(c => state.pts[c] = 0); }
const getAvailPts = () => (state.level - 1) * 2;
const getStepCost = (lvl) => lvl <= 4 ? 1 : lvl <= 8 ? 2 : 3;
const getUsedPts = () => CATS.reduce((sum, c) => { for (let i = 1; i <= (state.pts[c] || 0); i++) sum += getStepCost(i); return sum; }, 0);

function autoAllocate() {
    resetPts();
    const p = state.player;
    const order = p.pos === 'GK' ? ['gk1','gk2','gk3','aerial'] : ['CB','LB','RB','DMF'].includes(p.pos) ? ['defending','lowerBody','aerial','dexterity','passing'] : ['shooting','dribbling','dexterity','lowerBody','passing','aerial'];
    while (true) {
        let added = false;
        for (const c of order) {
            if (state.pts[c] < 12 && getUsedPts() + getStepCost(state.pts[c] + 1) <= getAvailPts()) { state.pts[c]++; added = true; }
        }
        if (!added) break;
    }
}

function calcStats() {
    const p = state.player, pt = state.pts, s = { ...p.baseStats };
    const add = (keys, val) => keys.forEach(k => s[k] = Math.min(99, s[k] + val));
    add(['finishing','placeKicking','curl'], pt.shooting); add(['lowPass','loftedPass'], pt.passing);
    add(['ballControl','dribbling','tightPossession'], pt.dribbling); add(['attackingAwareness','acceleration','balance'], pt.dexterity);
    add(['speed','kickingPower','stamina'], pt.lowerBody); add(['heading','jump','physicalContact'], pt.aerial);
    add(['defensiveAwareness','tackling','aggression','defensiveEngagement'], pt.defending);
    add(['gkAwareness','jump'], pt.gk1); add(['gkParrying','gkReach'], pt.gk2); add(['gkCatching','gkReflexes'], pt.gk3);
    [state.b1, state.b2].forEach(b => { if (b) Object.entries(b.stats).forEach(([k, v]) => s[k] = Math.min(99, s[k] + v)); });
    const maxPts = (p.maxLvl - 1) * 2;
    const ratio = maxPts ? Math.min(1, getUsedPts() / maxPts) : 1;
    const ovr = Math.round(p.baseOvr + (p.maxOvr - p.baseOvr) * ratio) + (state.b1 ? 1 : 0) + (state.b2 ? 1 : 0);
    return { s, ovr };
}

function resetAll() {
    window.location.href = `index.html`;
}

function switchNavTab(tab) {
    injectNavNewsButton();
    const navButtons = {
        players: document.getElementById('navPlayersBtn'),
        managers: document.getElementById('navManagersBtn'),
        team: document.getElementById('navTeamBtn'),
        news: document.getElementById('navNewsBtn')
    };

    Object.entries(navButtons).forEach(([key, btn]) => {
        if (!btn) return;
        btn.className = key === tab
            ? 'text-ef-lime font-bold transition cursor-pointer'
            : 'text-slate-400 hover:text-ef-lime transition cursor-pointer';
    });

    if (tab === 'home') {
        state.search = '';
        state.pos = 'ALL';
        state.card = 'ALL';
        state.showAll = false;
        if (document.getElementById('topSearch')) document.getElementById('topSearch').value = '';
        if (document.getElementById('heroSearch')) document.getElementById('heroSearch').value = '';
        renderFilters();
        renderPlayers();
        renderManagers();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }

    let el = null;
    if (tab === 'players') {
        el = document.getElementById('playersSection');
    } else if (tab === 'managers') {
        el = document.getElementById('managersSection');
    } else if (tab === 'team') {
        el = document.getElementById('teamAssignmentSection');
    } else if (tab === 'news') {
        el = document.getElementById('newsSection')
            || document.getElementById('news')
            || document.getElementById('articleSection')
            || document.getElementById('ballonDorSection')
            || document.getElementById('ronaldoVideoSection')
            || document.getElementById('messi2012Section');
    }

    if (el) {
        el.style.scrollMarginTop = '72px';
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
        const hashMap = {
            players: 'playersSection',
            managers: 'managersSection',
            team: 'teamAssignmentSection',
            news: 'ballonDorSection'
        };
        if (hashMap[tab]) window.location.href = `index.html#${hashMap[tab]}`;
    }
}

function openPlayer(id) {
    window.location.href = `player.html?id=${id}`;
}

function getActiveBoosterStatBonuses() {
    const bonuses = {};
    [state.b1, state.b2].forEach(b => {
        if (b && b.stats) {
            Object.entries(b.stats).forEach(([k, val]) => {
                bonuses[k] = (bonuses[k] || 0) + val;
            });
        }
    });
    return bonuses;
}

function renderPlayerModal() {
    const p = state.player, { s, ovr } = calcStats(), avail = getAvailPts(), used = getUsedPts();
    const catLabels = I18N[currentLang]?.cats || I18N.en.cats;
    const groupLabels = I18N[currentLang]?.groups || I18N.en.groups;
    const footLabel = p.foot === 'Left' ? t('foot_left') : p.foot === 'Right' ? t('foot_right') : p.foot;

    const posCell = (code) => {
        const isFull = p.fullPos.includes(code) || state.posTokens.includes(code), isSec = p.secPos.includes(code);
        const r = code === p.pos ? ovr : isFull ? ovr - 1 : isSec ? ovr - 4 : (p.pos === 'GK' || code === 'GK' ? 48 : ovr - 14);
        const cls = isFull ? 'bg-emerald-400 text-black font-extrabold' : isSec ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40' : 'bg-white/5 text-slate-500';
        return `<div onclick="openPosModal()" class="${cls} rounded py-1 text-center cursor-pointer"><div class="text-[9px]">${code}</div><div class="font-display text-sm leading-none">${r}</div></div>`;
    };
    const cats = p.pos === 'GK'
        ? [['gk1', catLabels.gk1], ['gk2', catLabels.gk2], ['gk3', catLabels.gk3], ['aerial', catLabels.aerial]]
        : [['shooting', catLabels.shooting], ['passing', catLabels.passing], ['dribbling', catLabels.dribbling], ['dexterity', catLabels.dexterity], ['lowerBody', catLabels.lowerBody], ['aerial', catLabels.aerial], ['defending', catLabels.defending]];
    const boosterBonuses = getActiveBoosterStatBonuses();
    const groups = [
        ['Attacking', ['attackingAwareness','ballControl','dribbling','tightPossession','lowPass','loftedPass','finishing','heading','placeKicking','curl']],
        ['Physical',  ['speed','acceleration','kickingPower','jump','physicalContact','balance','stamina']],
        ['Def & GK',  ['defensiveAwareness','tackling','aggression','defensiveEngagement','gkAwareness','gkCatching','gkParrying','gkReflexes','gkReach']]
    ];
    const modalBody = document.getElementById('modalBody');
    if (modalBody) {
        modalBody.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-12 gap-4 bg-ef-panel/60 p-4 rounded-xl border border-white/5">
                <div class="md:col-span-5 flex flex-col justify-between gap-3">
                    <div class="grid grid-cols-12 gap-2 items-stretch">
                        <div class="col-span-3 flex flex-col justify-between gap-1.5">
                            <div title="${p.nation}" class="flex-1 bg-ef-bg border border-white/10 rounded-xl p-1.5 flex flex-col items-center justify-center text-center">
                                <span class="text-xl leading-none">${p.flag || '🏳️'}</span>
                                <span class="text-[9px] font-bold text-slate-300 truncate w-full mt-1">${p.nation}</span>
                            </div>
                            <div title="${p.club}" class="flex-1 bg-ef-bg border border-white/10 rounded-xl p-1.5 flex flex-col items-center justify-center text-center">
                                <i class="fa-solid fa-shield-halved text-base text-ef-lime"></i>
                                <span class="text-[9px] font-bold text-slate-300 truncate w-full mt-1">${p.club}</span>
                            </div>
                            <div title="${p.league}" class="flex-1 bg-ef-bg border border-white/10 rounded-xl p-1.5 flex flex-col items-center justify-center text-center">
                                <i class="fa-solid fa-trophy text-sm text-amber-400"></i>
                                <span class="text-[9px] font-bold text-slate-300 truncate w-full mt-1">${p.league || 'League'}</span>
                            </div>
                        </div>
                        <div class="col-span-6">
                            <div class="${p.theme} w-full aspect-[3/4.3] rounded-xl p-2 flex flex-col justify-between relative overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.6)]">
                                <img src="${p.image}" onerror="this.classList.add('hidden')" class="portrait-mask absolute inset-0 w-full h-full">
                                <div class="relative z-10 flex justify-between items-start">
                                    <div class="bg-black/60 backdrop-blur-sm px-1.5 py-1 rounded leading-none">
                                        <div id="ovrText" class="font-display font-extrabold text-2xl text-white">${ovr}</div>
                                        <div class="font-display font-bold text-xs text-amber-300">${p.pos}</div>
                                    </div>
                                    <span class="bg-black/75 text-ef-lime font-black text-[10px] px-1.5 py-0.5 rounded border border-white/10">S</span>
                                </div>
                                <div class="relative z-10 bg-gradient-to-t from-black/95 via-black/80 to-transparent -mx-2 -mb-2 p-2 pt-5 text-center">
                                    <div class="font-bold text-xs text-white truncate drop-shadow">${p.name}</div>
                                    <div class="flex items-center justify-center gap-1.5 mt-1">
                                        <span class="w-4 h-4 rounded-full ${state.b1 ? 'bg-cyan-400/20 border-cyan-400 text-cyan-300' : 'bg-white/5 border-white/15 text-slate-500'} border text-[8px] flex items-center justify-center"><i class="fa-solid fa-bolt"></i></span>
                                        <span class="w-4 h-4 rounded-full ${state.b2 ? 'bg-ef-lime/20 border-ef-lime text-ef-lime' : 'bg-white/5 border-white/15 text-slate-500'} border text-[8px] flex items-center justify-center"><i class="fa-solid fa-plus"></i></span>
                                    </div>
                                    <div class="flex justify-center gap-0.5 mt-1 text-[8px] text-amber-400">
                                        <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-span-3 flex flex-col justify-between gap-1">
                            <div class="bg-ef-bg border border-white/10 rounded-lg py-1 px-1.5 text-center">
                                <div class="text-[9px] text-slate-400 leading-tight">${t('height')}</div>
                                <div class="text-[11px] font-bold text-white leading-tight">${p.height}cm</div>
                            </div>
                            <div class="bg-ef-bg border border-white/10 rounded-lg py-1 px-1.5 text-center">
                                <div class="text-[9px] text-slate-400 leading-tight">${t('weight')}</div>
                                <div class="text-[11px] font-bold text-white leading-tight">${p.weight || 75}kg</div>
                            </div>
                            <div class="bg-ef-bg border border-white/10 rounded-lg py-1 px-1.5 text-center">
                                <div class="text-[9px] text-slate-400 leading-tight">${t('age')}</div>
                                <div class="text-[11px] font-bold text-white leading-tight">${p.age}</div>
                            </div>
                            <div class="bg-ef-bg border border-white/10 rounded-lg py-1 px-1.5 text-center">
                                <div class="text-[9px] text-slate-400 leading-tight">${t('foot')}</div>
                                <div class="text-[11px] font-bold text-white leading-tight">${footLabel}</div>
                            </div>
                            <div class="bg-ef-bg border border-white/10 rounded-lg py-1 px-1.5 text-center">
                                <div class="text-[9px] text-slate-400 leading-tight">${t('condition')}</div>
                                <div class="text-[11px] font-extrabold ${p.condition === 'A' ? 'text-emerald-400' : 'text-ef-lime'} leading-tight">${p.condition || 'B'}</div>
                            </div>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 pt-1">
                        <button onclick="openBoosterPicker(1)" class="flex-1 min-w-0 bg-ef-bg hover:bg-white/5 border border-white/10 hover:border-cyan-400 px-2.5 py-2 rounded-xl flex items-center justify-between gap-1 transition">
                            <span class="text-[11px] font-bold text-cyan-400 truncate">${state.b1 ? state.b1.name : t('booster_1')}</span>
                            <i class="fa-solid fa-chevron-down text-[9px] text-slate-400 shrink-0"></i>
                        </button>
                        <div class="flex items-center gap-1 shrink-0 px-1">
                            <span class="w-6 h-6 rounded-lg ${state.b1 ? 'bg-cyan-400/20 border-cyan-400 text-cyan-300' : 'bg-ef-bg border-white/10 text-slate-600'} border flex items-center justify-center text-xs"><i class="fa-solid fa-hexagon-nodes"></i></span>
                            <span class="w-6 h-6 rounded-lg ${state.b2 ? 'bg-ef-lime/20 border-ef-lime text-ef-lime' : 'bg-ef-bg border-white/10 text-slate-600'} border flex items-center justify-center text-xs"><i class="fa-solid fa-hexagon-nodes"></i></span>
                        </div>
                        <button onclick="openBoosterPicker(2)" class="flex-1 min-w-0 bg-ef-bg hover:bg-white/5 border border-white/10 hover:border-ef-lime px-2.5 py-2 rounded-xl flex items-center justify-between gap-1 transition">
                            <span class="text-[11px] font-bold ${state.b2 ? 'text-ef-lime' : 'text-slate-400'} truncate">${state.b2 ? state.b2.name : t('booster_2')}</span>
                            <i class="fa-solid fa-chevron-down text-[9px] text-slate-400 shrink-0"></i>
                        </button>
                    </div>
                </div>
                <div class="md:col-span-4 bg-ef-bg p-2.5 rounded-xl border border-white/5 space-y-2">
                    <div class="grid grid-cols-3 gap-1">
                        ${posCell('LWF')} <div class="space-y-1">${posCell('CF')}${posCell('SS')}</div> ${posCell('RWF')}
                        ${posCell('LMF')} <div class="space-y-1">${posCell('AMF')}${posCell('CMF')}${posCell('DMF')}</div> ${posCell('RMF')}
                        ${posCell('LB')}  <div class="space-y-1">${posCell('CB')}${posCell('GK')}</div> ${posCell('RB')}
                    </div>
                    <button onclick="openPosModal()" class="w-full py-1.5 rounded bg-white/5 hover:bg-white/10 text-xs font-semibold text-ef-lime">${t('pos_boosters')} (${state.posTokens.length}/2)</button>
                </div>
                <div class="md:col-span-3 bg-ef-bg p-3 rounded-xl border border-white/5 flex flex-col justify-between space-y-2">
                    <div>
                        <div class="flex justify-between text-xs font-bold mb-1">
                            <span id="lvlText" class="text-ef-lime">Lv.${state.level}/${p.maxLvl}</span>
                            <span>${t('pts')}: <b id="ptsText" class="text-ef-lime">${avail - used}</b>/${avail}</span>
                        </div>
                        <input type="range" min="1" max="${p.maxLvl}" value="${state.level}" oninput="handleLevelSliderInput(this.value)" onchange="renderPlayerModal()" class="ef-slider">
                        <div class="flex gap-1.5 mt-2">
                            <button onclick="autoAllocate(); renderPlayerModal()" class="flex-1 py-1 rounded bg-ef-lime text-black font-bold text-[11px]">${t('auto_btn')}</button>
                            <button onclick="resetPts(); renderPlayerModal()" class="flex-1 py-1 rounded bg-white/10 text-[11px]">${t('reset_btn')}</button>
                        </div>
                    </div>
                    <div class="space-y-1">
                        ${cats.map(([k, lbl]) => `<div class="flex justify-between items-center text-[11px] bg-ef-surface px-2 py-1 rounded"><span>${lbl}</span><div class="flex items-center gap-1.5"><button onclick="stepPt('${k}',-1)" class="w-4 h-4 bg-white/10 rounded">-</button><b class="w-3 text-center text-ef-lime">${state.pts[k]}</b><button onclick="stepPt('${k}',1)" class="w-4 h-4 bg-white/10 rounded">+</button></div></div>`).join('')}
                    </div>
                </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                ${groups.map(([title, keys]) => `
                    <div class="bg-ef-bg p-3 rounded-xl border border-white/5">
                        <h4 class="font-display font-bold text-sm text-ef-lime uppercase border-b border-white/10 pb-1.5 mb-2">${groupLabels[title] || title}</h4>
                        ${keys.map(k => {
                            const v = s[k];
                            const bVal = boosterBonuses[k] || 0;
                            const cls = v >= 90 ? 'stat-90' : v >= 80 ? 'stat-80' : v >= 70 ? 'stat-70' : 'stat-low';
                            const label = getStatLabel(k);
                            return `
                                <div class="flex justify-between items-center text-xs py-0.5">
                                    <span class="text-slate-400">${label}</span>
                                    <div class="flex items-center gap-1.5">
                                        ${bVal > 0 ? `<span class="text-[10px] font-bold text-ef-lime bg-ef-lime/10 px-1 rounded">+${bVal}</span>` : ''}
                                        <span class="font-mono ${cls}">${v}</span>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                `).join('')}
            </div>
            <div class="flex flex-wrap gap-1.5">${p.skills.map(sk => `<span class="px-2.5 py-1 rounded-md bg-ef-panel text-xs font-medium">${sk}</span>`).join('')}</div>
        `;
    }
}

function handleLevelSliderInput(val) {
    state.level = parseInt(val, 10);
    while (getUsedPts() > getAvailPts()) {
        const k = CATS.find(c => state.pts[c] > 0);
        if (k) state.pts[k]--;
        else break;
    }
    const { ovr } = calcStats();
    const avail = getAvailPts();
    const used = getUsedPts();
    const lvlEl = document.getElementById('lvlText');
    const ptsEl = document.getElementById('ptsText');
    const ovrEl = document.getElementById('ovrText');
    if (lvlEl) lvlEl.textContent = `Lv.${state.level}/${state.player.maxLvl}`;
    if (ptsEl) ptsEl.textContent = `${avail - used}`;
    if (ovrEl) ovrEl.textContent = ovr;
}

function changeLevel(val) { state.level = +val; while (getUsedPts() > getAvailPts()) { const k = CATS.find(c => state.pts[c] > 0); if (k) state.pts[k]--; else break; } renderPlayerModal(); }
function stepPt(cat, delta) { if (delta > 0) { if (state.pts[cat] >= 12 || getUsedPts() + getStepCost(state.pts[cat] + 1) > getAvailPts()) return toast(t('not_enough_pts')); state.pts[cat]++; } else if (state.pts[cat] > 0) state.pts[cat]--; renderPlayerModal(); }

function openBoosterPicker(slot) {
    const cur = slot === 1 ? state.b1 : state.b2;
    document.getElementById('subModalTitle').textContent = t('select_booster_slot', { slot });
    document.getElementById('subModalBody').innerHTML = `${cur ? `<button onclick="setBooster(${slot}, null)" class="w-full py-2 rounded-lg bg-rose-500/20 text-rose-300 text-xs font-bold">${t('remove_booster')}</button>` : ''}${BOOSTERS.map(b => `<div onclick="setBooster(${slot}, '${b.id}')" class="p-3 rounded-xl cursor-pointer border ${cur?.id===b.id ? 'border-ef-lime bg-ef-lime/10' : 'border-white/10 bg-ef-panel hover:border-white/30'}"><div class="font-bold text-xs mb-1">${b.name}</div><div class="text-[11px] text-slate-400">${Object.keys(b.stats).map(k => getStatLabel(k) + ' +1').join(' • ')}</div></div>`).join('')}`;
    toggleEl('subModal', true);
}
function setBooster(slot, id) { const b = id ? BOOSTERS.find(x => x.id === id) : null; if (slot === 1) state.b1 = b; else state.b2 = b; toggleEl('subModal', false); renderPlayerModal(); }

function openPosModal() {
    const sec = state.player.secPos;
    document.getElementById('subModalTitle').textContent = `${t('pos_boosters')} (${state.posTokens.length}/2)`;
    document.getElementById('subModalBody').innerHTML = sec.length ? sec.map(pos => { const active = state.posTokens.includes(pos); return `<button onclick="togglePosToken('${pos}')" class="w-full p-3 rounded-xl border flex justify-between items-center ${active ? 'border-emerald-400 bg-emerald-400/15' : 'border-white/10 bg-ef-panel'}"><span class="font-bold text-sm">${pos}</span><span class="text-xs font-bold ${active ? 'text-emerald-400' : 'text-slate-400'}">${active ? t('full_boosted') : t('secondary_pos')}</span></button>`; }).join('') : `<p class="text-xs text-slate-400 text-center py-4">${t('no_sec_pos')}</p>`;
    toggleEl('subModal', true);
}
function togglePosToken(pos) { const idx = state.posTokens.indexOf(pos); if (idx > -1) state.posTokens.splice(idx, 1); else if (state.posTokens.length < 2) state.posTokens.push(pos); else return toast(t('max_pos_tokens')); openPosModal(); renderPlayerModal(); }

function openManager(id) {
    const m = MANAGERS.find(x => x.id === id);
    if (!m) return;
    activeModalType = 'manager';
    activeModalId = id;
    const tacticLabels = I18N[currentLang]?.tactics || I18N.en.tactics;
    const boosterText = currentLang === 'vi' ? m.boosterVi : m.booster;
    const descText = currentLang === 'vi' ? m.descVi : m.desc;

    document.getElementById('modalBadge').textContent = t('manager_badge');
    document.getElementById('modalTitle').textContent = m.name;
    document.getElementById('modalBody').innerHTML = `<div class="flex items-center gap-4 bg-ef-panel p-4 rounded-xl"><img src="${m.image}" onerror="this.classList.add('hidden')" class="w-16 h-16 rounded-xl object-cover bg-ef-bg"><div class="space-y-1 text-xs"><div>${t('club_label')}: <b>${m.club}</b></div><div class="text-ef-lime font-bold">${t('booster_label')}: ${boosterText}</div><div class="text-slate-400">${descText}</div></div></div><div class="space-y-2.5 bg-ef-bg p-4 rounded-xl">${Object.entries(m.prof).map(([k, v]) => `<div><div class="flex justify-between text-xs font-bold mb-1"><span>${tacticLabels[k] || k.replace(/([A-Z])/g,' $1')}</span><span class="${v>=85?'text-ef-lime':''}">${v}</span></div><div class="h-1.5 bg-ef-panel rounded-full overflow-hidden"><div class="h-full ${v>=85?'bg-ef-lime':'bg-sky-500'}" style="width:${v}%"></div></div></div>`).join('')}</div>`;
    toggleEl('mainModal', true);
}

function toggleEl(id, show) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('hidden', !show);
    el.classList.toggle('flex', show);
}

function closeModal() {
    activeModalType = null;
    activeModalId = null;
    toggleEl('mainModal', false);
}
function closeSubModal() { toggleEl('subModal', false); }

function loadPlayerProfile(id) {
    const found = PLAYERS.find(p => p.id === id);
    if (!found) return;
    state.player = found;
    state.level = found.maxLvl;
    state.b1 = BOOSTERS.find(b => b.id === found.booster) || null;
    state.b2 = null;
    state.posTokens = [];
    autoAllocate();
    document.getElementById('playerDetailContainer').innerHTML = `
        <div class="flex items-center justify-between bg-ef-panel px-5 py-3.5 rounded-2xl border border-white/10">
            <span class="text-xs font-extrabold uppercase px-2.5 py-1 rounded bg-ef-lime text-black">${state.player.card} • ${state.player.eraDate}</span>
            <h1 class="font-display font-extrabold italic text-2xl uppercase">${state.player.name} (${state.player.pos})</h1>
        </div>
        <div id="modalBody" class="space-y-5"></div>
    `;
    renderPlayerModal();
}

function handleSearch(val) {
    state.search = val.trim().toLowerCase();
    if (document.getElementById('topSearch')) document.getElementById('topSearch').value = val;
    if (document.getElementById('heroSearch')) document.getElementById('heroSearch').value = val;
    renderPlayers();
    renderManagers();
}

async function saveUserProfile(user, username) {
    const cleanName = (username || (user.email ? user.email.split('@')[0] : 'Manager')).trim();
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);

    const profileData = snap.exists()
        ? {
            ...snap.data(),
            username: username ? cleanName : (snap.data().username || cleanName),
            email: user.email || snap.data().email || '',
            updatedAt: new Date().toISOString()
        }
        : {
            username: cleanName,
            email: user.email || '',
            savedBuilds: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

    await setDoc(userRef, profileData, { merge: true });
    return profileData;
}

async function loadUserProfile(user) {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
        return snap.data();
    }
    return {
        username: user.email ? user.email.split('@')[0] : 'Manager',
        email: user.email || '',
        savedBuilds: []
    };
}

function setAuthModalOpen(isOpen) {
    const modal = document.getElementById('authModal');
    if (!modal) return;
    if (isOpen) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    } else {
        modal.classList.remove('flex');
        modal.classList.add('hidden');
    }
}

function updateAuthUI() {
    const container = document.getElementById('authNavContainer');
    if (!container) return;

    if (currentUser) {
        const displayName =
            currentUserProfile?.username ||
            currentUser.displayName ||
            (currentUser.email ? currentUser.email.split('@')[0] : 'User');

        container.innerHTML = `
            <div class="flex items-center gap-2 bg-ef-panel px-3 py-1 rounded-full border border-ef-lime/40">
                <i class="fa-solid fa-user-check text-ef-lime text-xs"></i>
                <span class="text-xs font-bold text-white">${displayName}</span>
                <button type="button" id="signOutBtn" title="${t('sign_out')}" class="text-slate-400 hover:text-rose-400 ml-1 transition cursor-pointer">
                    <i class="fa-solid fa-right-from-bracket text-xs"></i>
                </button>
            </div>
        `;
    } else {
        container.innerHTML = `
            <button type="button" id="openSignInBtn" onclick="openAuthModal('signin')" class="bg-ef-surface hover:bg-white/10 text-white font-bold text-xs px-3.5 py-1.5 rounded-full border border-white/10 transition cursor-pointer">
                ${t('sign_in')}
            </button>
            <button type="button" id="openSignUpBtn" onclick="openAuthModal('signup')" class="bg-ef-lime hover:bg-ef-limeHover text-black font-bold text-xs px-3.5 py-1.5 rounded-full transition shadow-md cursor-pointer">
                ${t('sign_up')}
            </button>
        `;
    }
}

function openAuthModal(mode, preserveInputs = false) {
    currentAuthMode = mode;
    const emailGroup = document.getElementById('emailFieldGroup');
    const usernameGroup = document.getElementById('usernameFieldGroup');
    const emailInputEl = document.getElementById('authEmail');
    const usernameInputEl = document.getElementById('authUsername');
    const passwordInputEl = document.getElementById('authPassword');
    const subtitle = document.getElementById('authSubtitle');
    const submitBtn = document.getElementById('authSubmitBtn');
    const toggleText = document.getElementById('authToggleText');
    const toggleBtn = document.getElementById('authToggleBtn');

    if (!preserveInputs) {
        if (emailInputEl) emailInputEl.value = '';
        if (usernameInputEl) usernameInputEl.value = '';
        if (passwordInputEl) passwordInputEl.value = '';
    }

    if (mode === 'signup') {
        if (emailGroup) emailGroup.classList.remove('hidden');
        if (usernameGroup) usernameGroup.classList.remove('hidden');
        if (emailInputEl) emailInputEl.required = true;
        if (usernameInputEl) usernameInputEl.required = true;
        if (subtitle) subtitle.textContent = t('signup_subtitle');
        if (submitBtn) submitBtn.textContent = t('create_account');
        if (toggleText) toggleText.textContent = t('already_have_account');
        if (toggleBtn) toggleBtn.textContent = t('sign_in');
    } else {
        if (emailGroup) emailGroup.classList.remove('hidden');
        if (usernameGroup) usernameGroup.classList.add('hidden');
        if (emailInputEl) emailInputEl.required = true;
        if (usernameInputEl) usernameInputEl.required = false;
        if (subtitle) subtitle.textContent = t('signin_subtitle');
        if (submitBtn) submitBtn.textContent = t('sign_in');
        if (toggleText) toggleText.textContent = t('dont_have_account');
        if (toggleBtn) toggleBtn.textContent = t('sign_up');
    }

    setAuthModalOpen(true);
}

async function handleAuthSubmit(e) {
    e.preventDefault();
    const pass = document.getElementById('authPassword')?.value.trim() || '';
    const usernameInput = document.getElementById('authUsername')?.value.trim() || '';
    const emailInput = document.getElementById('authEmail')?.value.trim() || '';
    const submitBtn = document.getElementById('authSubmitBtn');

    if (!emailInput || !pass) {
        toast(t('toast_fill_fields'));
        return;
    }

    const originalText = submitBtn ? submitBtn.textContent : t('sign_in');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = t('signing_in');
    }

    try {
        if (currentAuthMode === 'signup') {
            const cred = await createUserWithEmailAndPassword(auth, emailInput, pass);
            currentUser = cred.user;
            currentUserProfile = await saveUserProfile(cred.user, usernameInput);
            updateAuthUI();
            toast(t('toast_signup_success', { name: currentUserProfile.username }));
        } else {
            const cred = await signInWithEmailAndPassword(auth, emailInput, pass);
            currentUser = cred.user;

            const snap = await getDoc(doc(db, "users", cred.user.uid));
            const fetchedUsername = snap.exists() && snap.data().username
                ? snap.data().username
                : cred.user.email.split("@")[0];
            currentUserProfile = {
                ...(snap.exists() ? snap.data() : {}),
                username: fetchedUsername,
                email: cred.user.email
            };
            updateAuthUI();
            setAuthModalOpen(false);
            toast(t('toast_signin_success', { name: currentUserProfile.username }));

            loadUserProfile(cred.user).then(profile => {
                currentUserProfile = profile;
                updateAuthUI();
            }).catch(() => {});
            return;
        }
        setAuthModalOpen(false);
    } catch (error) {
        toast(t('toast_error', { msg: error.message }));
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }
}

async function handleSignOut() {
    try {
        await signOut(auth);
        currentUser = null;
        currentUserProfile = null;
        updateAuthUI();
        toast(t('toast_signout_success'));
    } catch (error) {
        toast(t('toast_signout_error', { msg: error.message }));
    }
}

onAuthStateChanged(auth, async (user) => {
    currentUser = user || null;
    if (user) {
        try {
            currentUserProfile = await loadUserProfile(user);
        } catch (err) {
            currentUserProfile = {
                username: user.email ? user.email.split('@')[0] : 'Manager',
                email: user.email || ''
            };
        }
    } else {
        currentUserProfile = null;
    }
    updateAuthUI();
});

document.addEventListener('DOMContentLoaded', () => {
    const authNavContainer = document.getElementById('authNavContainer');
    if (authNavContainer) {
        authNavContainer.addEventListener('click', (e) => {
            if (e.target.closest('#openSignInBtn')) {
                openAuthModal('signin');
            } else if (e.target.closest('#openSignUpBtn')) {
                openAuthModal('signup');
            } else if (e.target.closest('#signOutBtn')) {
                handleSignOut();
            }
        });
    }

    const authForm = document.getElementById('authForm');
    if (authForm) {
        authForm.addEventListener('submit', handleAuthSubmit);
    }

    const toggleBtn = document.getElementById('authToggleBtn');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            openAuthModal(currentAuthMode === 'signup' ? 'signin' : 'signup');
        });
    }

    const closeBtn = document.getElementById('closeAuthModalBtn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => setAuthModalOpen(false));
    }

    const authModal = document.getElementById('authModal');
    if (authModal) {
        authModal.addEventListener('click', (e) => {
            if (e.target === authModal) {
                setAuthModalOpen(false);
            }
        });
    }

    applyStaticTranslations();
    updateAuthUI();
    syncBallonDorHoverButtons();
});

function toast(msg) {
    const tEl = document.getElementById('toast');
    const msgEl = document.getElementById('toastMsg');
    if (!tEl || !msgEl) return;
    msgEl.textContent = msg;
    tEl.classList.remove('translate-y-20', 'opacity-0');
    setTimeout(() => tEl.classList.add('translate-y-20', 'opacity-0'), 2200);
}

const BALLON_DOR_DETAILS = {
    2000: { name: 'Luís Figo', nation: 'Bồ Đào Nha', flag: 'pt', image: 'figo.png', club: 'Barcelona / Real Madrid', pos: 'Tiền vệ cánh', season: '1999/00 – 2000', goals: '14 bàn', assists: '18 kiến tạo', matches: '54 trận', trophies: 'Siêu Cúp Tây Ban Nha', note: 'Nhạc trưởng cánh phải nổi bật bậc nhất châu Âu giai đoạn chuyển giao thế kỷ trước khi gia nhập Real Madrid.' },
    2001: { name: 'Michael Owen', nation: 'Anh', flag: 'gb-eng', image: 'owen.png', club: 'Liverpool', pos: 'Tiền đạo cắm', season: '2000/01 – 2001', goals: '28 bàn', assists: '7 kiến tạo', matches: '52 trận', trophies: 'FA Cup, Cúp Liên đoàn Anh, UEFA Cup', note: 'Ghi dấu ấn đậm nét với cú đúp quyết định ở chung kết FA Cup 2001 và cú ăn ba cúp cùng Liverpool.' },
    2002: { name: 'Ronaldo Nazário', nation: 'Brazil', flag: 'br', image: 'r9.png', club: 'Inter Milan / Real Madrid', pos: 'Tiền đạo cắm', season: '2001/02 – 2002', goals: '30 bàn', assists: '6 kiến tạo', matches: '44 trận', trophies: 'World Cup 2002, Cúp Liên lục địa', note: 'Vua phá lưới World Cup 2002 với 8 bàn thắng, hoàn tất màn tái xuất đỉnh cao sau chấn thương.' },
    2003: { name: 'Pavel Nedvěd', nation: 'CH Séc', flag: 'cz', image: 'nedved.png', club: 'Juventus', pos: 'Tiền vệ công / Cánh trái', season: '2002/03 – 2003', goals: '14 bàn', assists: '12 kiến tạo', matches: '53 trận', trophies: 'Serie A, Siêu Cúp Ý', note: 'Trụ cột tuyến giữa đưa Juventus giành Scudetto và vào tới chung kết UEFA Champions League 2003.' },
    2004: { name: 'Andriy Shevchenko', nation: 'Ukraine', flag: 'ua', image: 'shevchenko.png', club: 'AC Milan', pos: 'Tiền đạo cắm', season: '2003/04 – 2004', goals: '29 bàn', assists: '6 kiến tạo', matches: '48 trận', trophies: 'Serie A, Siêu Cúp châu Âu', note: 'Vua phá lưới Serie A mùa 2003/04 với 24 bàn, góp công lớn giúp AC Milan đăng quang.' },
    2005: { name: 'Ronaldinho', nation: 'Brazil', flag: 'br', image: 'ronaldinho.png', club: 'FC Barcelona', pos: 'Tiền vệ tấn công / Cánh trái', season: '2004/05 – 2005', goals: '26 bàn', assists: '19 kiến tạo', matches: '52 trận', trophies: 'La Liga, FIFA Confederations Cup', note: 'Ngôi sao sáng nhất La Liga 2004/05, mở ra chu kỳ thành công mới cho FC Barcelona.' },
    2006: { name: 'Fabio Cannavaro', nation: 'Ý', flag: 'it', image: 'cannavaro.png', club: 'Juventus / Real Madrid', pos: 'Trung vệ', season: '2005/06 – 2006', goals: '1 bàn', assists: '2 kiến tạo', matches: '54 trận', trophies: 'World Cup 2006', note: 'Đội trưởng ĐT Ý tại World Cup 2006, chỉ huy hàng thủ vững chắc suốt giải đấu.' },
    2007: { name: 'Kaká', nation: 'Brazil', flag: 'br', image: 'kaká.png', club: 'AC Milan', pos: 'Tiền vệ tấn công', season: '2006/07 – 2007', goals: '19 bàn', assists: '12 kiến tạo', matches: '51 trận', trophies: 'UEFA Champions League, Siêu Cúp châu Âu, FIFA Club World Cup', note: 'Vua phá lưới Champions League 2006/07 với 10 bàn, dẫn dắt AC Milan vô địch châu Âu.' },
    2008: { name: 'Cristiano Ronaldo', nation: 'Bồ Đào Nha', flag: 'pt', image: 'cr7_2008.png', club: 'Manchester United', pos: 'Tiền vệ cánh / Tiền đạo', season: '2007/08 – 2008', goals: '42 bàn (mùa 07/08)', assists: '8 kiến tạo', matches: '49 trận', trophies: 'Premier League, UEFA Champions League, FIFA Club World Cup', note: 'Giành cú đúp danh hiệu tập thể lớn cùng Man Utd và Chiếc Giày Vàng châu Âu.' },
    2009: { name: 'Lionel Messi', nation: 'Argentina', flag: 'ar', image: 'messi_2009.png', club: 'FC Barcelona', pos: 'Tiền đạo phải / Hộ công', season: '2008/09 – 2009', goals: '41 bàn (năm 2009)', assists: '13 kiến tạo', matches: '64 trận', trophies: 'La Liga, Copa del Rey, UEFA Champions League, Siêu Cúp châu Âu, FIFA Club World Cup', note: 'Góp công lớn vào cú ăn sáu lịch sử của Barcelona và giành Quả Bóng Vàng đầu tiên.' },
    2010: { name: 'Lionel Messi', nation: 'Argentina', flag: 'ar', image: 'messi_2009.png', club: 'FC Barcelona', pos: 'Tiền đạo / Hộ công', season: '2010', goals: '60 bàn', assists: '17 kiến tạo', matches: '64 trận', trophies: 'La Liga, Siêu Cúp Tây Ban Nha', note: 'Cán mốc 60 bàn thắng trong năm dương lịch 2010 và đoạt Chiếc Giày Vàng châu Âu.' },
    2011: { name: 'Lionel Messi', nation: 'Argentina', flag: 'ar', image: 'messi_2009.png', club: 'FC Barcelona', pos: 'Tiền đạo / Hộ công', season: '2011', goals: '59 bàn', assists: '30 kiến tạo', matches: '70 trận', trophies: 'La Liga, UEFA Champions League, Siêu Cúp Tây Ban Nha, Siêu Cúp châu Âu, FIFA Club World Cup', note: 'Đạt hiệu suất ghi bàn và kiến tạo cực cao trong năm Barcelona thâu tóm 5 danh hiệu.' },
    2012: { name: 'Lionel Messi', nation: 'Argentina', flag: 'ar', image: 'messi_2009.png', club: 'FC Barcelona', pos: 'Tiền đạo / Hộ công', season: '2012', goals: '91 bàn', assists: '22 kiến tạo', matches: '69 trận', trophies: 'Copa del Rey', note: 'Thiết lập kỷ lục 91 bàn thắng trong một năm dương lịch ở cấp CLB và đội tuyển.' },
    2013: { name: 'Cristiano Ronaldo', nation: 'Bồ Đào Nha', flag: 'pt', image: 'cr7_2008.png', club: 'Real Madrid', pos: 'Tiền đạo cánh trái / Tiền đạo', season: '2013', goals: '69 bàn', assists: '15 kiến tạo', matches: '59 trận', trophies: 'Siêu Cúp Tây Ban Nha', note: 'Duy trì hiệu suất ghi bàn bùng nổ suốt năm 2013 cho Real Madrid và ĐT Bồ Đào Nha.' },
    2014: { name: 'Cristiano Ronaldo', nation: 'Bồ Đào Nha', flag: 'pt', image: 'cr7_2008.png', club: 'Real Madrid', pos: 'Tiền đạo cánh trái / Tiền đạo', season: '2014', goals: '61 bàn', assists: '22 kiến tạo', matches: '60 trận', trophies: 'UEFA Champions League, Copa del Rey, Siêu Cúp châu Âu, FIFA Club World Cup', note: 'Vua phá lưới Champions League 2013/14 với 17 bàn, giúp Real Madrid giành La Décima.' },
    2015: { name: 'Lionel Messi', nation: 'Argentina', flag: 'ar', image: 'messi_2009.png', club: 'FC Barcelona', pos: 'Tiền đạo phải', season: '2015', goals: '52 bàn', assists: '26 kiến tạo', matches: '61 trận', trophies: 'La Liga, Copa del Rey, UEFA Champions League, Siêu Cúp châu Âu, FIFA Club World Cup', note: 'Hoàn tất cú ăn ba mùa 2014/15 và cùng Barcelona giành 5 danh hiệu trong năm 2015.' },
    2016: { name: 'Cristiano Ronaldo', nation: 'Bồ Đào Nha', flag: 'pt', image: 'cr7_2008.png', club: 'Real Madrid', pos: 'Tiền đạo / Cánh trái', season: '2016', goals: '55 bàn', assists: '17 kiến tạo', matches: '57 trận', trophies: 'UEFA Champions League, EURO 2016, Siêu Cúp châu Âu, FIFA Club World Cup', note: 'Vô địch Champions League cùng Real Madrid và lên ngôi EURO 2016 cùng ĐT Bồ Đào Nha.' },
    2017: { name: 'Cristiano Ronaldo', nation: 'Bồ Đào Nha', flag: 'pt', image: 'cr7_2008.png', club: 'Real Madrid', pos: 'Tiền đạo / Cánh trái', season: '2017', goals: '53 bàn', assists: '13 kiến tạo', matches: '59 trận', trophies: 'La Liga, UEFA Champions League, Siêu Cúp châu Âu, FIFA Club World Cup', note: 'Vua phá lưới Champions League 2016/17 và giành Quả Bóng Vàng thứ 5.' },
    2018: { name: 'Luka Modrić', nation: 'Croatia', flag: 'hr', image: 'modric.png', club: 'Real Madrid', pos: 'Tiền vệ trung tâm', season: '2018', goals: '4 bàn', assists: '10 kiến tạo', matches: '62 trận', trophies: 'UEFA Champions League, FIFA Club World Cup', note: 'Giành Quả Bóng Vàng World Cup 2018 khi đưa Croatia vào chung kết và vô địch C1 cùng Real Madrid.' },
    2019: { name: 'Lionel Messi', nation: 'Argentina', flag: 'ar', image: 'messi_2009.png', club: 'FC Barcelona', pos: 'Tiền đạo phải / Hộ công', season: '2019', goals: '50 bàn', assists: '18 kiến tạo', matches: '58 trận', trophies: 'La Liga', note: 'Giành Chiếc Giày Vàng châu Âu thứ 6 và trở thành cầu thủ đầu tiên có 6 Quả Bóng Vàng.' },
    2021: { name: 'Lionel Messi', nation: 'Argentina', flag: 'ar', image: 'messi_2009.png', club: 'Barcelona / PSG', pos: 'Tiền đạo phải / Hộ công', season: '2021', goals: '43 bàn', assists: '18 kiến tạo', matches: '61 trận', trophies: 'Copa América 2021, Copa del Rey', note: 'Giải cơn khát danh hiệu lớn cùng ĐT Argentina tại Copa América 2021 và nâng tổng số QBV lên 7.' },
    2022: { name: 'Karim Benzema', nation: 'Pháp', flag: 'fr', image: 'benzema.png', club: 'Real Madrid', pos: 'Tiền đạo cắm', season: '2021/22 – 2022', goals: '44 bàn (mùa 21/22)', assists: '15 kiến tạo', matches: '46 trận', trophies: 'La Liga, UEFA Champions League, Siêu Cúp châu Âu, UEFA Nations League', note: 'Đầu tàu ghi bàn mùa 2021/22 với 15 bàn ở Champions League, đưa Real Madrid lên ngôi vô địch.' },
    2023: { name: 'Lionel Messi', nation: 'Argentina', flag: 'ar', image: 'messi_2009.png', club: 'PSG / Inter Miami', pos: 'Tiền đạo / Hộ công', season: '2022/23 – 2023', goals: '38 bàn (mùa 22/23)', assists: '25 kiến tạo', matches: '54 trận', trophies: 'World Cup 2022, Ligue 1, Leagues Cup', note: 'Giành chức vô địch World Cup 2022 cùng ĐT Argentina và đoạt Quả Bóng Vàng thứ 8.' },
    2024: { name: 'Rodri', nation: 'Tây Ban Nha', flag: 'es', image: 'rodri.png', club: 'Manchester City', pos: 'Tiền vệ phòng ngự / Trung tâm', season: '2023/24 – 2024', goals: '12 bàn', assists: '14 kiến tạo', matches: '63 trận', trophies: 'Premier League, EURO 2024, Siêu Cúp châu Âu, FIFA Club World Cup', note: 'Nhân tố giữ nhịp tuyến giữa giúp Man City vô địch Anh và Tây Ban Nha đăng quang EURO 2024.' },
    2025: { name: 'Ousmane Dembélé', nation: 'Pháp', flag: 'fr', image: 'dembele.png', club: 'Paris Saint-Germain', pos: 'Tiền đạo cánh', season: '2024/25 – 2025', goals: '33 bàn (mùa 24/25)', assists: '15 kiến tạo', matches: '53 trận', trophies: 'Ligue 1, Coupe de France, UEFA Champions League', note: 'Mùa giải bùng nổ trên hàng công PSG với khả năng tạo đột biến cao ở cả giải quốc nội lẫn cúp châu Âu.' }
};

function openBallonDorDetail(year) {
    const info = BALLON_DOR_DETAILS[year];
    if (!info) return;
    activeModalType = 'ballonDor';
    activeModalId = year;

    const badgeEl = document.getElementById('modalBadge');
    const titleEl = document.getElementById('modalTitle');
    const bodyEl = document.getElementById('modalBody');

    if (badgeEl) badgeEl.textContent = `BALLON D'OR ${year}`;
    if (titleEl) titleEl.textContent = info.name;
    if (bodyEl) {
        bodyEl.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                <div class="md:col-span-7 flex flex-col justify-between space-y-4">
                    <div class="bg-ef-panel p-4 rounded-xl border border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div class="text-lg font-bold text-white">${info.name}</div>
                            <div class="text-xs text-slate-400 mt-0.5">${info.club} • ${info.nation} • ${info.season}</div>
                        </div>
                        <span class="px-3 py-1 rounded-lg bg-ef-lime text-black font-extrabold text-xs">${info.pos}</span>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div class="bg-ef-bg p-3.5 rounded-xl border border-white/10 text-center">
                            <div class="text-[11px] text-slate-400 uppercase tracking-wide">${t('bd_goals')}</div>
                            <div class="font-display font-extrabold text-2xl text-ef-lime mt-1">${info.goals}</div>
                        </div>
                        <div class="bg-ef-bg p-3.5 rounded-xl border border-white/10 text-center">
                            <div class="text-[11px] text-slate-400 uppercase tracking-wide">${t('bd_assists')}</div>
                            <div class="font-display font-extrabold text-2xl text-emerald-400 mt-1">${info.assists}</div>
                        </div>
                        <div class="bg-ef-bg p-3.5 rounded-xl border border-white/10 text-center">
                            <div class="text-[11px] text-slate-400 uppercase tracking-wide">${t('bd_matches')}</div>
                            <div class="font-display font-extrabold text-2xl text-white mt-1">${info.matches}</div>
                        </div>
                    </div>

                    <div class="bg-ef-bg p-4 rounded-xl border border-white/10 space-y-2 text-xs sm:text-sm">
                        <div class="text-slate-200"><span class="font-bold text-ef-lime">${t('bd_trophies')}</span> ${info.trophies}</div>
                        <div class="text-slate-400 leading-relaxed">${info.note}</div>
                    </div>
                </div>

                <div class="md:col-span-5 flex items-center justify-center">
                    <div class="player-flag-stage">
                        <div class="player-portrait-box">
                            <img
                                src="${info.image || ''}"
                                alt="${info.name}"
                                onerror="this.classList.add('hidden')"
                                class="portrait-photo"
                            >
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    toggleEl('mainModal', true);
}

function syncBallonDorHoverButtons() {
    const items = document.querySelectorAll('#ballonDorList > li');
    items.forEach((li) => {
        const btn = li.querySelector('button[onclick*="openBallonDorDetail"]');
        if (btn && !btn.classList.contains('qbv-detail-btn')) {
            btn.classList.add('qbv-detail-btn');
        }
    });
}

// BIND TO WINDOW SCOPE
window.state = state;
window.setLanguage = setLanguage;
window.toggleLanguage = toggleLanguage;
window.renderPlayers = renderPlayers;
window.openAuthModal = openAuthModal;
window.setAuthModalOpen = setAuthModalOpen;
window.handleAuthSubmit = handleAuthSubmit;
window.handleSignOut = handleSignOut;
window.resetAll = resetAll;
window.switchNavTab = switchNavTab;
window.openPlayer = openPlayer;
window.changeLevel = changeLevel;
window.openManager = openManager;
window.closeModal = closeModal;
window.closeSubModal = closeSubModal;
window.loadPlayerProfile = loadPlayerProfile;
window.handleLevelSliderInput = handleLevelSliderInput;
window.renderPlayerModal = renderPlayerModal;
window.autoAllocate = autoAllocate;
window.resetPts = resetPts;
window.stepPt = stepPt;
window.openBoosterPicker = openBoosterPicker;
window.setBooster = setBooster;
window.openPosModal = openPosModal;
window.togglePosToken = togglePosToken;
window.toggleShowAllPlayers = toggleShowAllPlayers;
window.handleSearch = handleSearch;
window.openBallonDorDetail = openBallonDorDetail;

// RENDER NGAY LẬP TỨC
applyStaticTranslations();
renderFilters();
renderPlayers();
renderManagers();
