// Обрано Vue 3: підключається одним тегом script без збірки.
// Використовується runtime-збірка (vue.runtime.global.prod.js) без компілятора шаблонів:
// розмітку компонентів описано render-функціями через h(), тому браузеру не потрібен eval/new Function
// і сторінка працює під суворою Content-Security-Policy без 'unsafe-eval'.
console.log('script.js підключено');

const { createApp, h } = Vue;

const API_URL = '/api/notes';
const REQUEST_TIMEOUT_MS = 5000;

const notes = [
    { id: 1, topic: 'Основні поняття теорії ймовірностей', subject: 'Теорія ймовірностей', pages: 12, text: 'Випадкова подія, простір елементарних подій, класичне та статистичне означення ймовірності.', date: '2026-09-08', examSoon: true, image: 'assets/img/bodnarchuk.avif' },
    { id: 2, topic: 'Ймовірність випадкової події', subject: 'Теорія ймовірностей', pages: 9, text: 'Властивості ймовірності, сума та добуток подій, умовна ймовірність і формула повної ймовірності.', date: '2026-09-15', examSoon: true, image: 'assets/img/dice.jpg' },
    { id: 3, topic: 'Схема Бернуллі та формула Пуассона', subject: 'Теорія ймовірностей', pages: 7, text: 'Повторні незалежні випробування: формула Бернуллі, наближення Пуассона та локальна теорема Лапласа.', date: '2026-10-27', examSoon: true },
    { id: 4, topic: 'Моделювання та аналіз вимог до ПЗ', subject: 'Компоненти програмної інженерії', pages: 15, text: 'Функціональні та нефункціональні вимоги, діаграми варіантів використання, специфікація вимог.', date: '2026-09-10', examSoon: false, image: 'assets/img/kpi1.png' },
    { id: 5, topic: 'Вступ до Бізнес Аналізу', subject: 'Компоненти програмної інженерії', pages: 8, text: 'Роль бізнес-аналітика, зацікавлені сторони, збір та аналіз бізнес-вимог.', date: '2026-09-17', examSoon: false, image: 'assets/img/kpi2.jpg' },
    { id: 6, topic: 'Організація мережі', subject: 'Програмування веб-застосувань', pages: 10, text: 'Модель OSI, стек TCP/IP, IP-адреси, DNS і шлях HTTP-запиту від браузера до сервера.', date: '2026-09-09', examSoon: false, image: 'assets/img/network.jpg' },
    { id: 7, topic: 'Формати обміну даними', subject: 'Програмування веб-застосувань', pages: 6, text: 'JSON, XML та YAML: синтаксис, порівняння і використання в обміні даними між клієнтом і сервером.', date: '2026-09-23', examSoon: false, image: 'assets/img/web.jpeg' },
    { id: 8, topic: 'Основи JavaScript', subject: 'Програмування веб-застосувань', pages: 11, text: 'Змінні let/const, типи даних, умови, цикли та функції, підключення script.js до сторінки.', date: '2026-11-20', examSoon: false },
    { id: 9, topic: 'ER-модель предметної області', subject: 'Бази даних', pages: 11, text: 'Сутності, атрибути та зв’язки, кардинальність, нотація Чена і перехід до логічної моделі.', date: '2026-09-11', examSoon: true, image: 'assets/img/er-model.jpg' },
    { id: 10, topic: 'Реляційна модель та SQL', subject: 'Бази даних', pages: 14, text: 'Таблиці, первинні та зовнішні ключі, базові запити SELECT, INSERT, UPDATE і DELETE.', date: '2026-10-02', examSoon: true, image: 'assets/img/database.png' },
    { id: 11, topic: 'Аналіз складності алгоритмів', subject: 'Проєктування алгоритмів', pages: 13, text: 'Асимптотична складність, нотації O, Ω, Θ, аналіз циклів і рекурсивних алгоритмів.', date: '2026-09-12', examSoon: true, image: 'assets/img/analysis.webp' },
    { id: 12, topic: 'Алгоритми сортування', subject: 'Проєктування алгоритмів', pages: 16, text: 'Сортування вставками, злиттям, швидке сортування та їх порівняння за складністю.', date: '2026-10-05', examSoon: true, image: 'assets/img/algorithms.png' }
];

const daysUntilExam = {
    'Теорія ймовірностей': 6,
    'Бази даних': 10,
    'Проєктування алгоритмів': 4
};

const notesCount = document.querySelector('#notes-count');
const noteForm = document.querySelector('#note-form');
const subjectSelect = document.querySelector('#note-subject');
const topicInput = document.querySelector('#note-topic');
const pagesInput = document.querySelector('#note-pages');
const textInput = document.querySelector('#note-text');
const submitButton = document.querySelector('#submit-btn');
const cancelEditButton = document.querySelector('#cancel-edit');
const storageError = document.querySelector('#storage-error');
const overallProgress = document.querySelector('#overall-progress');
const formSection = document.querySelector('#add-note');
const notesSection = document.querySelector('#notes-list');
const librarySection = document.querySelector('#library');
const pageView = document.querySelector('#page-view');
const navLinks = document.querySelectorAll('header nav a[data-link]');
const overallProgressBar = document.querySelector('#overall-progress-bar');
const overallProgressLabel = document.querySelector('#overall-progress-label');
const topicError = document.querySelector('#topic-error');
const formMessage = document.querySelector('#form-message');
const libraryList = document.querySelector('#library-list');
const libraryStatus = document.querySelector('#library-status');
const libraryError = document.querySelector('#library-error');
const reloadButton = document.querySelector('#reload-btn');
const librarySubject = document.querySelector('#library-subject');
const libraryEmpty = document.querySelector('#library-empty');

const firstNote = notes[0];
console.log(`Типи полів конспекту: subject — ${typeof firstNote.subject}, pages — ${typeof firstNote.pages}, examSoon — ${typeof firstNote.examSoon}`);

// рахує кількість конспектів по кожному предмету за допомогою циклу for
function countNotesBySubject(list) {
    const counts = {};

    for (let i = 0; i < list.length; i++) {
        const subject = list[i].subject;
        counts[subject] = counts[subject] === undefined ? 1 : counts[subject] + 1;
    }

    return counts;
}

// виводить у консоль загальну кількість конспектів, сторінок, середній обсяг і кількість по предметах
function printSummary(list) {
    const counts = countNotesBySubject(list);
    let totalPages = 0;

    for (const note of list) {
        totalPages += note.pages;
    }

    console.group('Підсумок по конспектах');
    console.log(`Усього конспектів: ${list.length}`);
    console.log(`Усього сторінок: ${totalPages}`);
    console.log(`Середній обсяг конспекту: ${(totalPages / list.length).toFixed(1)} стор.`);
    console.log('Кількість конспектів по предметах:');

    for (const subject of Object.keys(counts)) {
        console.log(`  ${subject}: ${counts[subject]}`);
    }

    console.groupEnd();
}

// позначає предмети з examSoon === true і повертає їх список
function markExamSubjects(list) {
    const examSubjects = [];

    console.group('Предмети з найближчим іспитом');

    for (const note of list) {
        if (note.examSoon === true) {
            if (!examSubjects.includes(note.subject)) {
                examSubjects.push(note.subject);
            }
        }
    }

    const counts = countNotesBySubject(list);

    for (const subject of Object.keys(counts)) {
        if (examSubjects.includes(subject)) {
            console.log(`[СКОРО ІСПИТ] ${subject}`);
        } else {
            console.log(`[без поспіху] ${subject}`);
        }
    }

    const message = examSubjects.length > 0
        ? `Потрібно повторити предметів: ${examSubjects.length}`
        : 'Найближчим часом іспитів немає';
    console.log(message);

    console.groupEnd();

    return examSubjects;
}

// стрілкова функція: рахує, скільки сторінок треба повторювати щодня до іспиту
const pagesPerDay = (pages, daysLeft) => Math.ceil(pages / daysLeft);

// стрілкова функція: складає план повторення для кожного предмета з найближчим іспитом
const planRevision = (list, examSubjects, daysBySubject) => {
    console.group('План повторення до іспитів');

    for (const subject of examSubjects) {
        let subjectPages = 0;

        for (const note of list) {
            if (note.subject === subject) {
                subjectPages += note.pages;
            }
        }

        const daysLeft = daysBySubject[subject];

        if (daysLeft === undefined || daysLeft <= 0) {
            console.log(`${subject}: дата іспиту не вказана`);
            continue;
        }

        const perDay = pagesPerDay(subjectPages, daysLeft);
        const pace = perDay > 5 ? 'інтенсивний темп' : 'спокійний темп';
        console.log(`${subject}: ${subjectPages} стор. за ${daysLeft} дн. → ${perDay} стор./день (${pace})`);
    }

    console.groupEnd();
};

printSummary(notes);
const examSubjects = markExamSubjects(notes);
planRevision(notes, examSubjects, daysUntilExam);

const getInitials = subject => subject
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase();

// створює картку одного конспекту: заголовок, предмет, обсяг, зображення та позначку «скоро іспит»
function createNoteCard(note) {
    const card = document.createElement('article');
    card.classList.add('card');
    card.dataset.id = note.id;
    card.dataset.subject = note.subject;

    if (note.examSoon) {
        card.classList.add('exam-soon');

        const badge = document.createElement('span');
        badge.classList.add('badge', 'exam-badge');
        badge.textContent = 'Скоро іспит';
        card.append(badge);
    }

    const title = document.createElement('h3');
    title.textContent = note.topic;

    const subject = document.createElement('p');
    subject.classList.add('card-subject');
    subject.textContent = note.subject;

    card.append(title, subject);

    if (note.text) {
        const text = document.createElement('p');
        text.classList.add('card-text');
        text.textContent = note.text;
        card.append(text);
    }

    if (note.pages !== undefined) {
        const pages = document.createElement('p');
        pages.classList.add('card-meta');
        pages.textContent = `${note.pages} стор.`;
        card.append(pages);
    }

    if (typeof note.examSoon === 'boolean') {
        const examToggle = document.createElement('label');
        examToggle.classList.add('exam-toggle');

        const examCheckbox = document.createElement('input');
        examCheckbox.type = 'checkbox';
        examCheckbox.classList.add('exam-checkbox');
        examCheckbox.checked = note.examSoon;

        examToggle.append(examCheckbox, 'Скоро іспит');
        card.append(examToggle);
    }

    if (note.image) {
        const img = document.createElement('img');
        img.src = note.image;
        img.setAttribute('alt', `Ілюстрація до конспекту «${note.topic}»`);
        card.append(img);
    } else if (note.pages !== undefined) {
        const cover = document.createElement('div');
        cover.classList.add('card-cover');
        cover.setAttribute('aria-hidden', 'true');
        cover.textContent = getInitials(note.subject);
        card.append(cover);
    }

    return card;
}

// renderNotes() з практикуму 7 видалено: список конспектів тепер рендерить Vue-компонент NoteSummary.

function updateNotesCount(list) {
    let examCount = 0;

    for (const note of list) {
        if (note.examSoon) {
            examCount++;
        }
    }

    notesCount.textContent = `Усього конспектів: ${list.length}. Скоро іспит: ${examCount}.`;
}

// рахує відсоток конспектів, позначених вивченими, з реального масиву даних
function calcLearnedPercent(list) {
    if (list.length === 0) {
        return 0;
    }

    let learnedCount = 0;

    for (const note of list) {
        if (note.learned) {
            learnedCount++;
        }
    }

    return Math.round(learnedCount / list.length * 100);
}

// оновлює загальний прогрес-бар у бічній панелі: ширина смуги змінюється плавно через CSS transition
function updateOverallProgress(list) {
    const percent = calcLearnedPercent(list);
    overallProgressBar.style.width = `${percent}%`;
    overallProgressBar.classList.toggle('is-complete', percent === 100);
    overallProgress.setAttribute('aria-valuenow', percent);
    overallProgressLabel.textContent = `Вивчено ${percent}% усіх конспектів`;
}

const STORAGE_KEY = 'studyNotes';
const MIGRATION_KEY = 'studyNotesMigrated';
const DB_NAME = 'StudyNotesDB';
const DB_VERSION = 1;
const STORE_NAME = 'notes';
const LOCAL_COPY_TTL_DAYS = 30;

let dbPromise = null;

function saveToLocalStorage(items) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ savedAt: Date.now(), items: items }));
    } catch (error) {
        console.error('Не вдалося зберегти конспекти в localStorage:', error);
    }
}

function loadFromLocalStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);

        if (!raw) {
            return [];
        }

        const data = JSON.parse(raw);

        if (Array.isArray(data)) {
            return data;
        }

        const ageInDays = (Date.now() - data.savedAt) / (1000 * 60 * 60 * 24);

        if (ageInDays > LOCAL_COPY_TTL_DAYS) {
            localStorage.removeItem(STORAGE_KEY);
            return [];
        }

        return Array.isArray(data.items) ? data.items : [];
    } catch (error) {
        console.error('Пошкоджені дані в localStorage:', error);
        return [];
    }
}

// відкриває базу StudyNotesDB; при першому запуску створює сховище notes з ключем id
function openDB() {
    if (dbPromise) {
        return dbPromise;
    }

    dbPromise = new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) {
            reject(new Error('IndexedDB не підтримується браузером'));
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = event => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error('Відкриття бази заблоковано іншою вкладкою'));
    });

    dbPromise.catch(() => {
        dbPromise = null;
    });

    return dbPromise;
}

// записує конспект у сховище: put створює новий запис або оновлює наявний з тим самим id
async function putItem(item) {
    const db = await openDB();

    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(item);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

// додає новий конспект
async function addItem(item) {
    return putItem(item);
}

// оновлює наявний конспект
async function updateItem(item) {
    return putItem(item);
}

// повертає всі конспекти зі сховища, впорядковані за id
async function getAllItems() {
    const db = await openDB();

    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const request = tx.objectStore(STORE_NAME).getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// видаляє конспект за id
async function deleteItem(id) {
    const db = await openDB();

    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

// одноразова міграція: якщо сховище порожнє, переносить конспекти з localStorage (або стартові) і ставить прапорець
async function migrateFromLocalStorage() {
    if (localStorage.getItem(MIGRATION_KEY) === 'true') {
        localStorage.removeItem(STORAGE_KEY);
        return;
    }

    const existing = await getAllItems();

    if (existing.length === 0) {
        const saved = loadFromLocalStorage();
        const source = saved.length > 0 ? saved : notes.map(note => ({ ...note, learned: false }));

        for (const note of source) {
            await addItem(note);
        }

        console.log(`Перенесено в IndexedDB конспектів: ${source.length}`);
    }

    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(MIGRATION_KEY, 'true');
}

const formatDate = date => date ? new Date(date).toLocaleDateString('uk-UA') : '';

const today = () => new Date().toLocaleDateString('sv-SE');

const subjects = [
    { id: 'theory', name: 'Теорія ймовірностей' },
    { id: 'kpi', name: 'Компоненти програмної інженерії' },
    { id: 'web', name: 'Програмування веб-застосувань' },
    { id: 'db', name: 'Бази даних' },
    { id: 'algo', name: 'Проєктування алгоритмів' }
];

const NoteSummary = {
    props: {
        id: { type: Number, required: true },
        subject: { type: String, required: true },
        topic: { type: String, required: true },
        pages: { type: Number, required: true },
        text: { type: String, default: '' },
        date: { type: String, default: '' },
        examSoon: { type: Boolean, default: false },
        learned: { type: Boolean, default: false },
        image: { type: String, default: '' }
    },
    emits: ['toggle-learned', 'toggle-exam', 'edit', 'remove'],
    computed: {
        initials() {
            return getInitials(this.subject);
        },
        formattedDate() {
            return formatDate(this.date);
        }
    },
    // render-функція замість рядкового шаблону: та сама розмітка картки, описана через h(тег, атрибути, діти)
    render() {
        const children = [];

        if (this.examSoon) {
            children.push(h('span', { class: 'badge exam-badge' }, 'Скоро іспит'));
        }

        children.push(
            h('h3', [
                h('a', { href: `#/notes/${this.id}`, class: 'card-link', 'data-link': '' }, this.topic)
            ]),
            h('p', { class: 'card-subject' }, this.subject)
        );

        if (this.text) {
            children.push(h('p', { class: 'card-text' }, this.text));
        }

        children.push(
            h('p', { class: 'card-meta' }, this.formattedDate ? `${this.pages} стор. · ${this.formattedDate}` : `${this.pages} стор.`),
            h('label', { class: 'exam-toggle' }, [
                h('input', {
                    type: 'checkbox',
                    class: 'exam-checkbox',
                    checked: this.examSoon,
                    onChange: () => this.$emit('toggle-exam', this.id)
                }),
                ' Скоро іспит'
            ]),
            h('button', {
                type: 'button',
                class: 'learned-btn',
                'aria-pressed': this.learned,
                onClick: () => this.$emit('toggle-learned', this.id)
            }, this.learned ? 'Вивчено ✓' : 'Позначити вивченим'),
            h('div', { class: 'card-actions' }, [
                h('button', { type: 'button', class: 'link-btn', onClick: () => this.$emit('edit', this.id) }, 'Редагувати'),
                h('button', { type: 'button', class: 'link-btn link-btn-danger', onClick: () => this.$emit('remove', this.id) }, 'Видалити')
            ])
        );

        if (this.image) {
            children.push(h('img', { src: this.image, alt: `Ілюстрація до конспекту «${this.topic}»` }));
        } else {
            children.push(h('div', { class: 'card-cover', 'aria-hidden': 'true' }, this.initials));
        }

        return h('article', {
            class: ['card', { 'exam-soon': this.examSoon, learned: this.learned }],
            'data-id': this.id,
            'data-subject': this.subject
        }, children);
    }
};

const notesApp = createApp({
    components: { NoteSummary },
    data() {
        return {
            notes: [],
            subjects: subjects,
            subjectFilter: '',
            loading: true,
            useFallback: false,
            routeSubject: null
        };
    },
    computed: {
        subjectGroups() {
            return this.subjects
                .filter(subject => {
                    const activeFilter = this.routeSubject || this.subjectFilter;
                    return activeFilter === '' || subject.name === activeFilter;
                })
                .map(subject => {
                    const subjectNotes = this.notes.filter(note => note.subject === subject.name);

                    return {
                        ...subject,
                        notes: subjectNotes,
                        learnedCount: subjectNotes.filter(note => note.learned).length,
                        percent: calcLearnedPercent(subjectNotes)
                    };
                });
        }
    },
    watch: {
        notes: {
            handler(list) {
                updateNotesCount(list);
                updateOverallProgress(list);
            },
            deep: true
        }
    },
    methods: {
        async reload() {
            this.notes = await getAllItems();
            this.loading = false;
        },
        useLocalStorage() {
            this.useFallback = true;
            const saved = loadFromLocalStorage();
            this.notes = saved.length > 0 ? saved : notes.map(note => ({ ...note, learned: false }));
            this.loading = false;
        },
        async saveNote(note) {
            if (this.useFallback) {
                const exists = this.notes.some(item => item.id === note.id);
                this.notes = exists
                    ? this.notes.map(item => item.id === note.id ? note : item)
                    : [...this.notes, note];
                saveToLocalStorage(this.notes);
                return;
            }

            if (this.notes.some(item => item.id === note.id)) {
                await updateItem(note);
            } else {
                await addItem(note);
            }

            await this.reload();
        },
        async toggleLearned(id) {
            const note = this.notes.find(item => item.id === id);
            await this.saveNote({ ...note, learned: !note.learned });
        },
        async toggleExam(id) {
            const note = this.notes.find(item => item.id === id);
            await this.saveNote({ ...note, examSoon: !note.examSoon });
        },
        startEdit(id) {
            const note = this.notes.find(item => item.id === id);
            fillFormForEdit({ ...note });
        },
        async removeNote(id) {
            const note = this.notes.find(item => item.id === id);

            if (!confirm(`Видалити конспект «${note.topic}»?`)) {
                return;
            }

            if (this.useFallback) {
                this.notes = this.notes.filter(item => item.id !== id);
                saveToLocalStorage(this.notes);
            } else {
                await deleteItem(id);
                await this.reload();
            }

            if (Number(noteForm.dataset.editId) === id) {
                resetForm();
            }
        },
        showSubject(name) {
            this.routeSubject = name;
        },
        findNote(id) {
            return this.notes.find(item => item.id === id);
        },
        // секція одного предмета: заголовок, прогрес вивчення і картки NoteSummary (аналог v-for у шаблоні)
        renderGroup(group) {
            return h('section', {
                key: group.id,
                id: group.id,
                class: ['subject', `subject-${group.id}`],
                'data-subject': group.name
            }, [
                h('h2', group.name),
                h('div', { class: 'subject-progress' }, [
                    h('div', {
                        class: 'progress',
                        role: 'progressbar',
                        'aria-valuemin': '0',
                        'aria-valuemax': '100',
                        'aria-valuenow': group.percent,
                        'aria-label': `Вивчено тем з предмета ${group.name}`
                    }, [
                        h('div', {
                            class: ['progress-bar', { 'is-complete': group.percent === 100 }],
                            style: { width: `${group.percent}%` }
                        })
                    ]),
                    h('p', { class: 'progress-label' }, `Вивчено ${group.learnedCount} з ${group.notes.length} тем · ${group.percent}%`)
                ]),
                h('div', { class: 'cards' }, group.notes.map(note => h(NoteSummary, {
                    key: note.id,
                    id: note.id,
                    subject: note.subject,
                    topic: note.topic,
                    pages: note.pages,
                    text: note.text,
                    date: note.date,
                    examSoon: note.examSoon,
                    learned: note.learned,
                    image: note.image,
                    onToggleLearned: this.toggleLearned,
                    onToggleExam: this.toggleExam,
                    onEdit: this.startEdit,
                    onRemove: this.removeNote
                }))),
                !this.loading && group.notes.length === 0
                    ? h('p', { class: 'empty-message' }, 'Конспектів з цього предмета поки немає.')
                    : null
            ]);
        }
    },
    // render-функція кореневого компонента: панель фільтра, статус завантаження і секції предметів з картками
    render() {
        return [
            h('div', { class: 'notes-toolbar' }, this.routeSubject
                ? [h('a', { href: '#/', class: 'back-link', 'data-link': '' }, '← Усі предмети')]
                : [
                    h('label', { for: 'subject-filter' }, 'Предмет'),
                    // аналог v-model: значення береться з даних, а подія change записує вибір назад у subjectFilter
                    h('select', {
                        id: 'subject-filter',
                        value: this.subjectFilter,
                        onChange: event => {
                            this.subjectFilter = event.target.value;
                        }
                    }, [
                        h('option', { value: '' }, 'Усі предмети'),
                        ...this.subjects.map(subject => h('option', { key: subject.id, value: subject.name }, subject.name))
                    ])
                ]),
            this.loading ? h('p', { class: 'status-message' }, 'Завантаження конспектів зі сховища…') : null,
            ...this.subjectGroups.map(group => this.renderGroup(group))
        ];
    }
}).mount('#notes-list');

function validateTopic() {
    const topic = topicInput.value.trim();
    let message = '';

    if (topicInput.value !== '' && topic.length < 3) {
        message = 'Тема має містити щонайменше 3 символи, не враховуючи пробіли';
    }

    topicInput.setCustomValidity(message);
    topicError.textContent = message;
}

// обробник введення теми: власна перевірка довжини з повідомленням під полем
topicInput.addEventListener('input', validateTopic);

function fillFormForEdit(note) {
    noteForm.dataset.editId = note.id;
    subjectSelect.value = note.subject;
    topicInput.value = note.topic;
    pagesInput.value = note.pages;
    textInput.value = note.text || '';
    submitButton.textContent = 'Зберегти зміни';
    cancelEditButton.hidden = false;
    formMessage.textContent = `Редагування конспекту «${note.topic}».`;
    topicInput.focus();
}

function resetForm() {
    noteForm.reset();
    delete noteForm.dataset.editId;
    submitButton.textContent = 'Додати конспект';
    cancelEditButton.hidden = true;
    topicError.textContent = '';
    topicInput.setCustomValidity('');
}

// обробник надсилання форми: додає новий конспект або зберігає зміни відредагованого, без перезавантаження сторінки
noteForm.addEventListener('submit', async event => {
    event.preventDefault();
    validateTopic();

    if (!noteForm.checkValidity()) {
        noteForm.reportValidity();
        return;
    }

    const editId = noteForm.dataset.editId ? Number(noteForm.dataset.editId) : null;
    const original = editId !== null ? notesApp.findNote(editId) : null;
    const subject = subjectSelect.value;
    const topic = topicInput.value.trim();

    const note = {
        ...(original ? { ...original } : { examSoon: false, learned: false }),
        id: original ? original.id : Date.now(),
        topic: topic,
        subject: subject,
        pages: Number(pagesInput.value),
        text: textInput.value.trim(),
        date: original ? original.date : today()
    };

    try {
        await notesApp.saveNote(note);
        resetForm();
        formMessage.textContent = original
            ? `Зміни в конспекті «${topic}» збережено.`
            : `Конспект «${topic}» додано до предмета «${subject}».`;
    } catch (error) {
        console.error('Не вдалося зберегти конспект:', error);
        formMessage.textContent = 'Не вдалося зберегти конспект. Спробуйте ще раз.';
    }
});

// обробник кнопки «Скасувати»: виходить з режиму редагування
cancelEditButton.addEventListener('click', () => {
    resetForm();
    formMessage.textContent = '';
});

function renderList(container, list) {
    container.replaceChildren();

    for (const note of list) {
        container.append(createNoteCard(note));
    }
}

const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);

// поточний запит до бібліотеки: потрібен, щоб скасувати його, коли користувач змінює фільтр до отримання відповіді
let libraryController = null;

// повертає зрозуміле повідомлення залежно від типу помилки: таймаут, помилка сервера чи відсутність мережі
function getLoadErrorMessage(error) {
    if (error.name === 'TimeoutError') {
        return `Сервер не відповів за ${REQUEST_TIMEOUT_MS / 1000} с. Спробуйте ще раз — натисніть «Оновити».`;
    }

    if (error.status !== undefined) {
        return error.status >= 500
            ? `Помилка сервера (код ${error.status}). Конспекти тимчасово недоступні, спробуйте пізніше.`
            : `Сервер не зміг обробити запит (код ${error.status}).`;
    }

    if (error instanceof SyntaxError) {
        return 'Сервер повернув пошкоджені дані. Спробуйте пізніше.';
    }

    if (!navigator.onLine) {
        return 'Немає підключення до мережі. Перевірте з’єднання і натисніть «Оновити».';
    }

    return 'Не вдалося з’єднатися з сервером. Перевірте, чи запущено сервер, і натисніть «Оновити».';
}

// завантажує конспекти з локального сервера Node.js: GET /api/notes (фільтр за предметом — ?subject=...)
// має обмеження часу очікування і скасовує попередній запит, якщо фільтр змінили до отримання відповіді
async function loadData() {
    if (libraryController !== null) {
        libraryController.abort(new DOMException('Запит замінено новим', 'AbortError'));
    }

    const controller = new AbortController();
    libraryController = controller;

    const timeoutId = setTimeout(() => {
        controller.abort(new DOMException('Час очікування вичерпано', 'TimeoutError'));
    }, REQUEST_TIMEOUT_MS);

    libraryStatus.hidden = false;
    libraryError.hidden = true;
    libraryEmpty.hidden = true;
    reloadButton.disabled = true;

    const subject = librarySubject.value;
    const url = subject ? `${API_URL}?subject=${encodeURIComponent(subject)}` : API_URL;

    try {
        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
            const error = new Error(`Сервер повернув статус ${response.status}`);
            error.status = response.status;
            throw error;
        }

        const data = await response.json();
        console.log('Відповідь сервера:', data);

        const libraryNotes = data.map(note => ({
            id: `server-${note.id}`,
            topic: note.title,
            subject: note.subject,
            text: note.text
        }));

        renderList(libraryList, libraryNotes);
        libraryEmpty.hidden = libraryNotes.length > 0;
    } catch (error) {
        if (controller !== libraryController) {
            console.log(`Застарілий запит скасовано: ${url}`);
            return;
        }

        libraryList.replaceChildren();
        libraryError.textContent = getLoadErrorMessage(error);
        libraryError.hidden = false;
        console.error('Помилка завантаження конспектів з сервера:', error);
    } finally {
        clearTimeout(timeoutId);

        if (controller === libraryController) {
            libraryController = null;
            libraryStatus.hidden = true;
            reloadButton.disabled = false;
        }
    }
}

reloadButton.addEventListener('click', loadData);
librarySubject.addEventListener('change', loadData);

loadData();

async function initStorage() {
    try {
        await openDB();
        await migrateFromLocalStorage();
        await notesApp.reload();
    } catch (error) {
        console.error('Помилка відкриття IndexedDB:', error);
        storageError.textContent = 'Сховище браузера недоступне (можливо, увімкнено приватний режим). Конспекти збережуться лише в localStorage цього браузера.';
        storageError.hidden = false;
        notesApp.useLocalStorage();
    }
}

function showHomeParts(parts) {
    formSection.hidden = !parts.includes('form');
    notesSection.hidden = !parts.includes('notes');
    librarySection.hidden = !parts.includes('library');
    pageView.hidden = true;
    pageView.replaceChildren();
}

function showPage() {
    formSection.hidden = true;
    notesSection.hidden = true;
    librarySection.hidden = true;
    pageView.replaceChildren();
    pageView.hidden = false;
}

function renderHome() {
    showHomeParts(['form', 'notes', 'library']);
    notesApp.showSubject(null);
    document.title = 'Органайзер конспектів';
}

function renderSubject(params) {
    const subject = subjects.find(item => item.id === params.subject);

    if (subject === undefined) {
        renderNotFound();
        return;
    }

    showHomeParts(['notes']);
    notesApp.showSubject(subject.name);
    document.title = `${subject.name} — Органайзер конспектів`;
}

function renderLibrary() {
    showHomeParts(['library']);
    document.title = 'Бібліотека — Органайзер конспектів';
}

function renderNoteDetail(params) {
    const note = notesApp.findNote(Number(params.id));

    if (note === undefined) {
        renderNotFound();
        return;
    }

    const subject = subjects.find(item => item.name === note.subject);
    showPage();

    const details = document.createElement('section');
    details.classList.add('subject', 'note-details', `subject-${subject.id}`);

    const backLink = document.createElement('a');
    backLink.href = `#/subject/${subject.id}`;
    backLink.dataset.link = '';
    backLink.classList.add('back-link');
    backLink.textContent = `← Усі конспекти з предмета «${subject.name}»`;

    const heading = document.createElement('h2');
    heading.textContent = note.topic;

    const layout = document.createElement('div');
    layout.classList.add('note-details-layout');

    const card = createNoteCard({ ...note, text: '' });

    const body = document.createElement('div');
    body.classList.add('note-body');

    const bodyTitle = document.createElement('h3');
    bodyTitle.textContent = 'Зміст конспекту';

    const text = document.createElement('div');
    text.classList.add('note-text');
    text.textContent = note.text || 'Зміст ще не додано.';

    const meta = document.createElement('p');
    meta.classList.add('note-meta');
    meta.textContent = `Додано: ${formatDate(note.date)} · ${note.pages} стор. · ${note.learned ? 'вивчено' : 'ще не вивчено'}`;

    body.append(bodyTitle, text, meta);
    layout.append(card, body);
    details.append(backLink, heading, layout);
    pageView.append(details);

    document.title = `${note.topic} — Органайзер конспектів`;
}

function renderNotFound() {
    showPage();

    const section = document.createElement('section');
    section.classList.add('not-found');

    const heading = document.createElement('h2');
    heading.textContent = 'Сторінку не знайдено';

    const text = document.createElement('p');
    text.textContent = `За адресою «${getCurrentPath()}» нічого немає. Можливо, конспект видалено або посилання застаріло.`;

    const homeLink = document.createElement('a');
    homeLink.href = '#/';
    homeLink.dataset.link = '';
    homeLink.classList.add('btn');
    homeLink.textContent = 'На головну';

    section.append(heading, text, homeLink);
    pageView.append(section);

    document.title = 'Сторінку не знайдено — Органайзер конспектів';
}

// таблиця маршрутів SPA: шаблон шляху (параметри позначено двокрапкою) і view-функція, яка рендерить сторінку
const routes = [
    { path: '/', view: renderHome },
    { path: '/notes/:id', view: renderNoteDetail },
    { path: '/subject/:subject', view: renderSubject },
    { path: '/library', view: renderLibrary }
];

function matchRoute(path) {
    const pathParts = path.split('/').filter(Boolean);

    for (const route of routes) {
        const routeParts = route.path.split('/').filter(Boolean);

        if (routeParts.length !== pathParts.length) {
            continue;
        }

        const params = {};
        const isMatch = routeParts.every((part, i) => {
            if (part.startsWith(':')) {
                params[part.slice(1)] = decodeURIComponent(pathParts[i]);
                return true;
            }

            return part === pathParts[i];
        });

        if (isMatch) {
            return { view: route.view, params };
        }
    }

    return null;
}

function getCurrentPath() {
    return location.hash.slice(1) || '/';
}

function updateActiveLinks(path) {
    navLinks.forEach(link => {
        const isActive = link.getAttribute('href') === `#${path}`;
        link.classList.toggle('is-active', isActive);

        if (isActive) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

function router() {
    const path = getCurrentPath();
    const match = matchRoute(path);

    if (match === null) {
        renderNotFound();
    } else {
        match.view(match.params);
    }

    updateActiveLinks(path);
}

function navigate(path) {
    if (getCurrentPath() === path) {
        router();
        return;
    }

    location.hash = path;
}

document.addEventListener('click', event => {
    const link = event.target.closest('a[data-link]');

    if (link === null) {
        return;
    }

    event.preventDefault();
    navigate(link.getAttribute('href').slice(1));
    window.scrollTo({ top: 0 });
});

pageView.addEventListener('change', async event => {
    if (!event.target.classList.contains('exam-checkbox')) {
        return;
    }

    const id = Number(event.target.closest('.card').dataset.id);
    await notesApp.toggleExam(id);
    router();
});

window.addEventListener('hashchange', router);

initStorage().then(router);
