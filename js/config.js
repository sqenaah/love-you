// Конфигурация: URL-параметры, i18n, палитры
export const params = new URLSearchParams(location.search);

export const cfg = {
    name: params.get('name') || '',
    lang: (params.get('lang') || 'hy').toLowerCase(),
    snow: params.get('snow') || 'normal',   // light | normal | heavy
    music: params.get('music') !== 'off',
    quality: params.get('quality') || 'auto', // auto | low | high
    theme: params.get('theme') || 'newyear',
};
cfg.love = cfg.theme === 'love';

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const STR = {
    ru: {
        title: cfg.name ? `С Новым Годом, ${cfg.name}!` : 'С Новым Годом!',
        titleName: name => `С Новым Годом, ${name}!`,
        untilNY: 'До Нового Года:',
        happyNY: 'С Новым Годом!',
        wishes: [
            'Пусть этот год будет ярким, как салют ❄️',
            'Здоровья, счастья и сотни снежинок!',
            'Исполняются все желания под бой курантов',
            'Пусть каждый день дарит тепло и радость',
            'Мира, добра и новогоднего настроения!',
            'Пусть метели будут мягкими, а радость — постоянной',
        ],
        moreWish: 'Ещё пожелание',
        fireworks: n => `🎆 <b>${n}</b> салютов`,
        soundOn: '🔊',
        soundOff: '🔇',
        hint: 'Кликай по экрану — запускай салюты · зажми для серии',
        dayUnit: 'д',
    },
    en: {
        title: cfg.name ? `Happy New Year, ${cfg.name}!` : 'Happy New Year!',
        titleName: name => `Happy New Year, ${name}!`,
        untilNY: 'Until New Year:',
        happyNY: 'Happy New Year!',
        wishes: [
            'May this year be bright as fireworks ❄️',
            'Health, happiness and a hundred snowflakes!',
            'May all wishes come true at midnight chimes',
            'May every day bring warmth and joy',
            'Peace, kindness and New Year spirit!',
            'May blizzards be soft and joy last forever',
        ],
        moreWish: 'Another wish',
        fireworks: n => `🎆 <b>${n}</b> fireworks`,
        soundOn: '🔊',
        soundOff: '🔇',
        hint: 'Click anywhere — launch fireworks · hold for a volley',
        dayUnit: 'd',
    },
    uk: {
        title: cfg.name ? `З Новим Роком, ${cfg.name}!` : 'З Новим Роком!',
        titleName: name => `З Новим Роком, ${name}!`,
        untilNY: 'До Нового Року:',
        happyNY: 'З Новим Роком!',
        wishes: [
            'Нехай цей рік буде яскравим, як салют ❄️',
            'Здоров’я, щастя і сотні сніжинок!',
            'Нехай всі бажання збудуться під бій курантів',
            'Нехай кожен день дарує тепло і радість',
            'Миру, добра і новорічного настрою!',
            'Нехай заметілі будуть м’якими, а радість — постійною',
        ],
        moreWish: 'Ще бажання',
        fireworks: n => `🎆 <b>${n}</b> салютів`,
        soundOn: '🔊',
        soundOff: '🔇',
        hint: 'Клікай по екрану — запускай салюти · затисни для серії',
        dayUnit: 'д',
    },
    hy: {
        title: cfg.name ? `Շնորհավոր Նոր Տարի, ${cfg.name}!` : 'Շնորհավոր Նոր Տարի!',
        titleName: name => `Շնորհավոր Նոր Տարի, ${name}!`,
        untilNY: 'Մինչև Նոր տարի՝',
        happyNY: 'Շնորհավոր Նոր Տարի!',
        wishes: [
            'Թող Նոր տարին միայն ուրախություն բերի',
            'Թող գալիք տարին ավելի լավ լինի, քան նախորդը',
            'Մաղթում եմ ձեզ խաղաղություն և առողջություն',
            'Թող ձեր բոլոր երականքներն իրականանան',
            'Մնացեք առողջ և երջանիկ',
            'Ջերմ և լուսավոր տոներ',
        ],
        moreWish: 'Մեկ այլ ցանկություն',
        fireworks: n => `🎆 <b>${n}</b>`,
        soundOn: '🔊',
        soundOff: '🔇',
        hint: 'Սեղմեք ցանկացած տեղ՝ հրավառություն սկսելու համար · սեղմած պահեք՝ մի քանի հրավառություն կատարելու համար',
        dayUnit: 'օր',
    },
};

export const T = STR[cfg.lang] || STR.ru;

// Режим любви: романтические тексты + сердечки
export const LOVE = {
    hy: {
        title: cfg.name ? `Սիրով, ${cfg.name}!` : `Սիրով!`,
        wishes: [
            "Ձեզ հետ անցկացրած յուրաքանչյուր պահ կախարդական է",
            "Դու ստիպում ես իմ սրտին բաց թողնել մեկ զարկ",
            "Իմ սիրտը պատկանում է քեզ",
            "Հավիտյան և միշտ",
            "Դու իմ ամբողջ աշխարհն ես",
        ],
        hint: "Սեղմեք էկրանին՝ սրտիկներ ստանալու համար",
        fireworks: n => `❤ <b>${n}</b>`,
    },
    en: {
        title: cfg.name ? `With love, ${cfg.name}!` : 'With love!',
        wishes: [
            'You are my everything ❤',
            'Every moment with you is magic',
            'You make my heart skip a beat',
            'My heart belongs to you',
            'Forever and always ❤',
        ],
        hint: 'Tap for hearts · hold for a volley',
        fireworks: n => `❤ <b>${n}</b>`,
    },
    ru: {
        title: cfg.name ? `С любовью, ${cfg.name}!` : 'С любовью!',
        wishes: [
            'Ты — моё всё ❤',
            'Каждое мгновение с тобой — магия',
            'Ты заставляешь моё сердце биться чаще',
            'Моё сердце принадлежит тебе',
            'Навсегда и всегда ❤',
        ],
        hint: 'Кликай — сердца · зажми для серии',
        fireworks: n => `❤ <b>${n}</b>`,
    },
    uk: {
        title: cfg.name ? `З любов'ю, ${cfg.name}!` : "З любов'ю!",
        wishes: [
            'Ти — моє все ❤',
            'Кожна мить з тобою — магія',
            'Ти змушуєш моє серце битись частіше',
            'Моє серце належить тобі',
            'Назавжди й завжди ❤',
        ],
        hint: 'Клікай — серця · затисни для серії',
        fireworks: n => `❤ <b>${n}</b>`,
    },
};

// Активные строки: в режиме любви — романтические
export const S = cfg.love ? ({ ...T, ...(LOVE[cfg.lang] || LOVE.en) }) : T;

export const PALETTES = {
    newyear: { hues: [45, 200, 320, 140, 280, 0, 60, 190], snowColor: '230, 244, 255' },
    golden:  { hues: [45, 50, 35, 60],                  snowColor: '255, 240, 200' },
    ice:     { hues: [190, 200, 210, 220],             snowColor: '210, 235, 255' },
    love:    { hues: [335, 350, 0, 15, 25, 320, 300],  snowColor: '255, 220, 235' },
};

export const PALETTE = PALETTES[cfg.theme] || PALETTES.newyear;
