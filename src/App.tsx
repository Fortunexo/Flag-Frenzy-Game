import { useEffect, useMemo, useState } from "react";

type Difficulty = "easy" | "medium" | "hard";
type Screen = "start" | "playing" | "results" | "review";

type Country = {
  name: string;
  code: string;
  tier: 1 | 2 | 3 | 4;
  distractors: string[];
};

type Question = Country & { options: string[] };
type ReviewItem = { question: Question; selected: string };

const COUNTRIES: Country[] = [
  { name: "Japan", code: "jp", tier: 1, distractors: ["Bangladesh", "South Korea", "Palau"] },
  { name: "Canada", code: "ca", tier: 1, distractors: ["Peru", "Austria", "Denmark"] },
  { name: "Brazil", code: "br", tier: 1, distractors: ["Bolivia", "Jamaica", "Argentina"] },
  { name: "France", code: "fr", tier: 1, distractors: ["Netherlands", "Italy", "Belgium"] },
  { name: "United Kingdom", code: "gb", tier: 1, distractors: ["Australia", "New Zealand", "Iceland"] },
  { name: "Germany", code: "de", tier: 1, distractors: ["Belgium", "Romania", "Lithuania"] },
  { name: "United States", code: "us", tier: 1, distractors: ["Malaysia", "Liberia", "Puerto Rico"] },
  { name: "Italy", code: "it", tier: 1, distractors: ["Mexico", "Ireland", "France"] },
  { name: "Sweden", code: "se", tier: 2, distractors: ["Norway", "Finland", "Iceland"] },
  { name: "South Africa", code: "za", tier: 2, distractors: ["Namibia", "Kenya", "Zimbabwe"] },
  { name: "India", code: "in", tier: 2, distractors: ["Niger", "Ireland", "Ivory Coast"] },
  { name: "Greece", code: "gr", tier: 2, distractors: ["Uruguay", "Finland", "Israel"] },
  { name: "Turkey", code: "tr", tier: 2, distractors: ["Tunisia", "Morocco", "Singapore"] },
  { name: "Argentina", code: "ar", tier: 2, distractors: ["Uruguay", "El Salvador", "Honduras"] },
  { name: "Portugal", code: "pt", tier: 2, distractors: ["Spain", "Mexico", "Bolivia"] },
  { name: "South Korea", code: "kr", tier: 2, distractors: ["Japan", "Mongolia", "Taiwan"] },
  { name: "Kenya", code: "ke", tier: 3, distractors: ["Malawi", "South Sudan", "Zimbabwe"] },
  { name: "Bhutan", code: "bt", tier: 3, distractors: ["Sri Lanka", "Nepal", "Mongolia"] },
  { name: "Kazakhstan", code: "kz", tier: 3, distractors: ["Palau", "Ukraine", "Rwanda"] },
  { name: "Barbados", code: "bb", tier: 3, distractors: ["Romania", "Chad", "Bahamas"] },
  { name: "Seychelles", code: "sc", tier: 3, distractors: ["Mauritius", "Comoros", "Namibia"] },
  { name: "North Macedonia", code: "mk", tier: 3, distractors: ["Kyrgyzstan", "Montenegro", "Albania"] },
  { name: "Papua New Guinea", code: "pg", tier: 3, distractors: ["Vanuatu", "Timor-Leste", "Solomon Islands"] },
  { name: "Botswana", code: "bw", tier: 3, distractors: ["Estonia", "Lesotho", "Eswatini"] },
  { name: "Chad", code: "td", tier: 4, distractors: ["Romania", "Andorra", "Moldova"] },
  { name: "Luxembourg", code: "lu", tier: 4, distractors: ["Netherlands", "Paraguay", "Croatia"] },
  { name: "Monaco", code: "mc", tier: 4, distractors: ["Indonesia", "Poland", "Singapore"] },
  { name: "Slovenia", code: "si", tier: 4, distractors: ["Slovakia", "Russia", "Croatia"] },
  { name: "Mali", code: "ml", tier: 4, distractors: ["Guinea", "Senegal", "Cameroon"] },
  { name: "Ireland", code: "ie", tier: 4, distractors: ["Ivory Coast", "Italy", "Mexico"] },
  { name: "New Zealand", code: "nz", tier: 4, distractors: ["Australia", "Fiji", "Tuvalu"] },
  { name: "Norway", code: "no", tier: 4, distractors: ["Iceland", "Denmark", "Faroe Islands"] },
];

const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5);

function createGame(difficulty: Difficulty): Question[] {
  const pools: Record<Difficulty, number[]> = {
    easy: [1, 1, 1, 1, 1, 2, 2, 2, 3, 3],
    medium: [1, 1, 1, 2, 2, 2, 3, 3, 4, 4],
    hard: [1, 1, 2, 2, 2, 3, 3, 4, 4, 4],
  };
  const used = new Set<string>();
  return pools[difficulty].map((tier) => {
    const available = COUNTRIES.filter((c) => c.tier === tier && !used.has(c.name));
    const country = shuffle(available)[0];
    used.add(country.name);
    return { ...country, options: shuffle([country.name, ...country.distractors]) };
  });
}

function Icon({ name }: { name: "sound" | "mute" | "settings" | "close" }) {
  const paths = {
    sound: <><path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18 6a8.5 8.5 0 0 1 0 12" /></>,
    mute: <><path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="m16 10 5 5m0-5-5 5" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.08A1.7 1.7 0 0 0 9 19.37a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.63 15a1.7 1.7 0 0 0-1.55-1H3v-4h.08A1.7 1.7 0 0 0 4.63 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.63h.02A1.7 1.7 0 0 0 10 3.08V3h4v.08A1.7 1.7 0 0 0 15 4.63a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.37 9v.02A1.7 1.7 0 0 0 20.92 10H21v4h-.08A1.7 1.7 0 0 0 19.4 15Z" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

function Globe() {
  return (
    <div className="globe" aria-hidden="true">
      <div className="globe-land land-one" />
      <div className="globe-land land-two" />
      <span className="globe-shine" />
    </div>
  );
}

function GameHeader({ sound, setSound, openSettings }: { sound: boolean; setSound: (v: boolean) => void; openSettings: () => void }) {
  return (
    <header className="game-header">
      <div className="mini-brand"><span className="mini-flag">F</span><span>FLAG<br />FRENZY</span></div>
      <div className="header-actions">
        <button className="icon-button" aria-label={sound ? "Mute sound" : "Enable sound"} onClick={() => setSound(!sound)}><Icon name={sound ? "sound" : "mute"} /></button>
        <button className="icon-button" aria-label="Open settings" onClick={openSettings}><Icon name="settings" /></button>
      </div>
    </header>
  );
}

function SettingsPanel({ open, onClose, difficulty, setDifficulty, sound, setSound }: {
  open: boolean; onClose: () => void; difficulty: Difficulty; setDifficulty: (d: Difficulty) => void; sound: boolean; setSound: (v: boolean) => void;
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settings-title" onMouseDown={(e) => e.stopPropagation()}>
        <button className="close-button" onClick={onClose} aria-label="Close settings"><Icon name="close" /></button>
        <span className="eyebrow">GAME OPTIONS</span>
        <h2 id="settings-title">SETTINGS</h2>
        <label>Difficulty</label>
        <div className="segmented">
          {(["easy", "medium", "hard"] as Difficulty[]).map((d) => <button key={d} className={difficulty === d ? "active" : ""} onClick={() => setDifficulty(d)}>{d}</button>)}
        </div>
        <div className="setting-row"><span>Arcade sounds</span><button className={`toggle ${sound ? "on" : ""}`} aria-pressed={sound} onClick={() => setSound(!sound)}><span /></button></div>
        <p>Difficulty applies to your next game.</p>
      </section>
    </div>
  );
}

function ScoreBoard({ round, score, streak }: { round: number; score: number; streak: number }) {
  return (
    <div className="scoreboard">
      <div><span>ROUND</span><strong>{String(round + 1).padStart(2, "0")}<small>/10</small></strong></div>
      <div className="score-center"><span>SCORE</span><strong>{String(score).padStart(3, "0")}</strong></div>
      <div className="streak"><span>STREAK</span><strong>×{streak}</strong></div>
    </div>
  );
}

function ProgressBar({ round, answered }: { round: number; answered: boolean }) {
  return <div className="progress" aria-label={`Question ${round + 1} of 10`}>
    {Array.from({ length: 10 }, (_, i) => <span key={i} className={i < round || (i === round && answered) ? "done" : i === round ? "current" : ""} />)}
  </div>;
}

function FlagDisplay({ question }: { question: Question }) {
  return (
    <div className="flag-frame" style={{ contain: "paint", overflow: "hidden" }}>
      <span className="corner tl" /><span className="corner tr" /><span className="corner bl" /><span className="corner br" />
      <div className="flag-canvas" style={{ minWidth: 0, minHeight: 0, maxWidth: "100%", maxHeight: "100%", overflow: "hidden" }}>
        <img
          src={`https://flagcdn.com/${question.code}.svg`}
          alt="Flag to identify"
          style={{ display: "block", width: "100%", height: "143px", maxWidth: "100%", maxHeight: "100%", objectFit: "contain", objectPosition: "center center", alignSelf: "center", justifySelf: "center", animation: "none" }}
        />
      </div>
    </div>
  );
}

function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [difficulty, setDifficulty] = useState<Difficulty>(() => (localStorage.getItem("ff-difficulty") as Difficulty) || "medium");
  const [sound, setSound] = useState(() => localStorage.getItem("ff-sound") !== "off");
  const [settings, setSettings] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [review, setReview] = useState<ReviewItem[]>([]);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem("ff-high-score") || 0));

  useEffect(() => { localStorage.setItem("ff-difficulty", difficulty); }, [difficulty]);
  useEffect(() => { localStorage.setItem("ff-sound", sound ? "on" : "off"); }, [sound]);

  const playTone = (correct: boolean) => {
    if (!sound) return;
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioContextClass();
    [0, correct ? 90 : -70].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = (correct ? 440 : 220) + offset;
      gain.gain.setValueAtTime(0.035, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14 + i * 0.08);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + 0.16 + i * 0.08);
    });
  };

  const startGame = () => {
    setQuestions(createGame(difficulty)); setRound(0); setScore(0); setStreak(0); setSelected(null); setReview([]); setScreen("playing");
  };

  const answer = (option: string) => {
    if (selected) return;
    const correct = option === questions[round].name;
    setSelected(option);
    playTone(correct);
    if (correct) { setScore((s) => s + 10); setStreak((s) => s + 1); }
    else { setStreak(0); setReview((r) => [...r, { question: questions[round], selected: option }]); }
  };

  const next = () => {
    if (round === 9) {
      const finalScore = score + (selected === questions[round].name ? 0 : 0);
      if (finalScore > highScore) { setHighScore(finalScore); localStorage.setItem("ff-high-score", String(finalScore)); }
      setScreen("results");
    } else { setRound((r) => r + 1); setSelected(null); }
  };

  const resultTitle = score >= 90 ? "FLAG MASTER" : score >= 70 ? "WORLD EXPLORER" : score >= 50 ? "GETTING THERE" : "GEOGRAPHY ROOKIE";
  const current = questions[round];
  const isCorrect = selected === current?.name;
  const feedback = useMemo(() => isCorrect ? shuffle(["NAILED IT!", "PERFECT!", "YOU GOT IT!"])[0] : shuffle(["OOPS!", "NOT QUITE!", "SO CLOSE!"])[0], [selected, isCorrect]);

  return (
    <main className="app-shell">
      <div className="scanlines" />
      <div className="decor decor-one">+</div><div className="decor decor-two">◆</div><div className="decor decor-three">✦</div>
      <div className={`game-container ${screen === "start" ? "start-container" : ""}`}>
        {screen !== "start" && <GameHeader sound={sound} setSound={setSound} openSettings={() => setSettings(true)} />}

        {screen === "start" && (
          <section className="start-screen">
            <button className="start-settings icon-button" aria-label="Settings" onClick={() => setSettings(true)}><Icon name="settings" /></button>
            <div className="star-field"><span>✦</span><span>+</span><span>◆</span></div>
            <Globe />
            <div className="logo-lockup">
              <span className="logo-top">FLAG</span><span className="logo-bottom">FRENZY</span>
            </div>
            <p className="tagline">How well do you know the world?</p>
            <button className="primary-button" onClick={startGame}><span>START PLAYING</span><b>▶</b></button>
            <p className="supporting">10 FLAGS <i /> 4 CHOICES <i /> 1 WORLD CHAMPION</p>
            <div className="high-score">★ HIGH SCORE <strong>{String(highScore).padStart(3, "0")}</strong></div>
          </section>
        )}

        {screen === "playing" && current && (
          <>
            <ScoreBoard round={round} score={score} streak={streak} />
            <ProgressBar round={round} answered={!!selected} />
            <section className="game-card">
              <span className="card-label">IDENTIFY THE FLAG</span>
              <FlagDisplay question={current} />
              <h1>Which country does this<br className="desktop-break" /> flag belong to?</h1>
              <div className="answer-grid">
                {current.options.map((option, i) => {
                  const state = selected ? option === current.name ? "correct" : option === selected ? "wrong" : "dim" : "";
                  return <button key={option} className={`answer-button color-${i} ${state}`} disabled={!!selected} onClick={() => answer(option)}><span>{String.fromCharCode(65 + i)}</span>{option}{state === "correct" && selected && <b>✓</b>}{state === "wrong" && <b>×</b>}</button>;
                })}
              </div>
              {selected && (
                <div className={`feedback ${isCorrect ? "success" : "failure"}`}>
                  {isCorrect && <div className="confetti"><i /><i /><i /><i /><i /></div>}
                  <div><strong>{feedback}</strong><span>{isCorrect ? `+10 POINTS · ${streak + 1 > 1 ? `${streak + 1}× STREAK!` : "GREAT START!"}` : `That was ${current.name}`}</span></div>
                  <button onClick={next}>{round === 9 ? "RESULTS" : "NEXT"} <b>→</b></button>
                </div>
              )}
            </section>
          </>
        )}

        {screen === "results" && (
          <section className="results-screen">
            <div className="results-burst"><span>✦</span><span>★</span><span>+</span><div className="trophy">★</div></div>
            <span className="eyebrow">GAME COMPLETE</span>
            <h1>{resultTitle}</h1>
            <p className="result-copy">{score >= 70 ? "Your flag knowledge is seriously impressive!" : "Every great explorer starts somewhere!"}</p>
            <div className="score-orbit"><span>FINAL SCORE</span><strong>{score}</strong><small>/ 100</small></div>
            <div className="stat-row">
              <div><span>ACCURACY</span><strong>{score}%</strong></div>
              <div><span>CORRECT</span><strong>{score / 10}<small>/10</small></strong></div>
              <div><span>BEST</span><strong>{highScore}</strong></div>
            </div>
            <button className="primary-button" onClick={startGame}><span>PLAY AGAIN</span><b>↻</b></button>
            {review.length > 0 && <button className="text-button" onClick={() => setScreen("review")}>REVIEW MISSED FLAGS <span>→</span></button>}
            <button className="home-link" onClick={() => setScreen("start")}>Back to home</button>
          </section>
        )}

        {screen === "review" && (
          <section className="review-screen">
            <span className="eyebrow">LEARN & CONQUER</span>
            <h1>MISSED FLAGS</h1>
            <p>Here are the tricky ones from your last game.</p>
            <div className="review-list">
              {review.map(({ question, selected: choice }) => <div className="review-item" key={question.name}><div className="review-flag"><img src={`https://flagcdn.com/${question.code}.svg`} alt={`Flag of ${question.name}`} /></div><div><strong>{question.name}</strong><span>Your answer: {choice}</span></div></div>)}
            </div>
            <button className="primary-button" onClick={startGame}><span>PLAY AGAIN</span><b>↻</b></button>
            <button className="home-link" onClick={() => setScreen("results")}>Back to results</button>
          </section>
        )}
      </div>
      <SettingsPanel open={settings} onClose={() => setSettings(false)} difficulty={difficulty} setDifficulty={setDifficulty} sound={sound} setSound={setSound} />
    </main>
  );
}

export default App;
