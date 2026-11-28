console.log('script.js підключено');

const notes = [
    { title: 'Основні поняття теорії ймовірностей', subject: 'Теорія ймовірностей', pages: 12, examSoon: true },
    { title: 'Ймовірність випадкової події', subject: 'Теорія ймовірностей', pages: 9, examSoon: true },
    { title: 'Схема Бернуллі та формула Пуассона', subject: 'Теорія ймовірностей', pages: 7, examSoon: true },
    { title: 'Моделювання та аналіз вимог до ПЗ', subject: 'Компоненти програмної інженерії', pages: 15, examSoon: false },
    { title: 'Вступ до Бізнес Аналізу', subject: 'Компоненти програмної інженерії', pages: 8, examSoon: false },
    { title: 'Організація мережі', subject: 'Програмування веб-застосувань', pages: 10, examSoon: false },
    { title: 'Формати обміну даними', subject: 'Програмування веб-застосувань', pages: 6, examSoon: false },
    { title: 'Основи JavaScript', subject: 'Програмування веб-застосувань', pages: 11, examSoon: false },
    { title: 'ER-модель предметної області', subject: 'Бази даних', pages: 11, examSoon: true },
    { title: 'Реляційна модель та SQL', subject: 'Бази даних', pages: 14, examSoon: true },
    { title: 'Аналіз складності алгоритмів', subject: 'Проєктування алгоритмів', pages: 13, examSoon: true },
    { title: 'Алгоритми сортування', subject: 'Проєктування алгоритмів', pages: 16, examSoon: true }
];

const daysUntilExam = {
    'Теорія ймовірностей': 6,
    'Бази даних': 10,
    'Проєктування алгоритмів': 4
};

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
