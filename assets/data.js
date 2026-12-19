// BAC Recall — content data
// Contract: window.BAC_DATA = { italian: [...], vocabulary: [...] }
// Each card: { id, prompt, answer, note, group }
//   id     — unique kebab-case identifier (never reuse an id for a different card;
//            misses are stored against it in localStorage)
//   prompt — produce-it cue (Italian deck) or definition/situation cue (vocabulary deck)
//   answer — the exact form to produce
//   note   — plain rule (Italian) or example sentence (vocabulary)
//   group  — rule / set the card belongs to
//
// Study content only. Spaced-repetition scheduling stays in Wondering;
// this file is the produce-it deck the website drills from.

window.BAC_DATA = {
  italian: [
    // ---- Possessivi + article ----
    {
      id: "it-poss-i-miei-libri",
      prompt: "Say it in Italian: my books",
      answer: "i miei libri",
      note: "Possessive + article: with a plural noun the article stays — i miei libri (not just miei libri).",
      group: "Possessivi + article"
    },
    {
      id: "it-poss-la-sua-casa",
      prompt: "Say it in Italian: his/her house",
      answer: "la sua casa",
      note: "Possessive + article: la sua casa. The possessive agrees with the thing owned (casa, feminine), not with the owner.",
      group: "Possessivi + article"
    },
    {
      id: "it-poss-mia-madre",
      prompt: "Say it in Italian: my mother",
      answer: "mia madre",
      note: "Close family in the singular drops the article: mia madre, tuo padre, sua sorella.",
      group: "Possessivi + article"
    },
    {
      id: "it-poss-le-mie-sorelle",
      prompt: "Say it in Italian: my sisters",
      answer: "le mie sorelle",
      note: "Family in the plural takes the article back: le mie sorelle (but mia madre in the singular).",
      group: "Possessivi + article"
    },

    // ---- Indefiniti ----
    {
      id: "it-indef-qualche-libro",
      prompt: "Say it in Italian: some books / a few books (with qualche)",
      answer: "qualche libro",
      note: "Qualche is invariable and always followed by a singular noun: qualche libro, even though the meaning is plural.",
      group: "Indefiniti"
    },
    {
      id: "it-indef-non-ce-nessuno",
      prompt: "Say it in Italian: There is nobody. / Nobody is there.",
      answer: "Non c'è nessuno",
      note: "Double negative is correct in Italian: non + nessuno. Nobody = nessuno after the verb, with non before it.",
      group: "Indefiniti"
    },
    {
      id: "it-indef-nessun-libro",
      prompt: "Say it in Italian: no book / not a single book (with nessuno)",
      answer: "nessun libro",
      note: "Before a masculine singular noun, nessuno shortens to nessun: nessun libro (like un/uno).",
      group: "Indefiniti"
    },

    // ---- Passato prossimo with essere ----
    {
      id: "it-pp-siamo-partiti",
      prompt: "Say it in Italian: We left / We have left. (partire, passato prossimo)",
      answer: "siamo partiti",
      note: "Partire takes essere, and the participle agrees with the subject: siamo partiti (masculine/mixed plural).",
      group: "Passato prossimo (essere)"
    },
    {
      id: "it-pp-io-sono-andato",
      prompt: "Say it in Italian: I went / I have gone. (andare, passato prossimo, masculine speaker)",
      answer: "io sono andato",
      note: "Andare takes essere: sono andato. With essere the participle agrees — a female speaker says sono andata.",
      group: "Passato prossimo (essere)"
    },
    {
      id: "it-pp-lei-e-partita",
      prompt: "Say it in Italian: She left / She has left. (partire, passato prossimo)",
      answer: "lei è partita",
      note: "Essere + agreement: lei è partita — feminine singular ending -a on the participle.",
      group: "Passato prossimo (essere)"
    },
    {
      id: "it-pp-sono-arrivate",
      prompt: "Say it in Italian: They (feminine) arrived / have arrived. (arrivare, passato prossimo)",
      answer: "sono arrivate",
      note: "Essere + agreement: sono arrivate — feminine plural ending -e on the participle.",
      group: "Passato prossimo (essere)"
    },

    // ---- Imperativo ----
    {
      id: "it-imp-non-parlare",
      prompt: "Say it in Italian, telling one person (tu): Don't speak!",
      answer: "Non parlare!",
      note: "Negative tu imperative = non + infinitive: Non parlare! (not 'non parla').",
      group: "Imperativo"
    },
    {
      id: "it-imp-non-dimenticate",
      prompt: "Say it in Italian, telling a group (voi): Don't forget!",
      answer: "Non dimenticate!",
      note: "Negative voi imperative keeps the normal voi form: Non dimenticate! Only the tu form switches to the infinitive.",
      group: "Imperativo"
    },
    {
      id: "it-imp-ascoltate",
      prompt: "Say it in Italian, telling a group (voi): Listen!",
      answer: "Ascoltate!",
      note: "Voi imperative of -are verbs ends in -ate: Ascoltate!",
      group: "Imperativo"
    },

    // ---- Avverbi in -mente ----
    {
      id: "it-adv-lentamente",
      prompt: "Say it in Italian: slowly (adverb from lento)",
      answer: "lentamente",
      note: "Adverb = feminine adjective + -mente: lenta + -mente = lentamente.",
      group: "Avverbi in -mente"
    },
    {
      id: "it-adv-facilmente",
      prompt: "Say it in Italian: easily (adverb from facile)",
      answer: "facilmente",
      note: "Adjectives ending in -e just add -mente: facile + -mente = facilmente.",
      group: "Avverbi in -mente"
    },
    {
      id: "it-adv-velocemente",
      prompt: "Say it in Italian: quickly / fast (adverb from veloce)",
      answer: "velocemente",
      note: "Adjectives ending in -e just add -mente: veloce + -mente = velocemente.",
      group: "Avverbi in -mente"
    },
    {
      id: "it-adv-regolarmente",
      prompt: "Say it in Italian: regularly (adverb from regolare)",
      answer: "regolarmente",
      note: "Adjectives ending in -e just add -mente: regolare + -mente = regolarmente.",
      group: "Avverbi in -mente"
    }
  ],

  vocabulary: [
    // ---- Recycle first: known misses, drilled before anything new ----
    {
      id: "voc-recycle-reluctant",
      prompt: "Unwilling and hesitant to do something; you do it, but you really don't want to.",
      answer: "reluctant",
      note: "He was reluctant to speak in front of the class, but he did it anyway.",
      group: "Recycle first"
    },
    {
      id: "voc-recycle-barely",
      prompt: "Only just; almost not at all. You passed the exam by one mark — you ___ passed.",
      answer: "barely",
      note: "I barely slept last night, so I could hardly keep my eyes open in class.",
      group: "Recycle first"
    },

    // ---- Ethics in Business: core ----
    {
      id: "voc-ethics-integrity",
      prompt: "The quality of being honest and having strong moral principles, even when nobody is watching.",
      answer: "integrity",
      note: "A leader with integrity admits a mistake instead of hiding it.",
      group: "Ethics core"
    },
    {
      id: "voc-ethics-transparency",
      prompt: "Openness: a company shows its decisions, prices and results clearly instead of hiding them.",
      answer: "transparency",
      note: "Transparency means the company publishes how it spends its money.",
      group: "Ethics core"
    },
    {
      id: "voc-ethics-accountability",
      prompt: "Being responsible for your actions and having to explain them and accept the consequences.",
      answer: "accountability",
      note: "Accountability means managers must answer for the decisions they make.",
      group: "Ethics core"
    },
    {
      id: "voc-ethics-fairness",
      prompt: "Treating people equally and justly, without favouring one side over another.",
      answer: "fairness",
      note: "Fairness in hiring means every candidate is judged by the same rules.",
      group: "Ethics core"
    },
    {
      id: "voc-ethics-reputation",
      prompt: "The opinion people generally have about a person or a company, built over time.",
      answer: "reputation",
      note: "One scandal can destroy a company's reputation in a week.",
      group: "Ethics core"
    },
    {
      id: "voc-ethics-stakeholders",
      prompt: "All the people affected by a company: owners, workers, customers, suppliers and the community.",
      answer: "stakeholders",
      note: "A responsible company listens to all its stakeholders, not only its shareholders.",
      group: "Ethics core"
    },
    {
      id: "voc-ethics-whistleblowing",
      prompt: "Reporting illegal or unethical activity inside your own company to the authorities or the press.",
      answer: "whistleblowing",
      note: "Whistleblowing exposed the fraud, but the employee lost his job.",
      group: "Ethics core"
    },
    {
      id: "voc-ethics-corporate-governance",
      prompt: "The system of rules and controls by which a company is directed and managed.",
      answer: "corporate governance",
      note: "Good corporate governance separates the people who decide from the people who check.",
      group: "Ethics core"
    },

    // ---- Corruption ----
    {
      id: "voc-corruption-bribery",
      prompt: "Giving money or gifts to an official so they do something illegal or unfair for you.",
      answer: "bribery",
      note: "The company was fined for bribery after paying an official to win the contract.",
      group: "Corruption"
    },
    {
      id: "voc-corruption-fraud",
      prompt: "Cheating people out of money by lying, for example with false documents or fake promises.",
      answer: "fraud",
      note: "He was sent to prison for fraud after selling shares in a company that did not exist.",
      group: "Corruption"
    },
    {
      id: "voc-corruption-embezzlement",
      prompt: "Stealing money that you are trusted to manage, for example from your own company.",
      answer: "embezzlement",
      note: "The accountant was caught after years of embezzlement from the firm's accounts.",
      group: "Corruption"
    },
    {
      id: "voc-corruption-smuggling",
      prompt: "Moving goods into or out of a country illegally, without paying tax or breaking a ban.",
      answer: "smuggling",
      note: "Customs officers stopped the smuggling of cigarettes across the border.",
      group: "Corruption"
    },
    {
      id: "voc-corruption-tax-evasion",
      prompt: "Illegally avoiding paying the taxes you owe, for example by hiding income.",
      answer: "tax evasion",
      note: "Tax evasion is a crime; using legal deductions is not.",
      group: "Corruption"
    },
    {
      id: "voc-corruption-piracy",
      prompt: "Copying and selling films, music or software illegally without the owner's permission.",
      answer: "piracy",
      note: "Piracy costs the film industry millions every year.",
      group: "Corruption"
    },
    {
      id: "voc-corruption-nepotism",
      prompt: "Giving jobs or advantages to your relatives or friends instead of choosing the best person.",
      answer: "nepotism",
      note: "Nepotism meant the director's son got the job over better candidates.",
      group: "Corruption"
    },
    {
      id: "voc-corruption-deception",
      prompt: "The act of making someone believe something that is not true.",
      answer: "deception",
      note: "The advertisement used deception: the product looked twice its real size.",
      group: "Corruption"
    },

    // ---- Ethical practices / money ----
    {
      id: "voc-practices-sustainability",
      prompt: "Using resources in a way that does not destroy them for future generations.",
      answer: "sustainability",
      note: "Sustainability means meeting today's needs without stealing from tomorrow.",
      group: "Ethical practices / money"
    },
    {
      id: "voc-practices-corporate-social-responsibility",
      prompt: "A company's duty to act ethically and contribute to society and the environment, not only to profit.",
      answer: "corporate social responsibility",
      note: "Through corporate social responsibility, the factory funds schools in the town where it operates.",
      group: "Ethical practices / money"
    },
    {
      id: "voc-practices-conflict-of-interest",
      prompt: "A situation where your private interests could influence your professional decisions unfairly.",
      answer: "conflict of interest",
      note: "Judging your own brother's company bid is a conflict of interest.",
      group: "Ethical practices / money"
    },
    {
      id: "voc-practices-fair-wages",
      prompt: "Pay that is reasonable and enough for workers to live with dignity.",
      answer: "fair wages",
      note: "Ethical brands pay fair wages instead of the lowest possible salary.",
      group: "Ethical practices / money"
    },
    {
      id: "voc-practices-child-labour",
      prompt: "Making children work, especially in dangerous jobs or instead of going to school.",
      answer: "child labour",
      note: "The company promised to end child labour in all its factories.",
      group: "Ethical practices / money"
    },
    {
      id: "voc-practices-false-advertising",
      prompt: "Promoting a product with claims that are untrue or misleading.",
      answer: "false advertising",
      note: "The drink was banned for false advertising: it contained no real fruit at all.",
      group: "Ethical practices / money"
    },
    {
      id: "voc-practices-ill-gotten",
      prompt: "Obtained dishonestly or illegally — used about money or gains.",
      answer: "ill-gotten",
      note: "He spent his ill-gotten money quickly and ended up with nothing.",
      group: "Ethical practices / money"
    },
    {
      id: "voc-practices-prosper",
      prompt: "To grow, succeed and do well, especially financially; a business or a country flourishes.",
      answer: "prosper",
      note: "Honest businesses prosper in the long run because customers trust them.",
      group: "Ethical practices / money"
    },

    // ---- Everyday / phrasal ----
    {
      id: "voc-everyday-run-out-of",
      prompt: "To use all of something so that none is left. We have no milk — we have ___ milk.",
      answer: "run out of",
      note: "We ran out of time before I could finish the last question.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-tidy-up",
      prompt: "To put things back in their place so a room looks neat again.",
      answer: "tidy up",
      note: "Tidy up your desk before you start revising; a clear desk helps you focus.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-queue",
      prompt: "A line of people waiting for something; also the verb for standing in that line.",
      answer: "queue",
      note: "We queued for an hour to buy tickets for the match.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-receipt",
      prompt: "The piece of paper (or email) that proves you paid for something.",
      answer: "receipt",
      note: "Keep the receipt; without it, the shop will not take the shoes back.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-borrow",
      prompt: "To take something from someone for a short time, with permission, and give it back later.",
      answer: "borrow",
      note: "Can I borrow your pen? I left mine at home.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-laundry",
      prompt: "Clothes that need washing, or the job of washing them.",
      answer: "laundry",
      note: "I do the laundry on Friday morning before school.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-spill",
      prompt: "To accidentally let liquid fall out of its container.",
      answer: "spill",
      note: "Careful — don't spill tea on your copybook.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-turn-up",
      prompt: "To arrive or appear, especially when you were not sure the person would come.",
      answer: "turn up",
      note: "Half the class turned up late because the bus broke down.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-make-do-with",
      prompt: "To manage with what you have, even though it is not ideal or not enough.",
      answer: "make do with",
      note: "The library was closed, so we made do with the notes we already had.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-put-up-with",
      prompt: "To tolerate something annoying without complaining or stopping it.",
      answer: "put up with",
      note: "I can't put up with this noise while I'm trying to study.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-take-for-granted",
      prompt: "To assume something will always be there, so you stop appreciating it.",
      answer: "take for granted",
      note: "Don't take your health for granted; protect your sleep and your eyes.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-fall-behind",
      prompt: "To progress more slowly than others or than planned, so a gap opens up.",
      answer: "fall behind",
      note: "If you skip a week of Italian, you fall behind and the next lesson feels twice as hard.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-keep-an-eye-on",
      prompt: "To watch something carefully so you notice changes or problems.",
      answer: "keep an eye on",
      note: "Keep an eye on the time during the exam; don't spend forty minutes on one question.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-get-by",
      prompt: "To manage to live or cope with very little money or just enough of something.",
      answer: "get by",
      note: "With a small salary, the family just gets by each month.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-run-into",
      prompt: "To meet someone unexpectedly, by chance.",
      answer: "run into",
      note: "I ran into my old teacher at the market yesterday.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-come-up-with",
      prompt: "To think of an idea, a plan or a solution.",
      answer: "come up with",
      note: "She came up with a simple plan that saved the whole project.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-make-up-for",
      prompt: "To compensate for something bad or missing by doing something good.",
      answer: "make up for",
      note: "He studied all weekend to make up for the days he had missed.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-give-in",
      prompt: "To finally stop resisting and accept what someone wants or what is happening.",
      answer: "give in",
      note: "After an hour of asking, his parents gave in and let him go.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-shrug-off",
      prompt: "To treat criticism or a problem as unimportant and not let it affect you.",
      answer: "shrug off",
      note: "He shrugged off the mocking comments and kept working.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-set-aside",
      prompt: "To keep money or time for a particular purpose; to reserve it.",
      answer: "set aside",
      note: "Set aside twenty-five minutes every evening for one subject only.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-bring-up",
      prompt: "To mention a topic and start talking about it; also, to raise a child.",
      answer: "bring up",
      note: "Don't bring up the exam results at dinner; let him rest first.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-look-down-on",
      prompt: "To think you are better than someone and treat them as inferior.",
      answer: "look down on",
      note: "Never look down on people who work with their hands.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-cut-corners",
      prompt: "To do something the cheap or fast way, sacrificing quality or safety.",
      answer: "cut corners",
      note: "The builder cut corners, and the wall cracked within a year.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-backfire",
      prompt: "When a plan produces the opposite result from the one you wanted.",
      answer: "backfire",
      note: "His lie backfired: instead of protecting him, it made everyone distrust him.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-overlook",
      prompt: "To fail to notice something; also, to deliberately forgive or ignore a fault.",
      answer: "overlook",
      note: "Check your answers slowly — it is easy to overlook a small mistake.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-hold-off",
      prompt: "To delay doing something until later.",
      answer: "hold off",
      note: "Hold off buying a new phone until after the BAC.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-catch-up-with",
      prompt: "To reach the same level as others after being behind; also, to talk with someone after time apart.",
      answer: "catch up with",
      note: "Two focused weeks helped him catch up with the rest of the class in Italian.",
      group: "Everyday / phrasal"
    },
    {
      id: "voc-everyday-setback",
      prompt: "A problem that delays progress or makes a situation worse for a while.",
      answer: "setback",
      note: "A bad mark is a setback, not a verdict — the month is what counts.",
      group: "Everyday / phrasal"
    },

    // ---- History ----
    {
      id: "voc-history-empire",
      prompt: "A large group of countries or territories ruled by one person or one state.",
      answer: "empire",
      note: "The Roman Empire controlled lands around the whole Mediterranean Sea.",
      group: "History"
    },
    {
      id: "voc-history-sovereignty",
      prompt: "A country's complete right and power to govern itself without outside control.",
      answer: "sovereignty",
      note: "After independence, Algeria defended its sovereignty over its own land and resources.",
      group: "History"
    },
    {
      id: "voc-history-legacy",
      prompt: "What a person, period or civilisation leaves behind for those who come after.",
      answer: "legacy",
      note: "The legacy of the revolution still shapes the country today.",
      group: "History"
    },
    {
      id: "voc-history-uprising",
      prompt: "A revolt: people rise together against the authority ruling them.",
      answer: "uprising",
      note: "The uprising began in the capital and spread to the countryside.",
      group: "History"
    },
    {
      id: "voc-history-exile",
      prompt: "Being forced to live away from your own country, usually for political reasons.",
      answer: "exile",
      note: "The writer spent twenty years in exile before he could return home.",
      group: "History"
    }
  ]
};
