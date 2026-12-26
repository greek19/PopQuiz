import { kelloggPrompt, pubQuizQuestions } from "./pub-quiz.js";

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

function withPubQuiz(data) {
  if (data.pubQuizImported) {
    return {
      ...data,
      projects: data.projects.map((project) => {
        if (project.id !== pubQuizId) return project;
        const qs = project.qs.map((q) =>
          q.t === kelloggPrompt && q.s === "Cucina" ? { ...q, s: "Curiosità" } : q,
        );
        return { ...project, qs };
      }),
    };
  }

  const projects = data.projects.some((project) => project.id === pubQuizId)
    ? data.projects
    : [{
        id: pubQuizId,
        title: "Pub Quiz",
        cover: 1,
        ordered: true,
        qs: pubQuizQuestions.map(([category, prompt, answer, options, extra]) => ({
          ...question(category, prompt, answer, options),
          points: 1,
          ...extra,
        })),
      }, ...data.projects];

  return { ...data, pubQuizImported: true, projects };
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
