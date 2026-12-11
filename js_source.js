import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDzqPgVWaP10gIrNR51qtc3zmenwFzQWYE",
    authDomain: "efhub-b50f0.firebaseapp.com",
    projectId: "efhub-b50f0",
    storageBucket: "efhub-b50f0.firebasestorage.app",
    messagingSenderId: "526222746302",
    appId: "1:526222746302:web:c23117488cb997ba7834ef",
    measurementId: "G-Q06PQ1PNPB"
  };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let state = { search: '', pos: 'ALL', card: 'ALL', showAll: false, player: null, level: 1, b1: null, b2: null, posTokens: [], pts: {} };
let currentAuthMode = 'signup', currentUser = null, currentUserProfile = null;
const CATS = ['shooting', 'passing', 'dribbling', 'dexterity', 'lowerBody', 'aerial', 'defending', 'gk1', 'gk2', 'gk3'];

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

const buildStats = (type, boost = 0) => {
    const arr = ARCHETYPES[type] || ARCHETYPES.wizard;
    return Object.fromEntries(STAT_KEYS.map((k, i) => [k, arr[i] > 45 ? Math.min(99, arr[i] + boost) : arr[i]]));
};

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
    { id: 1, name: "Pep Guardiola", image: "pep.png", club: "Manchester B", booster: "+1 Tight Possession", desc: "Increases Tight Possession by +1 for all players.", style: "Possession Game", prof: { Possession: 88, QuickCounter: 74, LongBallCounter: 55, OutWide: 76, LongBall: 48 } },
    { id: 2, name: "Xabi Alonso", image: "alonso.png", club: "Leverkusen", booster: "+1 Acceleration", desc: "Increases Acceleration by +1 for all players.", style: "Quick Counter", prof: { Possession: 80, QuickCounter: 88, LongBallCounter: 72, OutWide: 78, LongBall: 54 } },
    { id: 3, name: "Carlo Ancelotti", image: "ancelotti.png", club: "Madrid Chamartin", booster: "+1 Ball Control", desc: "Increases Ball Control by +1 for all players.", style: "Long Ball Counter", prof: { Possession: 82, QuickCounter: 87, LongBallCounter: 88, OutWide: 75, LongBall: 65 } }
];

const triggerTranslate = () => window.translatePageNow?.();
const setModalOpen = (id, show) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('hidden', !show);
    el.classList.toggle('flex', show);
};
const closeModal = () => setModalOpen('mainModal', false);
const closeSubModal = () => setModalOpen('subModal', false);
const setAuthModalOpen = (isOpen) => setModalOpen('authModal', isOpen);
const resetAll = () => { window.location.href = 'index.html'; };
const openPlayer = (id) => { window.location.href = `player.html?id=${id}`; };
const toggleShowAllPlayers = () => { state.showAll = !state.showAll; renderPlayers(); };

function renderFilters() {
    const el = document.getElementById('filterBars');
    if (!el) return;
    const positions = ['ALL', 'CF', 'SS', 'RWF', 'LWF', 'AMF', 'CMF', 'DMF', 'CB', 'LB', 'GK'];
    const cards = ['ALL', 'BigTime', 'Epic', 'Legend', 'ShowTime', 'Trending'];
    el.innerHTML = `
        <select onchange="state.pos=this.value; renderPlayers()" class="bg-ef-surface border border-white/10 rounded-lg px-2.5 py-1.5 text-xs outline-none">
            ${positions.map(p => `<option value="${p}" ${state.pos===p?'selected':''}>POS: ${p}</option>`).join('')}
        </select>
        <select onchange="state.card=this.value; renderPlayers()" class="bg-ef-surface border border-white/10 rounded-lg px-2.5 py-1.5 text-xs outline-none">
            ${cards.map(c => `<option value="${c}" ${state.card===c?'selected':''}>CARD: ${c}</option>`).join('')}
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
            ? `Show less <i class="fa-solid fa-arrow-up ml-1"></i>`
            : `See all new players (${list.length}) <i class="fa-solid fa-arrow-right ml-1"></i>`;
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
        `).join('') : `<p class="col-span-full text-center text-slate-400 py-8 text-sm">No players found.</p>`;
    }
    triggerTranslate();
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
    triggerTranslate();
}

const resetPts = () => CATS.forEach(c => state.pts[c] = 0);
const getAvailPts = () => (state.level - 1) * 2;
const getStepCost = (lvl) => lvl <= 4 ? 1 : lvl <= 8 ? 2 : 3;
const getUsedPts = () => CATS.reduce((sum, c) => {
    for (let i = 1; i <= (state.pts[c] || 0); i++) sum += getStepCost(i);
    return sum;
}, 0);

const clampPtsToAvail = () => {
    while (getUsedPts() > getAvailPts()) {
        const k = CATS.find(c => state.pts[c] > 0);
        if (!k) break;
        state.pts[k]--;
    }
};

function autoAllocate() {
    resetPts();
    const pos = state.player.pos;
    const order = pos === 'GK' ? ['gk1','gk2','gk3','aerial']
        : ['CB','LB','RB','DMF'].includes(pos) ? ['defending','lowerBody','aerial','dexterity','passing']
        : ['shooting','dribbling','dexterity','lowerBody','passing','aerial'];
    let added;
    do {
        added = false;
        for (const c of order) {
            if (state.pts[c] < 12 && getUsedPts() + getStepCost(state.pts[c] + 1) <= getAvailPts()) {
                state.pts[c]++;
                added = true;
            }
        }
    } while (added);
}

function calcStats() {
    const p = state.player, pt = state.pts, s = { ...p.baseStats };
    const add = (keys, val) => keys.forEach(k => s[k] = Math.min(99, s[k] + val));
    add(['finishing','placeKicking','curl'], pt.shooting); add(['lowPass','loftedPass'], pt.passing);
    add(['ballControl','dribbling','tightPossession'], pt.dribbling); add(['attackingAwareness','acceleration','balance'], pt.dexterity);
    add(['speed','kickingPower','stamina'], pt.lowerBody); add(['heading','jump','physicalContact'], pt.aerial);
    add(['defensiveAwareness','tackling','aggression','defensiveEngagement'], pt.defending);
    add(['gkAwareness','jump'], pt.gk1); add(['gkParrying','gkReach'], pt.gk2); add(['gkCatching','gkReflexes'], pt.gk3);
    [state.b1, state.b2].forEach(b => b && Object.entries(b.stats).forEach(([k, v]) => s[k] = Math.min(99, s[k] + v)));
    const maxPts = (p.maxLvl - 1) * 2;
    const ratio = maxPts ? Math.min(1, getUsedPts() / maxPts) : 1;
    const ovr = Math.round(p.baseOvr + (p.maxOvr - p.baseOvr) * ratio) + (state.b1 ? 1 : 0) + (state.b2 ? 1 : 0);
    return { s, ovr };
}

function switchNavTab(tab) {
    const map = { players: 'navPlayersBtn', managers: 'navManagersBtn', ballondor: 'navBallonDorBtn', goals: 'navGoalsBtn', news: 'navNewsBtn' };
    const secs = { players: 'playersSection', managers: 'managersSection', ballondor: 'ballonDorSection', goals: 'messi2012Section', news: 'sportsNewsSection' };
    Object.entries(map).forEach(([k, id]) => {
        const btn = document.getElementById(id);
        if (btn) btn.className = (tab !== 'home' && k === tab) ? 'text-ef-lime font-bold transition cursor-pointer' : 'text-slate-400 hover:text-ef-lime transition cursor-pointer';
    });
    if (tab === 'home') {
        Object.assign(state, { search: '', pos: 'ALL', card: 'ALL', showAll: false });
        ['topSearch', 'heroSearch'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
        renderFilters(); renderPlayers(); renderManagers();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        document.getElementById(secs[tab])?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

const getActiveBoosterStatBonuses = () => {
    const bonuses = {};
    [state.b1, state.b2].forEach(b => b?.stats && Object.entries(b.stats).forEach(([k, v]) => bonuses[k] = (bonuses[k] || 0) + v));
    return bonuses;
};

function renderPlayerModal() {
    const p = state.player, { s, ovr } = calcStats(), avail = getAvailPts(), used = getUsedPts();
    const posCell = (code) => {
        const isFull = p.fullPos.includes(code) || state.posTokens.includes(code), isSec = p.secPos.includes(code);
        const r = code === p.pos ? ovr : isFull ? ovr - 1 : isSec ? ovr - 4 : (p.pos === 'GK' || code === 'GK' ? 48 : ovr - 14);
        const cls = isFull ? 'bg-emerald-400 text-black font-extrabold' : isSec ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40' : 'bg-white/5 text-slate-500';
        return `<div onclick="openPosModal()" class="${cls} rounded py-1 text-center cursor-pointer"><div class="text-[9px]">${code}</div><div class="font-display text-sm leading-none">${r}</div></div>`;
    };
    const cats = p.pos === 'GK'
        ? [['gk1', 'GK 1'], ['gk2', 'GK 2'], ['gk3', 'GK 3'], ['aerial', 'Aerial']]
        : [['shooting', 'Shooting'], ['passing', 'Passing'], ['dribbling', 'Dribbling'], ['dexterity', 'Dexterity'], ['lowerBody', 'Lower Body'], ['aerial', 'Aerial'], ['defending', 'Defending']];
    const boosterBonuses = getActiveBoosterStatBonuses();
    const groups = [
        ['Attacking', ['attackingAwareness','ballControl','dribbling','tightPossession','lowPass','loftedPass','finishing','heading','placeKicking','curl']],
        ['Physical',  ['speed','acceleration','kickingPower','jump','physicalContact','balance','stamina']],
        ['Def & GK',  ['defensiveAwareness','tackling','aggression','defensiveEngagement','gkAwareness','gkCatching','gkParrying','gkReflexes','gkReach']]
    ];
    const infoCards = [
        ['Height', `${p.height}cm`, 'text-white'],
        ['Weight', `${p.weight || 75}kg`, 'text-white'],
        ['Age', p.age, 'text-white'],
        ['Foot', p.foot, 'text-white'],
        ['Condition', p.condition || 'B', p.condition === 'A' ? 'text-emerald-400 font-extrabold' : 'text-ef-lime font-extrabold']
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
                                    <div class="flex justify-center gap-0.5 mt-1 text-[8px] text-amber-400">${'<i class="fa-solid fa-star"></i>'.repeat(5)}</div>
                                </div>
                            </div>
                        </div>
                        <div class="col-span-3 flex flex-col justify-between gap-1">
                            ${infoCards.map(([lbl, val, cls]) => `<div class="bg-ef-bg border border-white/10 rounded-lg py-1 px-1.5 text-center"><div class="text-[9px] text-slate-400 leading-tight">${lbl}</div><div class="text-[11px] font-bold ${cls} leading-tight">${val}</div></div>`).join('')}
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 pt-1">
                        <button onclick="openBoosterPicker(1)" class="flex-1 min-w-0 bg-ef-bg hover:bg-white/5 border border-white/10 hover:border-cyan-400 px-2.5 py-2 rounded-xl flex items-center justify-between gap-1 transition">
                            <span class="text-[11px] font-bold text-cyan-400 truncate">${state.b1 ? state.b1.name : 'Booster 1'}</span>
                            <i class="fa-solid fa-chevron-down text-[9px] text-slate-400 shrink-0"></i>
                        </button>
                        <div class="flex items-center gap-1 shrink-0 px-1">
                            <span class="w-6 h-6 rounded-lg ${state.b1 ? 'bg-cyan-400/20 border-cyan-400 text-cyan-300' : 'bg-ef-bg border-white/10 text-slate-600'} border flex items-center justify-center text-xs"><i class="fa-solid fa-hexagon-nodes"></i></span>
                            <span class="w-6 h-6 rounded-lg ${state.b2 ? 'bg-ef-lime/20 border-ef-lime text-ef-lime' : 'bg-ef-bg border-white/10 text-slate-600'} border flex items-center justify-center text-xs"><i class="fa-solid fa-hexagon-nodes"></i></span>
                        </div>
                        <button onclick="openBoosterPicker(2)" class="flex-1 min-w-0 bg-ef-bg hover:bg-white/5 border border-white/10 hover:border-ef-lime px-2.5 py-2 rounded-xl flex items-center justify-between gap-1 transition">
                            <span class="text-[11px] font-bold ${state.b2 ? 'text-ef-lime' : 'text-slate-400'} truncate">${state.b2 ? state.b2.name : 'Booster 2'}</span>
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
                    <button onclick="openPosModal()" class="w-full py-1.5 rounded bg-white/5 hover:bg-white/10 text-xs font-semibold text-ef-lime">Position Boosters (${state.posTokens.length}/2)</button>
                </div>
                <div class="md:col-span-3 bg-ef-bg p-3 rounded-xl border border-white/5 flex flex-col justify-between space-y-2">
                    <div>
                        <div class="flex justify-between text-xs font-bold mb-1">
                            <span id="lvlText" class="text-ef-lime">Lv.${state.level}/${p.maxLvl}</span>
                            <span>Pts: <b id="ptsText" class="text-ef-lime">${avail - used}</b>/${avail}</span>
                        </div>
                        <input type="range" min="1" max="${p.maxLvl}" value="${state.level}" oninput="handleLevelSliderInput(this.value)" onchange="renderPlayerModal()" class="ef-slider">
                        <div class="flex gap-1.5 mt-2">
                            <button onclick="autoAllocate(); renderPlayerModal()" class="flex-1 py-1 rounded bg-ef-lime text-black font-bold text-[11px]">Auto</button>
                            <button onclick="resetPts(); renderPlayerModal()" class="flex-1 py-1 rounded bg-white/10 text-[11px]">Reset</button>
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
                        <h4 class="font-display font-bold text-sm text-ef-lime uppercase border-b border-white/10 pb-1.5 mb-2">${title}</h4>
                        ${keys.map(k => {
                            const v = s[k], bVal = boosterBonuses[k] || 0;
                            const cls = v >= 90 ? 'stat-90' : v >= 80 ? 'stat-80' : v >= 70 ? 'stat-70' : 'stat-low';
                            const label = k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
                            return `<div class="flex justify-between items-center text-xs py-0.5"><span class="text-slate-400">${label}</span><div class="flex items-center gap-1.5">${bVal > 0 ? `<span class="text-[10px] font-bold text-ef-lime bg-ef-lime/10 px-1 rounded">+${bVal}</span>` : ''}<span class="font-mono ${cls}">${v}</span></div></div>`;
                        }).join('')}
                    </div>
                `).join('')}
            </div>
            <div class="flex flex-wrap gap-1.5">${p.skills.map(sk => `<span class="px-2.5 py-1 rounded-md bg-ef-panel text-xs font-medium">${sk}</span>`).join('')}</div>
        `;
    }
    triggerTranslate();
}

function handleLevelSliderInput(val) {
    state.level = parseInt(val, 10);
    clampPtsToAvail();
    const { ovr } = calcStats(), avail = getAvailPts(), used = getUsedPts();
    const setTxt = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
    setTxt('lvlText', `Lv.${state.level}/${state.player.maxLvl}`);
    setTxt('ptsText', `${avail - used}`);
    setTxt('ovrText', ovr);
}

function changeLevel(val) { state.level = +val; clampPtsToAvail(); renderPlayerModal(); }
function stepPt(cat, delta) {
    if (delta > 0) {
        if (state.pts[cat] >= 12 || getUsedPts() + getStepCost(state.pts[cat] + 1) > getAvailPts()) return toast('Not enough points!');
        state.pts[cat]++;
    } else if (state.pts[cat] > 0) state.pts[cat]--;
    renderPlayerModal();
}

function openBoosterPicker(slot) {
    const cur = slot === 1 ? state.b1 : state.b2;
    document.getElementById('subModalTitle').textContent = `Select Booster (Slot ${slot})`;
    document.getElementById('subModalBody').innerHTML = `${cur ? `<button onclick="setBooster(${slot}, null)" class="w-full py-2 rounded-lg bg-rose-500/20 text-rose-300 text-xs font-bold">Remove Booster</button>` : ''}${BOOSTERS.map(b => `<div onclick="setBooster(${slot}, '${b.id}')" class="p-3 rounded-xl cursor-pointer border ${cur?.id===b.id ? 'border-ef-lime bg-ef-lime/10' : 'border-white/10 bg-ef-panel hover:border-white/30'}"><div class="font-bold text-xs mb-1">${b.name}</div><div class="text-[11px] text-slate-400">${Object.keys(b.stats).map(k => k.replace(/([A-Z])/g,' $1') + ' +1').join(' • ')}</div></div>`).join('')}`;
    setModalOpen('subModal', true);
    window.translateAllModalsNow?.();
}

function setBooster(slot, id) {
    const b = id ? BOOSTERS.find(x => x.id === id) : null;
    if (slot === 1) state.b1 = b; else state.b2 = b;
    closeSubModal();
    renderPlayerModal();
}

function openPosModal() {
    const sec = state.player.secPos;
    document.getElementById('subModalTitle').textContent = `Position Boosters (${state.posTokens.length}/2)`;
    document.getElementById('subModalBody').innerHTML = sec.length
        ? sec.map(pos => {
            const active = state.posTokens.includes(pos);
            return `<button onclick="togglePosToken('${pos}')" class="w-full p-3 rounded-xl border flex justify-between items-center ${active ? 'border-emerald-400 bg-emerald-400/15' : 'border-white/10 bg-ef-panel'}"><span class="font-bold text-sm">${pos}</span><span class="text-xs font-bold ${active ? 'text-emerald-400' : 'text-slate-400'}">${active ? 'Full (Boosted)' : 'Secondary'}</span></button>`;
        }).join('')
        : `<p class="text-xs text-slate-400 text-center py-4">No secondary positions available.</p>`;
    setModalOpen('subModal', true);
    window.translateAllModalsNow?.();
}

function togglePosToken(pos) {
    const idx = state.posTokens.indexOf(pos);
    if (idx > -1) state.posTokens.splice(idx, 1);
    else if (state.posTokens.length < 2) state.posTokens.push(pos);
    else return toast('Max 2 Position tokens!');
    openPosModal(); renderPlayerModal();
}

function openManager(id) {
    const m = MANAGERS.find(x => x.id === id);
    if (!m) return;
    document.getElementById('modalBadge').textContent = 'MANAGER';
    document.getElementById('modalTitle').textContent = m.name;
    document.getElementById('modalBody').innerHTML = `<div class="flex items-center gap-4 bg-ef-panel p-4 rounded-xl"><img src="${m.image}" onerror="this.classList.add('hidden')" class="w-16 h-16 rounded-xl object-cover bg-ef-bg"><div class="space-y-1 text-xs"><div>Club: <b>${m.club}</b></div><div class="text-ef-lime font-bold">Booster: ${m.booster}</div><div class="text-slate-400">${m.desc}</div></div></div><div class="space-y-2.5 bg-ef-bg p-4 rounded-xl">${Object.entries(m.prof).map(([k, v]) => `<div><div class="flex justify-between text-xs font-bold mb-1"><span>${k.replace(/([A-Z])/g,' $1')}</span><span class="${v>=85?'text-ef-lime':''}">${v}</span></div><div class="h-1.5 bg-ef-panel rounded-full overflow-hidden"><div class="h-full ${v>=85?'bg-ef-lime':'bg-sky-500'}" style="width:${v}%"></div></div></div>`).join('')}</div>`;
    setModalOpen('mainModal', true);
    window.translateAllModalsNow?.();
}

function loadPlayerProfile(id) {
    const found = PLAYERS.find(p => p.id === id);
    if (!found) return;
    Object.assign(state, { player: found, level: found.maxLvl, b1: BOOSTERS.find(b => b.id === found.booster) || null, b2: null, posTokens: [] });
    autoAllocate();
    document.getElementById('playerDetailContainer').innerHTML = `
        <div class="flex items-center justify-between bg-ef-panel px-5 py-3.5 rounded-2xl border border-white/10">
            <span class="text-xs font-extrabold uppercase px-2.5 py-1 rounded bg-ef-lime text-black">${state.player.card} • ${state.player.eraDate}</span>
            <h1 class="font-display font-extrabold italic text-2xl uppercase">${state.player.name} (${state.player.pos})</h1>
        </div>
        <div id="modalBody" class="space-y-5"></div>
    `;
    renderPlayerModal();
    triggerTranslate();
}

function handleSearch(val) {
    state.search = val.trim().toLowerCase();
    ['topSearch', 'heroSearch'].forEach(id => { const el = document.getElementById(id); if (el) el.value = val; });
    renderPlayers(); renderManagers();
}

async function saveUserProfile(user, username) {
    const cleanName = (username || user.email?.split('@')[0] || 'Manager').trim();
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    const now = new Date().toISOString();
    const profileData = snap.exists()
        ? { ...snap.data(), username: username ? cleanName : (snap.data().username || cleanName), email: user.email || snap.data().email || '', updatedAt: now }
        : { username: cleanName, email: user.email || '', savedBuilds: [], createdAt: now, updatedAt: now };
    await setDoc(userRef, profileData, { merge: true });
    return profileData;
}

async function loadUserProfile(user) {
    const snap = await getDoc(doc(db, 'users', user.uid));
    return snap.exists() ? snap.data() : { username: user.email?.split('@')[0] || 'Manager', email: user.email || '', savedBuilds: [] };
}

function updateAuthUI() {
    const container = document.getElementById('authNavContainer');
    if (!container) return;
    if (currentUser) {
        const displayName = currentUserProfile?.username || currentUser.displayName || currentUser.email?.split('@')[0] || 'User';
        container.innerHTML = `<div class="flex items-center gap-2 bg-ef-panel px-3 py-1 rounded-full border border-ef-lime/40"><i class="fa-solid fa-user-check text-ef-lime text-xs"></i><span class="text-xs font-bold text-white">${displayName}</span><button type="button" id="signOutBtn" title="Sign Out" class="text-slate-400 hover:text-rose-400 ml-1 transition cursor-pointer"><i class="fa-solid fa-right-from-bracket text-xs"></i></button></div>`;
    } else {
        container.innerHTML = `<button type="button" id="openSignInBtn" onclick="openAuthModal('signin')" class="bg-ef-surface hover:bg-white/10 text-white font-bold text-xs px-3.5 py-1.5 rounded-full border border-white/10 transition cursor-pointer">Sign In</button><button type="button" id="openSignUpBtn" onclick="openAuthModal('signup')" class="bg-ef-lime hover:bg-ef-limeHover text-black font-bold text-xs px-3.5 py-1.5 rounded-full transition shadow-md cursor-pointer">Sign Up</button>`;
    }
    triggerTranslate();
}

function openAuthModal(mode, preserveInputs = false) {
    currentAuthMode = mode;
    const isSignUp = mode === 'signup';
    const els = {
        emailGroup: document.getElementById('emailFieldGroup'),
        usernameGroup: document.getElementById('usernameFieldGroup'),
        emailInput: document.getElementById('authEmail'),
        usernameInput: document.getElementById('authUsername'),
        passwordInput: document.getElementById('authPassword'),
        subtitle: document.getElementById('authSubtitle'),
        submitBtn: document.getElementById('authSubmitBtn'),
        toggleText: document.getElementById('authToggleText'),
        toggleBtn: document.getElementById('authToggleBtn')
    };
    if (!preserveInputs) [els.emailInput, els.usernameInput, els.passwordInput].forEach(i => { if (i) i.value = ''; });
    els.emailGroup?.classList.remove('hidden');
    els.usernameGroup?.classList.toggle('hidden', !isSignUp);
    if (els.emailInput) els.emailInput.required = true;
    if (els.usernameInput) els.usernameInput.required = isSignUp;
    if (els.subtitle) els.subtitle.textContent = isSignUp ? 'Create a cloud account to sync your builds' : 'Sign in with your email to access cloud squads';
    if (els.submitBtn) els.submitBtn.textContent = isSignUp ? 'Create Account' : 'Sign In';
    if (els.toggleText) els.toggleText.textContent = isSignUp ? 'Already have an account?' : "Don't have an account?";
    if (els.toggleBtn) els.toggleBtn.textContent = isSignUp ? 'Sign In' : 'Sign Up';
    setAuthModalOpen(true);
    window.translateAllModalsNow?.();
}

async function handleAuthSubmit(e) {
    e.preventDefault();
    const pass = document.getElementById('authPassword')?.value.trim() || '';
    const usernameInput = document.getElementById('authUsername')?.value.trim() || '';
    const emailInput = document.getElementById('authEmail')?.value.trim() || '';
    const submitBtn = document.getElementById('authSubmitBtn');
    if (!emailInput || !pass) return toast('Please enter both Email and Password!');

    const originalText = submitBtn?.textContent || 'Sign In';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Signing...'; }

    try {
        if (currentAuthMode === 'signup') {
            const cred = await createUserWithEmailAndPassword(auth, emailInput, pass);
            currentUser = cred.user;
            currentUserProfile = await saveUserProfile(cred.user, usernameInput);
            updateAuthUI(); setAuthModalOpen(false);
            toast(`Registration successful! Welcome ${currentUserProfile.username}`);
        } else {
            const cred = await signInWithEmailAndPassword(auth, emailInput, pass);
            currentUser = cred.user;
            const snap = await getDoc(doc(db, 'users', cred.user.uid));
            currentUserProfile = { ...(snap.exists() ? snap.data() : {}), username: snap.data()?.username || cred.user.email.split('@')[0], email: cred.user.email };
            updateAuthUI(); setAuthModalOpen(false);
            toast(`Signed in successfully! Welcome ${currentUserProfile.username}`);
            loadUserProfile(cred.user).then(p => { currentUserProfile = p; updateAuthUI(); }).catch(() => {});
        }
    } catch (err) {
        toast(`Error: ${err.message}`);
    } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalText; }
    }
}

async function handleSignOut() {
    try {
        await signOut(auth);
        currentUser = currentUserProfile = null;
        updateAuthUI();
        toast('Signed out.');
    } catch (err) {
        toast(`Sign out error: ${err.message}`);
    }
}

onAuthStateChanged(auth, async (user) => {
    currentUser = user || null;
    if (user) {
        try { currentUserProfile = await loadUserProfile(user); }
        catch (_) { currentUserProfile = { username: user.email?.split('@')[0] || 'Manager', email: user.email || '' }; }
    } else currentUserProfile = null;
    updateAuthUI();
});

function toast(msg) {
    const tEl = document.getElementById('toast'), msgEl = document.getElementById('toastMsg');
    if (!tEl || !msgEl) return;
    msgEl.textContent = msg;
    tEl.classList.remove('translate-y-20', 'opacity-0');
    setTimeout(() => tEl.classList.add('translate-y-20', 'opacity-0'), 2200);
}

const bd = (name, nation, flag, image, club, pos, season, goals, assists, matches, trophies, note) =>
    ({ name, nation, flag, image, club, pos, season, goals, assists, matches, trophies, note });

const BALLON_DOR_DETAILS = {
    2000: bd('Luís Figo', 'Bồ Đào Nha', 'pt', 'figo.png', 'Barcelona / Real Madrid', 'Tiền vệ cánh', '1999/00 – 2000', '14 bàn', '18 kiến tạo', '54 trận', 'Siêu Cúp Tây Ban Nha', 'Nhạc trưởng cánh phải nổi bật bậc nhất châu Âu giai đoạn chuyển giao thế kỷ trước khi gia nhập Real Madrid.'),
    2001: bd('Michael Owen', 'Anh', 'gb-eng', 'owen.png', 'Liverpool', 'Tiền đạo cắm', '2000/01 – 2001', '28 bàn', '7 kiến tạo', '52 trận', 'FA Cup, Cúp Liên đoàn Anh, UEFA Cup', 'Ghi dấu ấn đậm nét với cú đúp quyết định ở chung kết FA Cup 2001 và cú ăn ba cúp cùng Liverpool.'),
    2002: bd('Ronaldo Nazário', 'Brazil', 'br', 'r9.png', 'Inter Milan / Real Madrid', 'Tiền đạo cắm', '2001/02 – 2002', '30 bàn', '6 kiến tạo', '44 trận', 'World Cup 2002, Cúp Liên lục địa', 'Vua phá lưới World Cup 2002 với 8 bàn thắng, hoàn tất màn tái xuất đỉnh cao sau chấn thương.'),
    2003: bd('Pavel Nedvěd', 'CH Séc', 'cz', 'nedved.png', 'Juventus', 'Tiền vệ công / Cánh trái', '2002/03 – 2003', '14 bàn', '12 kiến tạo', '53 trận', 'Serie A, Siêu Cúp Ý', 'Trụ cột tuyến giữa đưa Juventus giành Scudetto và vào tới chung kết UEFA Champions League 2003.'),
    2004: bd('Andriy Shevchenko', 'Ukraine', 'ua', 'shevchenko.png', 'AC Milan', 'Tiền đạo cắm', '2003/04 – 2004', '29 bàn', '6 kiến tạo', '48 trận', 'Serie A, Siêu Cúp châu Âu', 'Vua phá lưới Serie A mùa 2003/04 với 24 bàn, góp công lớn giúp AC Milan đăng quang.'),
    2005: bd('Ronaldinho', 'Brazil', 'br', 'ronaldinho.png', 'FC Barcelona', 'Tiền vệ tấn công / Cánh trái', '2004/05 – 2005', '26 bàn', '19 kiến tạo', '52 trận', 'La Liga, FIFA Confederations Cup', 'Ngôi sao sáng nhất La Liga 2004/05, mở ra chu kỳ thành công mới cho FC Barcelona.'),
    2006: bd('Fabio Cannavaro', 'Ý', 'it', 'cannavaro.png', 'Juventus / Real Madrid', 'Trung vệ', '2005/06 – 2006', '1 bàn', '2 kiến tạo', '54 trận', 'World Cup 2006', 'Đội trưởng ĐT Ý tại World Cup 2006, chỉ huy hàng thủ vững chắc suốt giải đấu.'),
    2007: bd('Kaká', 'Brazil', 'br', 'kaká.png', 'AC Milan', 'Tiền vệ tấn công', '2006/07 – 2007', '19 bàn', '12 kiến tạo', '51 trận', 'UEFA Champions League, Siêu Cúp châu Âu, FIFA Club World Cup', 'Vua phá lưới Champions League 2006/07 với 10 bàn, dẫn dắt AC Milan vô địch châu Âu.'),
    2008: bd('Cristiano Ronaldo', 'Bồ Đào Nha', 'pt', 'cr7_2008.png', 'Manchester United', 'Tiền vệ cánh / Tiền đạo', '2007/08 – 2008', '42 bàn (mùa 07/08)', '8 kiến tạo', '49 trận', 'Premier League, UEFA Champions League, FIFA Club World Cup', 'Giành cú đúp danh hiệu tập thể lớn cùng Man Utd và Chiếc Giày Vàng châu Âu.'),
    2009: bd('Lionel Messi', 'Argentina', 'ar', 'messi_2009.png', 'FC Barcelona', 'Tiền đạo phải / Hộ công', '2008/09 – 2009', '41 bàn (năm 2009)', '13 kiến tạo', '64 trận', 'La Liga, Copa del Rey, UEFA Champions League, Siêu Cúp châu Âu, FIFA Club World Cup', 'Góp công lớn vào cú ăn sáu lịch sử của Barcelona và giành Quả Bóng Vàng đầu tiên.'),
    2010: bd('Lionel Messi', 'Argentina', 'ar', 'messi_2009.png', 'FC Barcelona', 'Tiền đạo / Hộ công', '2010', '60 bàn', '17 kiến tạo', '64 trận', 'La Liga, Siêu Cúp Tây Ban Nha', 'Cán mốc 60 bàn thắng trong năm dương lịch 2010 và đoạt Chiếc Giày Vàng châu Âu.'),
    2011: bd('Lionel Messi', 'Argentina', 'ar', 'messi_2009.png', 'FC Barcelona', 'Tiền đạo / Hộ công', '2011', '59 bàn', '30 kiến tạo', '70 trận', 'La Liga, UEFA Champions League, Siêu Cúp Tây Ban Nha, Siêu Cúp châu Âu, FIFA Club World Cup', 'Đạt hiệu suất ghi bàn và kiến tạo cực cao trong năm Barcelona thâu tóm 5 danh hiệu.'),
    2012: bd('Lionel Messi', 'Argentina', 'ar', 'messi_2009.png', 'FC Barcelona', 'Tiền đạo / Hộ công', '2012', '91 bàn', '22 kiến tạo', '69 trận', 'Copa del Rey', 'Thiết lập kỷ lục 91 bàn thắng trong một năm dương lịch ở cấp CLB và đội tuyển.'),
    2013: bd('Cristiano Ronaldo', 'Bồ Đào Nha', 'pt', 'cr7_2008.png', 'Real Madrid', 'Tiền đạo cánh trái / Tiền đạo', '2013', '69 bàn', '15 kiến tạo', '59 trận', 'Siêu Cúp Tây Ban Nha', 'Duy trì hiệu suất ghi bàn bùng nổ suốt năm 2013 cho Real Madrid và ĐT Bồ Đào Nha.'),
    2014: bd('Cristiano Ronaldo', 'Bồ Đào Nha', 'pt', 'cr7_2008.png', 'Real Madrid', 'Tiền đạo cánh trái / Tiền đạo', '2014', '61 bàn', '22 kiến tạo', '60 trận', 'UEFA Champions League, Copa del Rey, Siêu Cúp châu Âu, FIFA Club World Cup', 'Vua phá lưới Champions League 2013/14 với 17 bàn, giúp Real Madrid giành La Décima.'),
    2015: bd('Lionel Messi', 'Argentina', 'ar', 'messi_2009.png', 'FC Barcelona', 'Tiền đạo phải', '2015', '52 bàn', '26 kiến tạo', '61 trận', 'La Liga, Copa del Rey, UEFA Champions League, Siêu Cúp châu Âu, FIFA Club World Cup', 'Hoàn tất cú ăn ba mùa 2014/15 và cùng Barcelona giành 5 danh hiệu trong năm 2015.'),
    2016: bd('Cristiano Ronaldo', 'Bồ Đào Nha', 'pt', 'cr7_2008.png', 'Real Madrid', 'Tiền đạo / Cánh trái', '2016', '55 bàn', '17 kiến tạo', '57 trận', 'UEFA Champions League, EURO 2016, Siêu Cúp châu Âu, FIFA Club World Cup', 'Vô địch Champions League cùng Real Madrid và lên ngôi EURO 2016 cùng ĐT Bồ Đào Nha.'),
    2017: bd('Cristiano Ronaldo', 'Bồ Đào Nha', 'pt', 'cr7_2008.png', 'Real Madrid', 'Tiền đạo / Cánh trái', '2017', '53 bàn', '13 kiến tạo', '59 trận', 'La Liga, UEFA Champions League, Siêu Cúp châu Âu, FIFA Club World Cup', 'Vua phá lưới Champions League 2016/17 và giành Quả Bóng Vàng thứ 5.'),
    2018: bd('Luka Modrić', 'Croatia', 'hr', 'modric.png', 'Real Madrid', 'Tiền vệ trung tâm', '2018', '4 bàn', '10 kiến tạo', '62 trận', 'UEFA Champions League, FIFA Club World Cup', 'Giành Quả Bóng Vàng World Cup 2018 khi đưa Croatia vào chung kết và vô địch C1 cùng Real Madrid.'),
    2019: bd('Lionel Messi', 'Argentina', 'ar', 'messi_2009.png', 'FC Barcelona', 'Tiền đạo phải / Hộ công', '2019', '50 bàn', '18 kiến tạo', '58 trận', 'La Liga', 'Giành Chiếc Giày Vàng châu Âu thứ 6 và trở thành cầu thủ đầu tiên có 6 Quả Bóng Vàng.'),
    2021: bd('Lionel Messi', 'Argentina', 'ar', 'messi_2009.png', 'Barcelona / PSG', 'Tiền đạo phải / Hộ công', '2021', '43 bàn', '18 kiến tạo', '61 trận', 'Copa América 2021, Copa del Rey', 'Giải cơn khát danh hiệu lớn cùng ĐT Argentina tại Copa América 2021 và nâng tổng số QBV lên 7.'),
    2022: bd('Karim Benzema', 'Pháp', 'fr', 'benzema.png', 'Real Madrid', 'Tiền đạo cắm', '2021/22 – 2022', '44 bàn (mùa 21/22)', '15 kiến tạo', '46 trận', 'La Liga, UEFA Champions League, Siêu Cúp châu Âu, UEFA Nations League', 'Đầu tàu ghi bàn mùa 2021/22 với 15 bàn ở Champions League, đưa Real Madrid lên ngôi vô địch.'),
    2023: bd('Lionel Messi', 'Argentina', 'ar', 'messi_2009.png', 'PSG / Inter Miami', 'Tiền đạo / Hộ công', '2022/23 – 2023', '38 bàn (mùa 22/23)', '25 kiến tạo', '54 trận', 'World Cup 2022, Ligue 1, Leagues Cup', 'Giành chức vô địch World Cup 2022 cùng ĐT Argentina và đoạt Quả Bóng Vàng thứ 8.'),
    2024: bd('Rodri', 'Tây Ban Nha', 'es', 'rodri.png', 'Manchester City', 'Tiền vệ phòng ngự / Trung tâm', '2023/24 – 2024', '12 bàn', '14 kiến tạo', '63 trận', 'Premier League, EURO 2024, Siêu Cúp châu Âu, FIFA Club World Cup', 'Nhân tố giữ nhịp tuyến giữa giúp Man City vô địch Anh và Tây Ban Nha đăng quang EURO 2024.'),
    2025: bd('Ousmane Dembélé', 'Pháp', 'fr', 'dembele.png', 'Paris Saint-Germain', 'Tiền đạo cánh', '2024/25 – 2025', '33 bàn (mùa 24/25)', '15 kiến tạo', '53 trận', 'Ligue 1, Coupe de France, UEFA Champions League', 'Mùa giải bùng nổ trên hàng công PSG với khả năng tạo đột biến cao ở cả giải quốc nội lẫn cúp châu Âu.')
};

const MODAL_LABELS = {
    goals:    { en: 'Goals',           vi: 'Bàn thắng' },
    assists:  { en: 'Assists',         vi: 'Kiến tạo' },
    matches:  { en: 'Matches',         vi: 'Số trận' },
    trophies: { en: 'Major Trophies:', vi: 'Danh hiệu lớn:' }
};

function applyModalLabels(lang = window.getCurrentAutoLang?.() || 'vi') {
    document.querySelectorAll('[data-modal-i18n]').forEach((el) => {
        const pair = MODAL_LABELS[el.getAttribute('data-modal-i18n')];
        const nextText = pair?.[lang] || pair?.en;
        if (nextText && el.textContent !== nextText) el.textContent = nextText;
    });
}

function translateAllModalsNow() {
    applyModalLabels(window.getCurrentAutoLang?.() || 'vi');
    ['mainModal', 'subModal', 'authModal'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) window.translateScope?.(el, true);
    });
}

function openBallonDorDetail(year) {
    const info = BALLON_DOR_DETAILS[year];
    if (!info) return;
    const badgeEl = document.getElementById('modalBadge'), titleEl = document.getElementById('modalTitle'), bodyEl = document.getElementById('modalBody');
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
                            <div class="text-[11px] text-slate-400 uppercase tracking-wide" data-modal-i18n="goals">Goals</div>
                            <div class="font-display font-extrabold text-2xl text-ef-lime mt-1">${info.goals}</div>
                        </div>
                        <div class="bg-ef-bg p-3.5 rounded-xl border border-white/10 text-center">
                            <div class="text-[11px] text-slate-400 uppercase tracking-wide" data-modal-i18n="assists">Assists</div>
                            <div class="font-display font-extrabold text-2xl text-emerald-400 mt-1">${info.assists}</div>
                        </div>
                        <div class="bg-ef-bg p-3.5 rounded-xl border border-white/10 text-center">
                            <div class="text-[11px] text-slate-400 uppercase tracking-wide" data-modal-i18n="matches">Matches</div>
                            <div class="font-display font-extrabold text-2xl text-white mt-1">${info.matches}</div>
                        </div>
                    </div>
                    <div class="bg-ef-bg p-4 rounded-xl border border-white/10 space-y-2 text-xs sm:text-sm">
                        <div class="text-slate-200"><span class="font-bold text-ef-lime" data-modal-i18n="trophies">Major Trophies:</span> ${info.trophies}</div>
                        <div class="text-slate-400 leading-relaxed">${info.note}</div>
                    </div>
                </div>
                <div class="md:col-span-5 flex items-center justify-center">
                    <div class="player-flag-stage"><div class="player-portrait-box"><img src="${info.image || ''}" alt="${info.name}" onerror="this.classList.add('hidden')" class="portrait-photo"></div></div>
                </div>
            </div>
        `;
    }
    setModalOpen('mainModal', true);
    translateAllModalsNow();
}

const syncBallonDorHoverButtons = () => {
    document.querySelectorAll('#ballonDorList > li button[onclick*="openBallonDorDetail"]').forEach(btn => btn.classList.add('qbv-detail-btn'));
};

// ==================== MODULE DỊCH TỰ ĐỘNG 2 CHIỀU ====================
(() => {
    const LANG_KEY = 'efhub_auto_lang', CACHE_KEY = 'efhub_auto_translate_cache_v11', COOLDOWN_MS = 60000;
    ['efhub_auto_translate_cache_v7','efhub_auto_translate_cache_v8','efhub_auto_translate_cache_v9','efhub_auto_translate_cache_v10'].forEach(k => { try { localStorage.removeItem(k); } catch (_) {} });

    const PAIRS = [
        ['Goals', 'Bàn thắng'], ['Assists', 'Kiến tạo'], ['Matches', 'Số trận'],
        ['Major Trophies:', 'Danh hiệu lớn:'], ['Major Trophies', 'Danh hiệu lớn'],
        ['Details', 'Chi tiết'], ['Not awarded', 'Không trao'],
        ["Ballon d'Or Winners (2000 – Present)", "Danh sách Ballon d'Or (2000 – nay)"],
        ['Create a cloud account to sync your builds', 'Tạo tài khoản đám mây để đồng bộ đội hình'],
        ['Create an account to save your builds', 'Tạo tài khoản để lưu đội hình của bạn'],
        ['Sign in with your email to access cloud squads', 'Đăng nhập bằng email để truy cập đội hình trên đám mây'],
        ['Already have an account?', 'Đã có tài khoản?'], ["Don't have an account?", 'Chưa có tài khoản?'],
        ['Create Account', 'Tạo tài khoản'], ['Sign In', 'Đăng nhập'], ['Sign Up', 'Đăng ký'], ['Sign Out', 'Đăng xuất'],
        ['Email Address', 'Địa chỉ email'], ['Username', 'Tên hiển thị'], ['Password', 'Mật khẩu'],
        ['Select Booster', 'Chọn Booster'], ['Select Booster (Slot 1)', 'Chọn Booster (Khe 1)'], ['Select Booster (Slot 2)', 'Chọn Booster (Khe 2)'],
        ['Club:', 'CLB:'], ['Booster:', 'Booster:'],
        ['Players', 'Cầu thủ'], ['Managers', 'HLV'], ["Ballon d'Or", 'Quả Bóng Vàng'], ['Statistics', 'Thống kê'], ['Sport News', 'Tin thể thao'],
        ['Latest Players', 'Cầu thủ mới nhất'], ['Latest Managers', 'Huấn luyện viên mới nhất'],
        ['Tap manager to inspect playstyle', 'Nhấn vào HLV để xem lối chơi'],
        ['See all new players', 'Xem tất cả cầu thủ mới'], ['Show less', 'Thu gọn'],
        ['Search players & managers', 'Tìm cầu thủ & HLV'], ['Search players & managers...', 'Tìm cầu thủ & HLV...'],
        ['No players found.', 'Không tìm thấy cầu thủ nào.'],
        ['Cristiano Ronaldo – Highlight Video', 'Cristiano Ronaldo – Highlight Video'], ['Autoplay • Muted', 'Tự động phát • Tắt tiếng'],
        ['Lionel Messi 2012 Goal Stats (91-Goal Record)', 'Thống kê bàn thắng của Lionel Messi năm 2012 (Kỷ lục 91 bàn)'],
        ['FC Barcelona & Argentina NT', 'FC Barcelona & ĐT Argentina'],
        ['Competition', 'Đấu trường'], ['Team', 'Đội bóng'], ['Ratio (goals/match)', 'Hiệu suất (bàn/trận)'], ['Total 2012', 'Tổng cộng năm 2012'],
        ['Football & Sports News', 'Tin tức Bóng đá & Thể thao'],
        ['Read the latest sports news directly inside the iframe', 'Đọc trực tiếp tin thể thao mới nhất ngay trong khung iframe'],
        ['Open source', 'Mở báo gốc'], ['Development Team', 'Đội ngũ phát triển'],
        ["Player stats, managers, Ballon d'Or history, and live football news platform. Grade 12 Informatics project by Group 8 – Class 12A10.", 'Nền tảng tra cứu chỉ số cầu thủ, huấn luyện viên, lịch sử Quả Bóng Vàng và tin tức bóng đá trực tuyến. Dự án môn Tin học 12 của Nhóm 8 – Lớp 12A10.'],
        ['Back to Home', 'Quay lại trang chủ'], ['Height', 'Chiều cao'], ['Weight', 'Cân nặng'], ['Age', 'Tuổi'],
        ['Foot', 'Chân thuận'], ['Condition', 'Phong độ'], ['Left', 'Trái'], ['Right', 'Phải'], ['League', 'Giải đấu'],
        ['Position Boosters', 'Tăng cường vị trí'], ['Auto', 'Tự động'], ['Reset', 'Đặt lại'],
        ['Booster 1', 'Booster 1'], ['Booster 2', 'Booster 2'], ['Remove Booster', 'Gỡ Booster'],
        ['Full (Boosted)', 'Đầy đủ (Đã tăng)'], ['Secondary', 'Vị trí phụ'],
        ['No secondary positions available.', 'Không có vị trí phụ nào.'],
        ['Not enough points!', 'Không đủ điểm nâng cấp!'], ['Max 2 Position tokens!', 'Tối đa 2 thẻ vị trí!'],
        ['Attacking', 'Tấn công'], ['Physical', 'Thể chất'], ['Def & GK', 'Phòng thủ & TM'],
        ['Shooting', 'Sút bóng'], ['Passing', 'Chuyền bóng'], ['Dribbling', 'Rê bóng'], ['Dexterity', 'Khéo léo'],
        ['Lower Body', 'Sức mạnh chân'], ['Aerial', 'Không chiến'], ['Defending', 'Phòng ngự'],
        ['GK 1', 'TM 1'], ['GK 2', 'TM 2'], ['GK 3', 'TM 3'],
        ['Attacking Awareness', 'Nhận thức tấn công'], ['Ball Control', 'Kiểm soát bóng'], ['Tight Possession', 'Giữ bóng hẹp'],
        ['Low Pass', 'Chuyền sệt'], ['Lofted Pass', 'Chuyền bổng'], ['Finishing', 'Dứt điểm'], ['Heading', 'Đánh đầu'],
        ['Place Kicking', 'Sút phạt / Đặt lòng'], ['Curl', 'Độ xoáy'], ['Speed', 'Tốc độ'], ['Acceleration', 'Tăng tốc'],
        ['Kicking Power', 'Lực sút'], ['Jump', 'Bật nhảy'], ['Physical Contact', 'Tì đè'], ['Balance', 'Thăng bằng'], ['Stamina', 'Thể lực'],
        ['Defensive Awareness', 'Nhận thức phòng ngự'], ['Tackling', 'Tranh bóng'], ['Aggression', 'Quyết liệt'], ['Defensive Engagement', 'Tham gia phòng ngự'],
        ['GK Awareness', 'Nhận thức thủ môn'], ['GK Catching', 'Bắt bóng'], ['GK Parrying', 'Đấm / Đẩy bóng'], ['GK Reflexes', 'Phản xạ'], ['GK Reach', 'Tầm với']
    ];

    const EN_TO_VI = new Map(PAIRS.map(([en, vi]) => [en.toLowerCase(), vi]));
    const VI_TO_EN = new Map(PAIRS.map(([en, vi]) => [vi.toLowerCase(), en]));
    const VI_REGEX = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;

    const detectLang = (text) => {
        const l = text.trim().toLowerCase();
        return VI_TO_EN.has(l) ? 'vi' : EN_TO_VI.has(l) ? 'en' : (VI_REGEX.test(text) ? 'vi' : 'en');
    };

    let currentLang = localStorage.getItem(LANG_KEY) || 'vi';
    let cache = (() => { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}; } catch (_) { return {}; } })();
    let isTranslating = false, observer = null, debounceTimer = null, rateLimitedUntil = 0;

    const saveCache = () => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch (_) {} };
    const shouldSkip = (el) => !el?.tagName || ['SCRIPT','STYLE','NOSCRIPT','CODE','PRE','TEXTAREA','SVG','PATH','IFRAME','INPUT'].includes(el.tagName.toUpperCase()) || !!el.closest('[data-no-translate="true"]');
    const isTranslatable = (t) => {
        const s = (t || '').trim();
        return s.length >= 2 && !/^[\d\s.,:/+\-•|→←↑↓★☆()[\]%]+$/.test(s) && !/^(GK|CB|LB|RB|DMF|CMF|AMF|LMF|RMF|LWF|RWF|SS|CF|OVR|MAX|PTS|LV\.\d+.*)$/i.test(s) && /[A-Za-zÀ-ỹ]/.test(s);
    };

    function collectTargets(root = document.body) {
        const textNodes = [], attrTargets = [];
        if (!root) return { textNodes, attrTargets };
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: (n) => (!n.parentElement || shouldSkip(n.parentElement) || n.parentElement.hasAttribute('data-modal-i18n')) ? NodeFilter.FILTER_REJECT : (isTranslatable(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)
        });
        for (let n; (n = walker.nextNode()); textNodes.push(n));
        [root, ...(root.querySelectorAll ? root.querySelectorAll('*') : [])].forEach((el) => {
            if (shouldSkip(el)) return;
            ['placeholder', 'title', 'aria-label'].forEach((attr) => {
                const v = el.getAttribute(attr);
                if (v && isTranslatable(v)) attrTargets.push({ el, attr });
            });
        });
        return { textNodes, attrTargets };
    }

    function lookupDictionary(clean, targetLang) {
        const l = clean.toLowerCase();
        const m1 = clean.match(/^(See all new players|Xem tất cả cầu thủ mới)\s*(\(\d+\))$/i);
        if (m1) return targetLang === 'vi' ? `Xem tất cả cầu thủ mới ${m1[2]}` : `See all new players ${m1[2]}`;
        const m2 = clean.match(/^(Position Boosters|Tăng cường vị trí)\s*(\(\d+\/\d+\))$/i);
        if (m2) return targetLang === 'vi' ? `Tăng cường vị trí ${m2[2]}` : `Position Boosters ${m2[2]}`;
        const m3 = clean.match(/^(Select Booster|Chọn Booster)\s*\((Slot|Khe)\s*(\d+)\)$/i);
        if (m3) return targetLang === 'vi' ? `Chọn Booster (Khe ${m3[3]})` : `Select Booster (Slot ${m3[3]})`;

        const m4 = clean.match(/^(\d+)\s*(bàn|goals?|kiến tạo|assists?|trận|matches)(\s*\(.*\))?$/i);
        if (m4) {
            const [, n, u, sfx = ''] = m4;
            const ul = u.toLowerCase();
            if (ul === 'bàn' || ul === 'goal' || ul === 'goals') {
                return targetLang === 'vi' ? `${n} bàn${sfx}` : `${n} goals${sfx}`;
            }
            if (ul === 'kiến tạo' || ul === 'assist' || ul === 'assists') {
                return targetLang === 'vi' ? `${n} kiến tạo${sfx}` : `${n} assists${sfx}`;
            }
            if (ul === 'trận' || ul === 'match' || ul === 'matches') {
                return targetLang === 'vi' ? `${n} trận${sfx}` : `${n} matches${sfx}`;
            }
        }

        const upper = clean === clean.toUpperCase() && /[A-ZÀ-Ỹ]/.test(clean);
        const hit = targetLang === 'vi' ? (EN_TO_VI.get(l) ?? (VI_TO_EN.has(l) ? clean : null)) : (VI_TO_EN.get(l) ?? (EN_TO_VI.has(l) ? clean : null));
        return hit ? (upper ? hit.toUpperCase() : hit) : null;
    }

    async function fetchTranslation(text, targetLang) {
        const clean = text.trim();
        const dictHit = lookupDictionary(clean, targetLang);
        if (dictHit) return dictHit;
        const sourceLang = detectLang(clean);
        if (sourceLang === targetLang) return clean;
        const key = `${sourceLang}->${targetLang}::${clean}`;
        if (cache[key]) return cache[key];
        if (Date.now() < rateLimitedUntil) return clean;
        try {
            const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(clean)}`);
            if (res.status === 429) { rateLimitedUntil = Date.now() + COOLDOWN_MS; return clean; }
            if (!res.ok) return clean;
            const data = await res.json();
            const out = Array.isArray(data?.[0]) ? data[0].map(p => p?.[0] || '').join('').trim() : clean;
            if (out) { cache[key] = out; saveCache(); return out; }
        } catch (_) { rateLimitedUntil = Date.now() + COOLDOWN_MS; }
        return clean;
    }

    const preserveSpace = (raw, core) => raw.replace(/^(\s*)[\s\S]*?(\s*)$/, (_, a, b) => `${a}${core}${b}`);

    async function translateScope(root = document.body, force = false) {
        if (!root || (isTranslating && !force)) return;
        const prev = isTranslating;
        isTranslating = true;
        observer?.disconnect();
        try {
            const { textNodes, attrTargets } = collectTargets(root);
            const tasks = [
                ...textNodes.map((node) => {
                    if (node.__initialText === undefined) node.__initialText = node.nodeValue;
                    const base = node.__initialText;
                    return fetchTranslation(base, currentLang).then((tr) => {
                        const next = preserveSpace(base, tr);
                        if (node.isConnected && node.nodeValue !== next) node.nodeValue = next;
                    });
                }),
                ...attrTargets.map(({ el, attr }) => {
                    if (!el.__initialAttrs) el.__initialAttrs = {};
                    if (el.__initialAttrs[attr] === undefined) el.__initialAttrs[attr] = el.getAttribute(attr);
                    const base = el.__initialAttrs[attr];
                    return fetchTranslation(base, currentLang).then((tr) => {
                        if (el.isConnected && el.getAttribute(attr) !== tr) el.setAttribute(attr, tr);
                    });
                })
            ];
            for (let i = 0; i < tasks.length; i += 8) await Promise.all(tasks.slice(i, i + 8));
        } finally {
            isTranslating = force ? prev : false;
            clearTimeout(debounceTimer);
            startObserver();
        }
    }

    function renderSwitcher() {
        let box = document.getElementById('autoLangSwitcher');
        if (!box) {
            box = document.createElement('div');
            box.id = 'autoLangSwitcher';
            box.setAttribute('data-no-translate', 'true');
            const btnEn = Object.assign(document.createElement('button'), { type: 'button', textContent: 'EN', onclick: () => setAutoLanguage('en') });
            const btnVi = Object.assign(document.createElement('button'), { type: 'button', textContent: 'VI', onclick: () => setAutoLanguage('vi') });
            box.append(btnEn, btnVi);
            const slot = document.getElementById('playerLangSlot'), authNav = document.getElementById('authNavContainer');
            if (slot) { box.className = 'flex items-center gap-1 bg-[#121318] p-1 rounded-full border border-white/10 shrink-0'; slot.appendChild(box); }
            else if (authNav?.parentNode) { box.className = 'flex items-center gap-1 bg-[#121318] p-1 rounded-full border border-white/10 shrink-0'; authNav.parentNode.insertBefore(box, authNav); }
            else if (document.body) { box.className = 'fixed bottom-4 right-4 z-50 flex items-center gap-1 bg-[#1b1d24]/95 backdrop-blur p-1 rounded-full border border-white/15 shadow-lg'; document.body.appendChild(box); }
        }
        const [btnEn, btnVi] = box.querySelectorAll('button');
        const activeCls = 'px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#d4fc24] text-black transition cursor-pointer';
        const idleCls = 'px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-300 hover:text-white transition cursor-pointer';
        if (btnEn && btnVi) { btnEn.className = currentLang === 'en' ? activeCls : idleCls; btnVi.className = currentLang === 'vi' ? activeCls : idleCls; }
    }

    async function setAutoLanguage(lang) {
        if (!['vi', 'en'].includes(lang)) return;
        currentLang = lang;
        localStorage.setItem(LANG_KEY, lang);
        document.documentElement.lang = lang;
        renderSwitcher();
        translateAllModalsNow();
        await translateScope(document.body, true);
    }

    function startObserver() {
        if (observer || !document.body) return;
        observer = new MutationObserver((ms) => {
            if (isTranslating || !ms.some(m => m.addedNodes?.length)) return;
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => translateScope(document.body), 250);
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    const initAutoTranslate = () => { renderSwitcher(); applyModalLabels(currentLang); startObserver(); translateScope(document.body); };
    Object.assign(window, {
        setAutoLanguage, translateScope,
        translatePageNow: () => translateScope(document.body, true),
        translateAllModalsNow,
        getCurrentAutoLang: () => currentLang
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAutoTranslate);
    else initAutoTranslate();
})();

Object.assign(window, {
    state, renderPlayers, openAuthModal, setAuthModalOpen, handleAuthSubmit, handleSignOut,
    resetAll, switchNavTab, openPlayer, changeLevel, openManager, closeModal, closeSubModal,
    loadPlayerProfile, handleLevelSliderInput, renderPlayerModal, autoAllocate, resetPts, stepPt,
    openBoosterPicker, setBooster, openPosModal, togglePosToken, toggleShowAllPlayers, handleSearch,
    openBallonDorDetail, applyModalLabels
});

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('authNavContainer')?.addEventListener('click', (e) => {
        if (e.target.closest('#openSignInBtn')) openAuthModal('signin');
        else if (e.target.closest('#openSignUpBtn')) openAuthModal('signup');
        else if (e.target.closest('#signOutBtn')) handleSignOut();
    });
    document.getElementById('authForm')?.addEventListener('submit', handleAuthSubmit);
    document.getElementById('authToggleBtn')?.addEventListener('click', () => openAuthModal(currentAuthMode === 'signup' ? 'signin' : 'signup'));
    document.getElementById('closeAuthModalBtn')?.addEventListener('click', () => setAuthModalOpen(false));
    document.getElementById('authModal')?.addEventListener('click', (e) => { if (e.target === e.currentTarget) setAuthModalOpen(false); });
    updateAuthUI();
    syncBallonDorHoverButtons();
});

renderFilters();
renderPlayers();
renderManagers();
