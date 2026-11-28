console.log('script.js підключено');

const notes = [
    { id: 1, topic: 'Основні поняття теорії ймовірностей', subject: 'Теорія ймовірностей',
        pages: 12, examSoon: true, image: 'assets/img/bodnarchuk.avif' },
    { id: 2, topic: 'Ймовірність випадкової події', subject: 'Теорія ймовірностей',
        pages: 9, examSoon: true, image: 'assets/img/dice.jpg' },
    { id: 3, topic: 'Схема Бернуллі та формула Пуассона', subject: 'Теорія ймовірностей',
        pages: 7, examSoon: true },
    { id: 4, topic: 'Моделювання та аналіз вимог до ПЗ', subject: 'Компоненти програмної інженерії',
        pages: 15, examSoon: false, image: 'assets/img/kpi1.png' },
    { id: 5, topic: 'Вступ до Бізнес Аналізу', subject: 'Компоненти програмної інженерії',
        pages: 8, examSoon: false, image: 'assets/img/kpi2.jpg' },
    { id: 6, topic: 'Організація мережі', subject: 'Програмування веб-застосувань',
        pages: 10, examSoon: false, image: 'assets/img/network.jpg' },
    { id: 7, topic: 'Формати обміну даними', subject: 'Програмування веб-застосувань',
        pages: 6, examSoon: false, image: 'assets/img/web.jpeg' },
    { id: 8, topic: 'Основи JavaScript', subject: 'Програмування веб-застосувань',
        pages: 11, examSoon: false },
    { id: 9, topic: 'ER-модель предметної області', subject: 'Бази даних',
        pages: 11, examSoon: true, image: 'assets/img/er-model.jpg' },
    { id: 10, topic: 'Реляційна модель та SQL', subject: 'Бази даних',
        pages: 14, examSoon: true, image: 'assets/img/database.png' },
    { id: 11, topic: 'Аналіз складності алгоритмів', subject: 'Проєктування алгоритмів',
        pages: 13, examSoon: true, image: 'assets/img/analysis.webp' },
    { id: 12, topic: 'Алгоритми сортування', subject: 'Проєктування алгоритмів',
        pages: 16, examSoon: true, image: 'assets/img/algorithms.png' }
];

const daysUntilExam = {
    'Теорія ймовірностей': 6,
    'Бази даних': 10,
    'Проєктування алгоритмів': 4
};

const listContainer = document.querySelector('#notes-list');
const notesCount = document.querySelector('#notes-count');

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

const staticCards = listContainer.querySelectorAll('.card');
staticCards.forEach(card => card.remove());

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

    const pages = document.createElement('p');
    pages.classList.add('card-meta');
    pages.textContent = `${note.pages} стор.`;

    card.append(title, subject, pages);

    if (note.image) {
        const img = document.createElement('img');
        img.src = note.image;
        img.setAttribute('alt', `Ілюстрація до конспекту «${note.topic}»`);
        card.append(img);
    } else {
        const cover = document.createElement('div');
        cover.classList.add('card-cover');
        cover.setAttribute('aria-hidden', 'true');
        cover.textContent = getInitials(note.subject);
        card.append(cover);
    }

    return card;
}

// рендер списку: очищує секції предметів у #notes-list і додає в кожну картки її конспектів
function renderNotes(list) {
    const sections = listContainer.querySelectorAll('.subject');

    sections.forEach(section => {
        section.querySelector('.cards').innerHTML = '';
    });

    for (const note of list) {
        const section = listContainer.querySelector(`.subject[data-subject="${note.subject}"]`);

        if (section === null) {
            continue;
        }

        section.querySelector('.cards').append(createNoteCard(note));
    }
}

function updateNotesCount(list) {
    let examCount = 0;

    for (const note of list) {
        if (note.examSoon) {
            examCount++;
        }
    }

    notesCount.textContent = `Усього конспектів: ${list.length}. Скоро іспит: ${examCount}.`;
}

renderNotes(notes);
updateNotesCount(notes);
