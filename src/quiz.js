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
export { types, question, initial, sections };
