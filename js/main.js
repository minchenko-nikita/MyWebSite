// ===== Mobile nav =====
const navToggle = document.querySelector('.nav__toggle');
const navList = document.getElementById('nav-list');
if (navToggle && navList) {
	navToggle.addEventListener('click', () => {
		const open = navList.classList.toggle('nav__list--open');
		navToggle.setAttribute('aria-expanded', String(open));
	});
}

// ===== Smooth anchor scroll (with header offset) =====
function scrollWithOffset(target) {
	const el = document.querySelector(target);
	if (!el) return;
	const headerH = document.querySelector('.header')?.offsetHeight || 0;
	const top = el.getBoundingClientRect().top + window.scrollY - headerH - 8;
	window.scrollTo({ top, behavior: 'smooth' });
}

// Делегирование якорей (учёт лого и #top)
document.addEventListener('click', (e) => {
	if (e.defaultPrevented) return;
	const a = e.target.closest('a[href^="#"]');
	if (!a) return;

	// Клик по логотипу — всегда к #hero
	if (a.classList.contains('logo')) {
		e.preventDefault();
		scrollWithOffset('#hero');
		navList?.classList.remove('nav__list--open');
		navToggle?.setAttribute('aria-expanded', 'false');
		return;
	}

	const hash = a.getAttribute('href');

	// Якорь #top — абсолютный верх страницы
	if (hash === '#top') {
		e.preventDefault();
		window.scrollTo({ top: 0, behavior: 'smooth' });
		navList?.classList.remove('nav__list--open');
		navToggle?.setAttribute('aria-expanded', 'false');
		return;
	}

	// Обычные якоря
	if (hash && hash.length > 1) {
		e.preventDefault();
		scrollWithOffset(hash);
		navList?.classList.remove('nav__list--open');
		navToggle?.setAttribute('aria-expanded', 'false');
	}
});

// ===== Reveal on scroll =====
const io = new IntersectionObserver((entries) => {
	entries.forEach((en) => { if (en.isIntersecting) en.target.classList.add('is-in'); });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// ===== Back to top =====
const toTop = document.querySelector('.totop');
function toggleToTop() {
	if (window.scrollY > 500) toTop?.classList.add('totop--show');
	else toTop?.classList.remove('totop--show');
}
window.addEventListener('scroll', toggleToTop);
toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
toggleToTop();

// ===== Carousel (scroll-snap + controls + dots + dynamic slides) =====
const track = document.getElementById('track');
const prev = document.getElementById('prev');
const next = document.getElementById('next');
const dots = document.getElementById('dots');

// ---- Проекты (редактируй под себя) ----
const projectsData = [
	{
		title: "Landing «Clean&Co",
		desc: "Адаптивная, BEM, плавные анимации.",
		tech: ["HTML", "CSS", "JS"],
		img: "./assets/img/projects/1.png",
		demo: "https://minchenko-nikita.github.io/Cleanliness/",
	},
	{
		title: "Landing «Portfolio photo»",
		desc: "Таблицы, фильтры, анимации.",
		tech: ["HTML", "CSS", "JS"],
		img: "./assets/img/projects/2.jpg",
		demo: "https://minchenko-nikita.github.io/Portfolio-site/",
	},
	{
		title: "Aveji",
		desc: "Набор компонентов и состояний.",
		tech: ["HTML", "CSS", "JS"],
		img: "./assets/img/projects/3.jpg",
		demo: "https://minchenko-nikita.github.io/Aveji/",
	},
	{
		title: "Manicure studio",
		desc: "Минималистичный портфолио-сайт.",
		tech: ["HTML", "CSS", "JS"],
		img: "./assets/img/projects/project-portfolio.webp",
		demo: "https://minchenko-nikita.github.io/manicure_studio/",
	}
];


// Генерация слайдов по данным
function renderSlides() {
	if (!track) return;
	track.innerHTML = '';
	projectsData.forEach(p => {
		const art = document.createElement('article');
		art.className = 'card project';
		art.innerHTML = `
      <img class="project__img" src="${p.img || ''}" alt="${p.title}" loading="lazy" />
      <h3 class="project__title">${p.title}</h3>
      <p class="project__desc">${p.desc}</p>
      <div class="project__meta">${p.tech.map(t => `<span>${t}</span>`).join('')}</div>
      <div class="project__links">
        ${p.demo ? `<a href="${p.demo}" class="button button--ghost" target="_blank" rel="noopener">Demo</a>` : ''}
        ${p.repo ? `<a href="${p.repo}" class="button button--ghost" target="_blank" rel="noopener">GitHub</a>` : ''}
      </div>
    `;
		// Фолбэк заглушки при ошибке загрузки
		const img = art.querySelector('.project__img');
		img.addEventListener('error', () => {
			img.remove();
			const ph = document.createElement('div');
			ph.className = 'project__thumb';
			art.prepend(ph);
		}, { once: true });

		track.appendChild(art);
	});
}

function slides() { return Array.from(track.querySelectorAll('.project')); }
function slideWidth() { return slides()[0]?.getBoundingClientRect().width || 320; }

// Активный слайд: левая граница ближе к текущему scrollLeft
function activeIndex() {
	const list = slides();
	const sl = track.scrollLeft;
	let idx = 0, best = Infinity;
	list.forEach((el, i) => {
		const dist = Math.abs(el.offsetLeft - sl);
		if (dist < best) { best = dist; idx = i; }
	});
	return idx;
}

function renderDots() {
	if (!dots) return;
	dots.innerHTML = '';
	slides().forEach((_, i) => {
		const d = document.createElement('button');
		d.className = 'carousel__dot';
		d.setAttribute('aria-label', `Go to slide ${i + 1}`);
		d.addEventListener('click', () => {
			track.scrollTo({ left: slides()[i].offsetLeft - 8, behavior: 'smooth' });
		});
		dots.appendChild(d);
	});
	updateDots();
}

function updateDots() {
	if (!dots) return;
	const idx = activeIndex();
	dots.querySelectorAll('.carousel__dot').forEach((b, i) => {
		b.classList.toggle('is-active', i === idx);
	});
}

// Контролы
prev?.addEventListener('click', () => track.scrollBy({ left: - (slideWidth() + 16), behavior: 'smooth' }));
next?.addEventListener('click', () => track.scrollBy({ left: (slideWidth() + 16), behavior: 'smooth' }));

// Обновление индикаторов при скролле (debounced rAF)
let dotRaf = null;
track?.addEventListener('scroll', () => {
	if (dotRaf) cancelAnimationFrame(dotRaf);
	dotRaf = requestAnimationFrame(updateDots);
});

// Перерисовка точек при ресайзе
window.addEventListener('resize', () => { renderDots(); });

// Инициализация карусели (жёстко ставим в начало)
function initCarousel() {
	if (!track || !dots) return;
	renderSlides();
	renderDots();
	const first = slides()[0];
	if (first) track.scrollTo({ left: first.offsetLeft, behavior: 'auto' });
	requestAnimationFrame(updateDots);
}
initCarousel();

// ===== I18n (RU/EN) =====
// Требует подключённый translations.js (window.T)
const LANG_KEY = 'lang';
function detectLang() {
	const n = navigator.language || 'ru';
	return n.toLowerCase().startsWith('ru') ? 'ru' : 'en';
}
function getLang() { return localStorage.getItem(LANG_KEY) || detectLang(); }
function setLang(lang) {
	localStorage.setItem(LANG_KEY, lang);
	applyLang(lang);
}
function applyLang(lang) {
	const dict = window.T?.[lang] || window.T?.ru || {};
	document.documentElement.lang = lang;
	if (dict.meta?.title) document.title = dict.meta.title;

	document.querySelectorAll('[data-i18n]').forEach((el) => {
		const path = el.getAttribute('data-i18n').split('.');
		let val = dict;
		path.forEach((k) => val = val?.[k]);
		if (typeof val === 'string') el.textContent = val;
	});

	const btn = document.getElementById('lang-toggle');
	if (btn) btn.textContent = (lang || 'ru').toUpperCase();
}
document.getElementById('lang-toggle')?.addEventListener('click', () => {
	const next = getLang() === 'ru' ? 'en' : 'ru';
	setLang(next);
});
applyLang(getLang());

// ===== Certificates slider (simple, auto 3s, with safe fallback) =====
const certImg = document.getElementById('cert-img');
const certCap = document.getElementById('cert-cap');
const certPrev = document.getElementById('cert-prev');
const certNext = document.getElementById('cert-next');
const certDots = document.getElementById('cert-dots');

// список файлов (положи их в ./assets/img/certs/)
const certificates = [
	{ src: './assets/img/certs/1.jpg', caption: 'Сертификат 1' },
	{ src: './assets/img/certs/2.jpg', caption: 'Сертификат 2' },
	{ src: './assets/img/certs/3.jpg', caption: 'Сертификат 3' },
];

// очень простой встроенный плейсхолдер (SVG)
const CERT_FALLBACK =
	'data:image/svg+xml;utf8,' +
	encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500">
      <rect width="100%" height="100%" fill="#101722"/>
      <rect x="10" y="10" width="780" height="480" fill="none" stroke="#1a2430"/>
      <text x="50%" y="50%" fill="#93a0b4" font-family="Arial" font-size="18" text-anchor="middle">Изображение не найдено</text>
    </svg>`
	);

let certIndex = 0;
let certTimer = null;

function renderCertDots() {
	if (!certDots) return;
	certDots.innerHTML = '';
	certificates.forEach((_, i) => {
		const b = document.createElement('button');
		b.className = 'cert-slider__dot';
		b.setAttribute('aria-label', `Go to certificate ${i + 1}`);
		b.addEventListener('click', () => showCert(i, true));
		certDots.appendChild(b);
	});
}

function updateCertDots() {
	if (!certDots) return;
	certDots.querySelectorAll('.cert-slider__dot').forEach((d, i) => {
		d.classList.toggle('is-active', i === certIndex);
	});
}

// Без скрытия <img>: сначала пробуем загрузить во временный объект Image.
// Если удалось — меняем src; если нет — ставим fallback.
function showCert(i, resetTimer = false) {
	if (!certImg || !certCap || certificates.length === 0) return;

	certIndex = (i + certificates.length) % certificates.length;
	const item = certificates[certIndex];

	const probe = new Image();
	probe.onload = () => {
		certImg.style.display = '';                 // вдруг раньше кто-то скрывал
		certImg.src = item.src;                     // подменяем, когда точно загрузилось
		certImg.alt = item.caption || `Сертификат ${certIndex + 1}`;
		certCap.textContent = item.caption || '';
		updateCertDots();
	};
	probe.onerror = () => {
		certImg.style.display = '';
		certImg.src = CERT_FALLBACK;                // ставим плейсхолдер
		certImg.alt = 'Изображение не найдено';
		certCap.textContent = item.caption || '';
		updateCertDots();
	};
	probe.src = item.src;

	if (resetTimer) restartCertAuto();
}

function nextCert() { showCert(certIndex + 1, true); }
function prevCert() { showCert(certIndex - 1, true); }

function startCertAuto() {
	stopCertAuto();
	certTimer = setInterval(() => showCert(certIndex + 1, false), 3000);
}
function stopCertAuto() {
	if (certTimer) { clearInterval(certTimer); certTimer = null; }
}
function restartCertAuto() { startCertAuto(); }

// Навешиваем обработчики
certNext?.addEventListener('click', nextCert);
certPrev?.addEventListener('click', prevCert);

// Пауза при наведении
const viewport = document.querySelector('.cert-slider__viewport');
viewport?.addEventListener('mouseenter', stopCertAuto);
viewport?.addEventListener('mouseleave', startCertAuto);

// Инициализация
if (certImg && certDots) {
	renderCertDots();
	showCert(0);
	startCertAuto();
	document.addEventListener('keydown', (e) => {
		if (e.key === 'ArrowLeft') prevCert();
		if (e.key === 'ArrowRight') nextCert();
	});
}

function showCert(i, resetTimer = false) {
	if (!certImg || !certCap || certificates.length === 0) return;

	certIndex = (i + certificates.length) % certificates.length;
	const item = certificates[certIndex];

	// Добавляем класс для плавного исчезновения
	certImg.classList.add('is-fading');

	setTimeout(() => {
		const probe = new Image();
		probe.onload = () => {
			certImg.src = item.src;
			certImg.alt = item.caption || `Сертификат ${certIndex + 1}`;
			certCap.textContent = item.caption || '';
			updateCertDots();
		};
		probe.onerror = () => {
			certImg.src = CERT_FALLBACK;
			certImg.alt = 'Изображение не найдено';
			certCap.textContent = item.caption || '';
			updateCertDots();
		};
		probe.src = item.src;

		// После замены — убираем затемнение
		certImg.classList.remove('is-fading');
	}, 300); // чуть меньше, чем transition (0.5s), чтобы выглядело плавно

	if (resetTimer) restartCertAuto();

}
