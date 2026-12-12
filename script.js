// Обрано Vue 3: підключається одним тегом script без збірки,
// а шаблони схожі на звичайний HTML, тому розмітку карток легко перенести в компонент.
console.log('script.js підключено');

const API_URL = 'https://jsonplaceholder.typicode.com/posts?userId=2';

const notes = [
    {
        id: 1,
        topic: 'Основні поняття теорії ймовірностей',
        subject: 'Теорія ймовірностей',
        pages: 12,
        examSoon: true,
        image: 'assets/img/bodnarchuk.avif'
    },
    {
        id: 2,
        topic: 'Ймовірність випадкової події',
        subject: 'Теорія ймовірностей',
        pages: 9,
        examSoon: true,
        image: 'assets/img/dice.jpg'
    },
    {
        id: 3,
        topic: 'Схема Бернуллі та формула Пуассона',
        subject: 'Теорія ймовірностей',
        pages: 7,
        examSoon: true
    },
    {
        id: 4,
        topic: 'Моделювання та аналіз вимог до ПЗ',
        subject: 'Компоненти програмної інженерії',
        pages: 15,
        examSoon: false,
        image: 'assets/img/kpi1.png'
    },
    {
        id: 5,
        topic: 'Вступ до Бізнес Аналізу',
        subject: 'Компоненти програмної інженерії',
        pages: 8,
        examSoon: false,
        image: 'assets/img/kpi2.jpg'
    },
    {
        id: 6,
        topic: 'Організація мережі',
        subject: 'Програмування веб-застосувань',
        pages: 10,
        examSoon: false,
        image: 'assets/img/network.jpg'
    },
    {
        id: 7,
        topic: 'Формати обміну даними',
        subject: 'Програмування веб-застосувань',
        pages: 6,
        examSoon: false,
        image: 'assets/img/web.jpeg'
    },
    {
        id: 8,
        topic: 'Основи JavaScript',
        subject: 'Програмування веб-застосувань',
        pages: 11,
        examSoon: false
    },
    {
        id: 9,
        topic: 'ER-модель предметної області',
        subject: 'Бази даних',
        pages: 11,
        examSoon: true,
        image: 'assets/img/er-model.jpg'
    },
    {
        id: 10,
        topic: 'Реляційна модель та SQL',
        subject: 'Бази даних',
        pages: 14,
        examSoon: true,
        image: 'assets/img/database.png'
    },
    {
        id: 11,
        topic: 'Аналіз складності алгоритмів',
        subject: 'Проєктування алгоритмів',
        pages: 13,
        examSoon: true,
        image: 'assets/img/analysis.webp'
    },
    {
        id: 12,
        topic: 'Алгоритми сортування',
        subject: 'Проєктування алгоритмів',
        pages: 16,
        examSoon: true,
        image: 'assets/img/algorithms.png'
    }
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
const topicError = document.querySelector('#topic-error');
const formMessage = document.querySelector('#form-message');
const libraryList = document.querySelector('#library-list');
const libraryStatus = document.querySelector('#library-status');
const libraryError = document.querySelector('#library-error');
const reloadButton = document.querySelector('#reload-btn');

const firstNote = notes[0];
console.log(
    'Типи полів конспекту: '
    + `subject — ${typeof firstNote.subject}, `
    + `pages — ${typeof firstNote.pages}, `
    + `examSoon — ${typeof firstNote.examSoon}`
);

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
        examSoon: { type: Boolean, default: false },
        learned: { type: Boolean, default: false },
        image: { type: String, default: '' }
    },
    emits: ['toggle-learned', 'toggle-exam'],
    computed: {
        initials() {
            return getInitials(this.subject);
        }
    },
    template: `
        <article
            class="card"
            :class="{ 'exam-soon': examSoon, learned: learned }"
            :data-id="id"
            :data-subject="subject"
        >
            <span v-if="examSoon" class="badge exam-badge">Скоро іспит</span>
            <h3>{{ topic }}</h3>
            <p class="card-subject">{{ subject }}</p>
            <p class="card-meta">{{ pages }} стор.</p>
            <label class="exam-toggle">
                <input type="checkbox" class="exam-checkbox" :checked="examSoon" @change="$emit('toggle-exam', id)">
                Скоро іспит
            </label>
            <button type="button" class="learned-btn" :aria-pressed="learned" @click="$emit('toggle-learned', id)">
                {{ learned ? 'Вивчено ✓' : 'Позначити вивченим' }}
            </button>
            <img v-if="image" :src="image" :alt="'Ілюстрація до конспекту «' + topic + '»'">
            <div v-else class="card-cover" aria-hidden="true">{{ initials }}</div>
        </article>
    `
};

const notesApp = Vue.createApp({
    components: { NoteSummary },
    data() {
        return {
            notes: notes.map(note => ({ ...note, learned: false })),
            subjects: subjects
        };
    },
    computed: {
        subjectGroups() {
            return this.subjects.map(subject => ({
                ...subject,
                notes: this.notes.filter(note => note.subject === subject.name)
            }));
        }
    },
    watch: {
        notes: {
            handler(list) {
                updateNotesCount(list);
            },
            deep: true,
            immediate: true
        }
    },
    methods: {
        toggleLearned(id) {
            this.notes = this.notes.map(note => note.id === id ? { ...note, learned: !note.learned } : note);
        },
        toggleExam(id) {
            this.notes = this.notes.map(note => note.id === id ? { ...note, examSoon: !note.examSoon } : note);
        },
        addNote(note) {
            this.notes = [...this.notes, note];
        }
    },
    template: `
        <section
            v-for="group in subjectGroups"
            :key="group.id"
            :id="group.id"
            class="subject"
            :class="'subject-' + group.id"
            :data-subject="group.name"
        >
            <h2>{{ group.name }}</h2>
            <div class="cards">
                <note-summary
                    v-for="note in group.notes"
                    :key="note.id"
                    :id="note.id"
                    :subject="note.subject"
                    :topic="note.topic"
                    :pages="note.pages"
                    :exam-soon="note.examSoon"
                    :learned="note.learned"
                    :image="note.image"
                    @toggle-learned="toggleLearned"
                    @toggle-exam="toggleExam"
                ></note-summary>
            </div>
            <p v-if="group.notes.length === 0" class="empty-message">Конспектів з цього предмета поки немає.</p>
        </section>
    `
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

// обробник надсилання форми: скасовує перезавантаження, додає новий конспект у масив і перемальовує список
noteForm.addEventListener('submit', event => {
    event.preventDefault();
    validateTopic();

    if (!noteForm.checkValidity()) {
        noteForm.reportValidity();
        return;
    }

    const subject = subjectSelect.value;
    const topic = topicInput.value.trim();
    const pages = Number(pagesInput.value);

    const newNote = {
        id: Date.now(),
        topic: topic,
        subject: subject,
        pages: pages,
        examSoon: false,
        learned: false
    };

    notesApp.addNote(newNote);

    noteForm.reset();
    topicError.textContent = '';
    formMessage.textContent = `Конспект «${topic}» додано до предмета «${subject}».`;
});

function renderList(container, list) {
    container.innerHTML = '';

    for (const note of list) {
        container.append(createNoteCard(note));
    }
}

const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);

// завантажує конспекти з JSONPlaceholder API: https://jsonplaceholder.typicode.com/posts?userId=2
async function loadData() {
    libraryStatus.hidden = false;
    libraryError.hidden = true;
    reloadButton.disabled = true;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`Сервер повернув статус ${response.status}`);
        }

        const data = await response.json();
        console.log('Відповідь API:', data);

        const libraryNotes = data.map(post => ({
            id: `api-${post.id}`,
            topic: capitalize(post.title),
            subject: 'Бібліотека конспектів',
            text: post.body
        }));

        renderList(libraryList, libraryNotes);
    } catch (error) {
        libraryList.innerHTML = '';
        libraryError.textContent = 'Конспекти тимчасово недоступні. Перевірте з’єднання та натисніть «Оновити».';
        libraryError.hidden = false;
        console.error('Помилка завантаження конспектів з API:', error);
    } finally {
        libraryStatus.hidden = true;
        reloadButton.disabled = false;
    }
}

reloadButton.addEventListener('click', loadData);

loadData();
