const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Storage can be blocked or hold bad data; fall back rather than break the page.
const store = {
    get(key, fallback) {
        try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* not persisted */ }
    }
};

/* ---------- Translations ---------- */
const messages = {
    en: {
        signOut: 'Sign Out', add: '+ Add to My List', remove: '✓ Remove from My List',
        added: 'Added to My List', removed: 'Removed from My List', myList: 'My List', all: 'All',
        required: 'Email is required.', invalid: 'Please enter a valid email address.',
        thanks: 'Thanks! (Demo) Sign-up started for ', welcome: 'Signed in as ', bye: 'Signed out',
        search: 'Search titles', show: 'Show', hide: 'Hide'
    },
    ja: {
        signIn: 'ログイン', signOut: 'ログアウト', email: 'メールアドレス', start: '今すぐ始める',
        heroTitle: '映画やドラマが見放題。', heroSub: 'どこでも視聴。いつでもキャンセル。',
        ready: '今すぐ視聴するには、メールアドレスを入力してください。',
        f1t: 'テレビで楽しもう。', f1d: 'スマートTV、PlayStation、Xbox、Chromecast、Apple TVなどで視聴できます。',
        f2t: 'ダウンロードしてオフラインで視聴。', f2d: 'お気に入りを保存して、いつでも楽しめます。',
        f3t: 'どこでも視聴。', f3d: 'スマホ、タブレット、パソコン、テレビでストリーミング。',
        f4t: 'キッズプロフィールを作成。', f4d: 'お子様専用のスペースで、大好きなキャラクターと冒険できます。',
        downloading: 'ダウンロード中...', trending: '今話題の作品', empty: '該当する作品がありません。',
        faqTitle: 'よくある質問',
        q1: 'Netflixとは？', a1: '<p>映画、ドラマ、ドキュメンタリー、オリジナル作品を配信する定額制サービスです。スマートTV、スマホ、タブレット、パソコンでいつでも視聴できます。</p>',
        q2: '料金はいくらですか？', a2: '<p>インドの月額プラン：</p><ul><li>モバイル – ₹149</li><li>ベーシック – ₹199</li><li>スタンダード – ₹499</li><li>プレミアム – ₹649</li></ul>',
        q3: '対応デバイスは？', a3: '<p>スマートTV、ストリーミング機器、スマホ、タブレット、パソコン、ゲーム機などに対応しています。</p>',
        q4: '世界中で利用できますか？', a4: '<p>190以上の国で利用できます（一部の国と地域を除く）。作品は国によって異なります。</p>',
        q5: '作品をダウンロードできますか？', a5: '<p>はい。スマホ、タブレット、一部のパソコンで可能です。上限はプランによって異なります。</p>',
        q6: '対応言語は？', a6: '<p>30以上の言語の字幕と音声、20以上の言語のメニューに対応しています。</p>',
        disclaimer: '学習用プロジェクトです。Netflixとは関係ありません。登録とログインは模擬機能です。',
        demo: 'デモ専用です。実際のパスワードは入力しないでください。',
        add: '+ マイリストに追加', remove: '✓ マイリストから削除', added: 'マイリストに追加しました',
        removed: 'マイリストから削除しました', myList: 'マイリスト', all: 'すべて',
        required: 'メールアドレスは必須です。', invalid: '正しいメールアドレスを入力してください。',
        thanks: '（デモ）登録を開始しました：', welcome: 'ログインしました：', bye: 'ログアウトしました',
        search: '作品を検索', show: '表示', hide: '非表示'
    }
};

// English page copy lives in the HTML; capture it so we can switch back.
$$('[data-i18n]').forEach((el) => { messages.en[el.dataset.i18n] ??= el.textContent; });
$$('[data-i18n-html]').forEach((el) => { messages.en[el.dataset.i18nHtml] = el.innerHTML; });

let lang = store.get('lang', 'en') === 'ja' ? 'ja' : 'en';
const t = (key) => messages[lang][key] ?? messages.en[key] ?? key;

/* ---------- Titles (fictional sample data) ---------- */
const titles = [
    { name: 'Midnight Harbour', genre: 'Thriller', year: 2025, hue: 210, text: 'A night-shift pilot finds a ship that is on no register.' },
    { name: 'The Last Orchard', genre: 'Drama', year: 2024, hue: 100, text: 'Three siblings return to save the family farm.' },
    { name: 'Neon Courier', genre: 'Action', year: 2026, hue: 300, text: 'One delivery, one night, and a city that wants the parcel.' },
    { name: 'Paper Planets', genre: 'Family', year: 2023, hue: 35, text: 'A girl builds a solar system that starts to move.' },
    { name: 'Cold Signal', genre: 'Sci-Fi', year: 2025, hue: 180, text: 'A polar station receives its own voice from the future.' },
    { name: 'Laugh Track', genre: 'Comedy', year: 2022, hue: 55, text: 'A failing sitcom writer starts hearing the audience.' },
    { name: 'Red Meridian', genre: 'Action', year: 2024, hue: 5, text: 'A retired navigator takes one more crossing.' },
    { name: 'Quiet Rooms', genre: 'Thriller', year: 2023, hue: 260, text: 'Every flat in the building is soundproof except one.' },
    { name: 'Star Allotment', genre: 'Sci-Fi', year: 2026, hue: 230, text: 'Gardeners on a station grow the first crop off Earth.' },
    { name: 'Biscuit & Co.', genre: 'Family', year: 2025, hue: 20, text: 'A dog runs a bakery while everyone else is asleep.' }
];

let genre = 'All';
let myList = store.get('myList', []);
if (!Array.isArray(myList)) myList = [];
let selected = null;

function renderTitles() {
    const query = $('#search').value.trim().toLowerCase();
    const visible = titles.filter((item) =>
        (genre === 'All' || (genre === 'My List' ? myList.includes(item.name) : item.genre === genre)) &&
        item.name.toLowerCase().includes(query));

    $('#row').replaceChildren(...visible.map((item) => {
        const li = document.createElement('li');
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'card' + (myList.includes(item.name) ? ' saved' : '');
        card.style.setProperty('--hue', item.hue);
        card.textContent = item.name;
        card.addEventListener('click', () => openTitle(item));
        li.append(card);
        return li;
    }));
    $('#empty').hidden = visible.length > 0;
    $$('.arrow').forEach((arrow) => { arrow.hidden = visible.length === 0; });
}

function renderFilters() {
    const genres = ['All', ...new Set(titles.map((item) => item.genre)), 'My List'];
    $('#filters').replaceChildren(...genres.map((name) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = name === 'All' ? t('all') : name === 'My List' ? t('myList') : name;
        button.setAttribute('aria-pressed', name === genre);
        button.addEventListener('click', () => { genre = name; renderFilters(); renderTitles(); });
        return button;
    }));
}

function openTitle(item) {
    selected = item;
    $('#titleArt').style.setProperty('--hue', item.hue);
    $('#titleName').textContent = item.name;
    $('#titleMeta').textContent = `${item.year} · ${item.genre}`;
    $('#titleText').textContent = item.text;
    $('#listToggle').textContent = t(myList.includes(item.name) ? 'remove' : 'add');
    $('#titleDialog').showModal();
}

$('#listToggle').addEventListener('click', () => {
    const saved = myList.includes(selected.name);
    myList = saved ? myList.filter((name) => name !== selected.name) : [...myList, selected.name];
    store.set('myList', myList);
    $('#titleDialog').close();
    renderTitles();
    toast(t(saved ? 'removed' : 'added'));
});

$('#search').addEventListener('input', renderTitles);
$$('.arrow').forEach((arrow) => arrow.addEventListener('click', () => {
    const direction = arrow.classList.contains('next') ? 1 : -1;
    $('#row').scrollBy({ left: direction * $('#row').clientWidth * 0.8, behavior: 'smooth' });
}));

/* ---------- Toast ---------- */
let toastTimer;
function toast(message) {
    $('#toast').textContent = message;
    $('#toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 3000);
}

/* ---------- Email sign-up (simulated) ---------- */
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emailError(value) {
    if (!value) return 'required';
    return emailPattern.test(value) ? '' : 'invalid';
}

function showError(form, key) {
    const field = form.querySelector('.field');
    field.classList.toggle('invalid', Boolean(key));
    field.querySelector('input').setAttribute('aria-invalid', Boolean(key));
    const error = field.querySelector('.error');
    error.dataset.key = key;
    error.textContent = key ? t(key) : '';
}

$$('.signup').forEach((form) => {
    const input = form.querySelector('input');
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const value = input.value.trim();
        const key = emailError(value);
        showError(form, key);
        if (key) return input.focus();
        toast(t('thanks') + value);
        form.reset();
    });
    input.addEventListener('input', () => {
        if (form.querySelector('.field.invalid')) showError(form, emailError(input.value.trim()));
    });
});

/* ---------- Sign in / out (simulated, password is never stored) ---------- */
let user = store.get('user', null);

function renderAccount() {
    $('#account').textContent = t(user ? 'signOut' : 'signIn');
    $('#account').title = user ?? '';
}

$('#account').addEventListener('click', () => {
    if (!user) return $('#signInDialog').showModal();
    user = null;
    store.set('user', user);
    renderAccount();
    toast(t('bye'));
});

$('#signInForm').addEventListener('submit', (event) => {
    event.preventDefault();
    user = $('#signInEmail').value.trim();
    store.set('user', user);
    $('#signInDialog').close();
    renderAccount();
    toast(t('welcome') + user);
});

$('#showPassword').addEventListener('click', () => {
    const input = $('#signInPassword');
    input.type = input.type === 'password' ? 'text' : 'password';
    $('#showPassword').textContent = t(input.type === 'password' ? 'show' : 'hide');
});

$('#signInDialog').addEventListener('close', () => {
    $('#signInForm').reset();
    $('#signInPassword').type = 'password';
    $('#showPassword').textContent = t('show');
});

$$('dialog').forEach((dialog) => {
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    // A click on the backdrop targets the dialog element itself.
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
});

/* ---------- Language ---------- */
function applyLanguage() {
    document.documentElement.lang = lang;
    $('#language').value = lang;
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$('.error').forEach((el) => { if (el.dataset.key) el.textContent = t(el.dataset.key); });
    $('#search').placeholder = t('search');
    renderAccount();
    renderFilters();
    renderTitles();
}

$('#language').addEventListener('change', (event) => {
    lang = event.target.value;
    store.set('lang', lang);
    applyLanguage();
});

/* ---------- Scroll effects ---------- */
function onScroll() {
    $('header').classList.toggle('scrolled', scrollY > 40);
    $('#toTop').classList.toggle('show', scrollY > 600);
}
addEventListener('scroll', onScroll, { passive: true });
$('#toTop').addEventListener('click', () => scrollTo({ top: 0 }));

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
    }), { threshold: 0.15 });
    $$('section').forEach((section) => { section.classList.add('reveal'); observer.observe(section); });
}

applyLanguage();
onScroll();
