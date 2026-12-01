const MESSAGES = [
  "Oggi non c'è una parola scritta, ma c'è un pensiero che ti somiglia: sei il mio posto preferito.",
  "Questa finestrella è vuota di cose e piena di sentimento. Sorridi, è anche per te.",
  "Non c'è niente qui dentro, a parte la voglia di starti vicino. Anche oggi.",
  "Un piccolo vuoto, solo per ricordarti che il meglio di questo Avvento sei tu.",
  "Nessun messaggio oggi… ma se hai aperto questa porta, hai già trovato il mio pensiero.",
];

export function affectionateMessage(day: number, recipient?: string): string {
  const base = MESSAGES[day % MESSAGES.length];
  return recipient ? `${recipient}, ${base.charAt(0).toLowerCase()}${base.slice(1)}` : base;
}
