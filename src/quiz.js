import jollyPhoto from "./assets/jolly-1a.jpeg?inline";
import {
  flashJollyPrompt,
  kelloggPrompt,
  lastChristmasPrompt,
  lastChristmasScoring,
  pastaPrompt,
  pastaScoring,
  pubQuizQuestions,
  pubQuizRoundSeconds,
  pupoAnswer,
  roundFiveAdditions,
} from "./pub-quiz.js";

const types = [
  "Scelta multipla",
  "Vero o falso",
  "Risposta aperta",
  "Indovina l’immagine",
];
function question(s = "", t = "", a = "", o = []) {
  return {
    s,
    t,
    a,
    o,
    type: o.length ? 0 : ["Vero", "Falso"].includes(a) ? 1 : 2,
    points: 100,
  };
}
const pubQuizId = "pub-quiz-docx";

export const roundQuestionLimit = 10;
const pubQuizRounds = 5;

function pubQuestion([category, prompt, answer, options, extra]) {
  return { ...question(category, prompt, answer, options), points: 1, ...extra };
}

function applyRoundDefaults(project) {
  const qs = [...project.qs];
  for (const q of roundFiveAdditions.map(pubQuestion)) {
    if (qs.some((existing) => existing.t === q.t)) continue;
    const jolly = q.s === "Jolly";
    const occupied = qs.filter((existing) =>
      existing.round === pubQuizRounds && existing.jolly === jolly && !existing.draft,
    ).length;
    qs.push({
      ...q,
      round: pubQuizRounds,
      jolly,
      draft: occupied >= (jolly ? 1 : roundQuestionLimit),
    });
  }

  pubQuizRoundSeconds.forEach((timings, roundIndex) => {
    questionsInRound({ qs }, roundIndex + 1)
      .filter(({ question }) => !question.draft)
      .forEach(({ question, index }, position) => {
        const seconds = timings[question.jolly ? roundQuestionLimit : position];
        if (seconds !== undefined) qs[index] = { ...question, seconds };
      });
  });
  return { ...project, qs, hasRoundDefaults: true };
}

function preparePubQuiz(project) {
  let numbered = 0;
  const qs = project.qs.map((original) => {
    let q = original;
    if (q.t === lastChristmasPrompt + " " + lastChristmasScoring)
      q = { ...q, t: lastChristmasPrompt, scoreNote: lastChristmasScoring };
    if (q.t === pastaPrompt + " (1 punto per ogni esatta)")
      q = { ...q, t: pastaPrompt, scoreNote: pastaScoring };
    if (!project.hasCorrectJollyOrder) {
      if (q.s === "Jolly · Flash" && q.t === flashJollyPrompt)
        return { ...q, round: 3, jolly: true, draft: false };
      if (q.s === "Jolly" && q.a === pupoAnswer)
        return { ...q, round: 4, jolly: true, draft: false };
    }
    if (!project.hasJollyPhoto && q.t === "Indovina chi" && q.a === "Uomo Gatto - Sarabanda") {
      q = { ...q, jollyLabel: "Jolly 1A" };
      if (!q.img) {
        delete q.media;
        q.type = 3;
        q.img = jollyPhoto;
      }
    }
    const category = q.t === kelloggPrompt && q.s === "Cucina" ? "Curiosità" : q.s;
    if (project.roundCount) return category === q.s ? q : { ...q, s: category };

    const jolly = /^Jolly(?:$|\s)/i.test(category);
    if (!jolly) numbered++;
    const round = Math.min(pubQuizRounds, Math.max(1, Math.ceil(numbered / roundQuestionLimit)));
    const draft = !jolly && numbered > pubQuizRounds * roundQuestionLimit;
    return { ...q, s: category, round, jolly, ...(draft ? { draft } : {}) };
  });
  const prepared = {
    ...project,
    roundCount: pubQuizRounds,
    hasJollyPhoto: true,
    hasCorrectJollyOrder: true,
    qs,
  };
  return project.hasRoundDefaults ? prepared : applyRoundDefaults(prepared);
}

function withPubQuiz(data) {
  const projects = data.projects.map((project) =>
    project.id === pubQuizId ? preparePubQuiz(project) : project,
  );
  if (!data.pubQuizImported && !projects.some((project) => project.id === pubQuizId)) {
    projects.unshift(preparePubQuiz({
      id: pubQuizId,
      title: "Pub Quiz",
      cover: 1,
      ordered: true,
      qs: pubQuizQuestions.map(pubQuestion),
    }));
  }
  return { ...data, pubQuizImported: true, projects };
}

export function questionsInRound(quiz, round) {
  const entries = quiz.qs.flatMap((question, index) =>
    question.round === round ? [{ question, index }] : [],
  );
  const ordered = [
    ...entries.filter(({ question }) => !question.jolly),
    ...entries.filter(({ question }) => question.jolly),
  ];
  let number = 0;
  return ordered.map((entry) => ({
    ...entry,
    label: entry.question.jolly ? (entry.question.jollyLabel ?? "Jolly")
      : entry.question.draft ? "Bozza"
        : "Domanda " + ++number,
  }));
}

export function playableRoundQuestions(quiz) {
  return Array.from({ length: quiz.roundCount }, (_, index) =>
    questionsInRound(quiz, index + 1).filter(({ question }) => !question.draft),
  ).flat();
}

function initial() {
  return {
    mode: 0,
    count: 2,
    history: [],
    projects: [
      [
        "Cinema e serie TV",
        "Cinema",
        "Chi ha diretto Titanic?",
        "James Cameron",
        ["Steven Spielberg", "James Cameron", "Ridley Scott", "Tim Burton"],
        "Il film Toy Story è uscito prima di Shrek.",
        "Vero",
        "Serie TV",
        "Come si chiama il bar di Friends?",
        "Central Perk",
      ],
      [
        "Giro del mondo",
        "Capitali",
        "Qual è la capitale del Canada?",
        "Ottawa",
        ["Toronto", "Québec", "Ottawa", "Montréal"],
        "Sydney è la capitale australiana.",
        "Falso",
        "Natura",
        "Qual è il più grande oceano della Terra?",
        "Pacifico",
      ],
      [
        "Hit degli anni ’90",
        "Pop",
        "Chi cantava Wannabe?",
        "Spice Girls",
        ["TLC", "Spice Girls", "All Saints", "Destiny’s Child"],
        "Barbie Girl è un brano degli Aqua.",
        "Vero",
        "Rock",
        "Quale band ha pubblicato Nevermind?",
        "Nirvana",
      ],
    ].map(([title, s, t, a, o, u, b, z, v, c], cover) => ({
      title,
      cover,
      qs: [question(s, t, a, o), question(s, u, b), question(z, v, c)],
    })),
  };
}
const sections = (q) => [...new Set(q.qs.map((x) => x.s))];
export { types, question, initial, sections, withPubQuiz };
