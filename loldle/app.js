// ===== Trạng thái game =====
let version = '14.1.1';            // sẽ cập nhật từ API
let mode = 'classic';              // 'classic' | 'splash'
let target = null;                 // tướng cần đoán
let guesses = [];                  // các tướng đã đoán
let won = false;
let splashPos = { x: 50, y: 50 };  // vị trí crop ảnh splash

const MAX_ZOOM = 600;              // % phóng to ban đầu của chế độ Splash
let ability = null;                // { url, label } icon skill của tướng cần đoán
const abilityCache = {};           // cache dữ liệu skill đã tải: { Ahri: {...} }
const OFFSETS = { classic: 0, splash: 17, quote: 31, ability: 43 };
const SLOTS = ['Q', 'W', 'E', 'R'];

// ===== Đa ngôn ngữ =====
let lang = 'en';
try { lang = localStorage.getItem('loldleLang') || 'en'; } catch (e) { /* bỏ qua */ }
if (!LANGS[lang]) lang = 'en';
const champNames = {};             // cache tên tướng theo ngôn ngữ: { vi: { Ahri: 'Ahri', ... } }

// Lấy chuỗi theo ngôn ngữ hiện tại; chuỗi có thể là hàm (có tham số)
const t = (key, ...args) => {
    const s = STRINGS[lang][key];
    return typeof s === 'function' ? s(...args) : s;
};
// Dịch giá trị thuộc tính (không có bản dịch thì giữ nguyên)
const val = (v) => (VALUES[lang] && VALUES[lang][v]) || v;
const valList = (arr) => arr.map(val).join(', ');
// Tên tướng theo ngôn ngữ hiện tại
const nameOf = (c) => (champNames[lang] && champNames[lang][c.id]) || c.name;

// Tải tên tướng theo ngôn ngữ từ Data Dragon (champion.json)
const loadNames = async () => {
    if (champNames[lang]) return;
    try {
        const res = await axios.get(`https://ddragon.leagueoflegends.com/cdn/${version}/data/${LANGS[lang].ddragon}/champion.json`);
        champNames[lang] = {};
        for (const id in res.data.data) champNames[lang][id] = res.data.data[id].name;
    } catch (err) {
        console.log('Không tải được tên tướng, dùng tên tiếng Anh', err);
    }
};

// Lấy danh sách skill của 1 tướng từ Data Dragon, chọn 1 skill (daily: cố định theo ngày)
const loadAbility = async (champ, daily) => {
    if (!abilityCache[champ.id]) {
        const res = await axios.get(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/champion/${champ.id}.json`);
        abilityCache[champ.id] = res.data.data[champ.id];
    }
    const info = abilityCache[champ.id];
    const all = [
        { url: `https://ddragon.leagueoflegends.com/cdn/${version}/img/passive/${info.passive.image.full}`, slot: 'passive' },
        ...info.spells.map((s, i) => ({
            url: `https://ddragon.leagueoflegends.com/cdn/${version}/img/spell/${s.image.full}`,
            slot: SLOTS[i],
        })),
    ];
    const days = Math.floor(Date.now() / 86400000);
    return all[daily ? days % all.length : Math.floor(Math.random() * all.length)];
};

// ===== Gọi API Riot (Data Dragon) lấy version mới nhất =====
const getVersion = async () => {
    try {
        const res = await axios.get('https://ddragon.leagueoflegends.com/api/versions.json');
        version = res.data[0];
    } catch (err) {
        console.log('Không lấy được version, dùng bản mặc định', err);
    }
};

const iconUrl = (id) => `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${id}.png`;
const splashUrl = (id) => `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${id}_0.jpg`;

// ===== Chọn tướng =====
// Tướng của ngày: dựa vào số ngày kể từ 1/1/2024, mỗi mode lệch nhau để khác tướng
const pickDaily = () => {
    const days = Math.floor((Date.now() - new Date('2024-01-01').getTime()) / 86400000);
    return CHAMPIONS[(days * 7 + OFFSETS[mode]) % CHAMPIONS.length];
};
const pickRandom = () => CHAMPIONS[Math.floor(Math.random() * CHAMPIONS.length)];

// ===== So sánh thuộc tính =====
// Giá trị đơn: giống -> ok, khác -> bad
const compareSingle = (a, b) => (a === b ? 'ok' : 'bad');
// Mảng: giống hệt -> ok, giao nhau 1 phần -> partial, không -> bad
const compareList = (a, b) => {
    const same = a.filter((x) => b.includes(x)).length;
    if (same === 0) return 'bad';
    return same === a.length && same === b.length ? 'ok' : 'partial';
};

// ===== Render =====
const $ = (sel) => document.querySelector(sel);

const renderCell = (cls, text, extra = '') =>
    `<div class="cell ${cls}" style="animation-delay:${renderCell.i++ * 0.25}s">${extra}<span>${text}</span></div>`;

const renderGuessRow = (g) => {
    renderCell.i = 0;
    const yearCls = compareSingle(g.year, target.year);
    const arrow = g.year < target.year ? '<div class="arrow">⬆</div>' : g.year > target.year ? '<div class="arrow">⬇</div>' : '';
    return `
        <div class="row">
            <div class="cell champ"><img src="${iconUrl(g.id)}" alt="${nameOf(g)}"><span>${nameOf(g)}</span></div>
            ${renderCell(compareSingle(g.gender, target.gender), val(g.gender))}
            ${renderCell(compareList(g.positions, target.positions), valList(g.positions))}
            ${renderCell(compareSingle(g.species, target.species), val(g.species))}
            ${renderCell(compareSingle(g.resource, target.resource), val(g.resource))}
            ${renderCell(compareSingle(g.range, target.range), val(g.range))}
            ${renderCell(compareList(g.regions, target.regions), valList(g.regions))}
            ${renderCell(yearCls, g.year, arrow)}
        </div>`;
};

const renderClassic = () => {
    // Đoán mới nhất nằm trên cùng
    $('#rows').innerHTML = [...guesses].reverse().map(renderGuessRow).join('');
};

// Danh sách tướng đã đoán (dùng chung cho Splash, Quote, Ability)
const renderGuessList = () => {
    $('#splashGuesses').innerHTML = [...guesses].reverse().map((g) =>
        `<div class="g" style="${g.id === target.id ? 'background:var(--ok)' : ''}"><img src="${iconUrl(g.id)}" alt=""> ${nameOf(g)}</div>`).join('');
};

const renderSplash = () => {
    const wrong = guesses.filter((g) => g.id !== target.id).length;
    const zoom = won ? 100 : Math.max(100, MAX_ZOOM - wrong * 100);
    const box = $('#splashBox');
    box.style.backgroundImage = `url(${splashUrl(target.id)})`;
    box.style.backgroundSize = `${zoom}% auto`;
    box.style.backgroundPosition = won ? 'center' : `${splashPos.x}% ${splashPos.y}%`;
    renderGuessList();
};

const renderQuote = () => {
    const wrong = guesses.filter((g) => g.id !== target.id).length;
    let html = `“${QUOTES[target.id]}”`;
    // Gợi ý thêm theo số lần sai
    if (!won && wrong >= 3) html += `<br><small>${t('quoteHintYear', target.year)}</small>`;
    if (!won && wrong >= 5) html += `<br><small>${t('quoteHintPos', valList(target.positions))}</small>`;
    $('#quoteBox').innerHTML = html;
    renderGuessList();
};

const renderAbility = () => {
    const wrong = guesses.filter((g) => g.id !== target.id).length;
    $('#abilityBox').classList.toggle('revealed', won);
    // Gợi ý: sau 3 lần sai thì cho biết đây là skill nào
    const label = $('#abilityLabel');
    label.classList.toggle('hidden', !(won || wrong >= 3));
    label.textContent = ability
        ? (ability.slot === 'passive' ? t('labelPassive') : t('labelSpell', ability.slot))
        : '';
    renderGuessList();
};

const renderResult = () => {
    const box = $('#result');
    if (!won) return box.classList.add('hidden');
    box.classList.remove('hidden');
    box.innerHTML = `<img src="${iconUrl(target.id)}" alt="${nameOf(target)}">
        <h2>${t('correct', nameOf(target))}</h2>
        <p>${t('tries', guesses.length)}</p>`;
};

const render = () => {
    if (mode === 'classic') renderClassic();
    else if (mode === 'splash') renderSplash();
    else if (mode === 'quote') renderQuote();
    else renderAbility();
    renderResult();
    $('#inputChamp').disabled = won;
};

// ===== Xử lý đoán =====
const makeGuess = (champ) => {
    if (won || guesses.some((g) => g.id === champ.id)) return;
    guesses.push(champ);
    if (champ.id === target.id) won = true;
    $('#inputChamp').value = '';
    hideSuggest();
    render();
};

// ===== Gợi ý tên tướng =====
const showSuggest = (keyword) => {
    const list = $('#suggest');
    const kw = keyword.trim().toLowerCase();
    if (!kw) return hideSuggest();
    const matches = CHAMPIONS
        // Tìm theo tên ngôn ngữ hiện tại hoặc tên tiếng Anh
        .filter((c) => (nameOf(c).toLowerCase().includes(kw) || c.name.toLowerCase().includes(kw))
            && !guesses.some((g) => g.id === c.id))
        .slice(0, 8);
    if (!matches.length) return hideSuggest();
    list.innerHTML = matches.map((c) =>
        `<li data-id="${c.id}"><img src="${iconUrl(c.id)}" alt="">${nameOf(c)}</li>`).join('');
    list.classList.remove('hidden');
};
const hideSuggest = () => $('#suggest').classList.add('hidden');

// ===== Chuyển chế độ / ván mới =====
const HINT_KEYS = { classic: 'hintClassic', splash: 'hintSplash', quote: 'hintQuote', ability: 'hintAbility' };

// Áp dụng ngôn ngữ cho các text tĩnh trong HTML (data-i18n) và nút đổi ngôn ngữ
const applyStaticText = () => {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    $('#langName').textContent = LANGS[lang].label;
    $('#btnLang').title = t('changeLang');
    document.querySelectorAll('#langMenu li').forEach((li) => li.classList.toggle('active', li.dataset.lang === lang));
    $('#hint').textContent = t(HINT_KEYS[mode]);
};

// Đổi ngôn ngữ: giữ nguyên ván đang chơi, chỉ vẽ lại giao diện
const changeLang = async (newLang) => {
    lang = newLang;
    try { localStorage.setItem('loldleLang', lang); } catch (e) { /* bỏ qua */ }
    await loadNames();
    applyStaticText();
    render();
};

const startGame = async (daily = true) => {
    const myMode = mode;               // tránh lỗi khi user đổi tab lúc đang tải
    guesses = [];
    won = false;
    target = daily ? pickDaily() : pickRandom();
    splashPos = { x: 15 + Math.random() * 70, y: 15 + Math.random() * 70 };
    ability = null;

    $('#classicBox').classList.toggle('hidden', mode !== 'classic');
    $('#splashBox').classList.toggle('hidden', mode !== 'splash');
    $('#quoteBox').classList.toggle('hidden', mode !== 'quote');
    $('#abilityBox').classList.toggle('hidden', mode !== 'ability');
    $('#abilityLabel').classList.add('hidden');
    $('#splashGuesses').classList.toggle('hidden', mode === 'classic');
    $('#hint').textContent = t(HINT_KEYS[mode]);
    $('#rows').innerHTML = '';
    $('#inputChamp').disabled = false;

    if (mode === 'ability') {
        $('#abilityImg').removeAttribute('src');
        try {
            const picked = await loadAbility(target, daily);
            if (myMode !== mode) return;
            ability = picked;
            const img = $('#abilityImg');
            img.src = ability.url;
            img.style.transform = 'none'; // giữ nguyên hướng icon, không xoay/lật
        } catch (err) {
            console.log('Không tải được skill', err);
            $('#hint').textContent = t('loadFail');
        }
    }
    render();
};

// ===== Sự kiện =====
document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        mode = btn.dataset.mode;
        startGame(true);
    });
});

$('#inputChamp').addEventListener('input', (e) => showSuggest(e.target.value));
$('#inputChamp').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const first = $('#suggest li');
    if (first) makeGuess(CHAMPIONS.find((c) => c.id === first.dataset.id));
});
$('#suggest').addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (li) makeGuess(CHAMPIONS.find((c) => c.id === li.dataset.id));
});
document.addEventListener('click', (e) => { if (!e.target.closest('.search')) hideSuggest(); });
$('#btnNew').addEventListener('click', () => startGame(false));

// Nút đổi ngôn ngữ: bấm để mở/đóng menu, chọn 1 ngôn ngữ để đổi
$('#btnLang').addEventListener('click', () => $('#langMenu').classList.toggle('hidden'));
$('#langMenu').addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    $('#langMenu').classList.add('hidden');
    changeLang(li.dataset.lang);
});
document.addEventListener('click', (e) => { if (!e.target.closest('.lang')) $('#langMenu').classList.add('hidden'); });

// ===== Khởi chạy =====
(async () => {
    await getVersion();
    await loadNames();
    applyStaticText();
    startGame(true);
})();
