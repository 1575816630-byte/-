import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const MODES = ["真心话", "大冒险", "混合"];
const LEVELS = ["轻松", "熟络", "深入"];

const QUESTIONS = [
  {
    type: "真心话",
    level: "轻松",
    text: "如果为今天在场的所有人播放一首背景音乐，你会选择什么？",
  },
  {
    type: "真心话",
    level: "轻松",
    text: "最近一次让你突然笑出来的事是什么？",
  },
  {
    type: "大冒险",
    level: "轻松",
    text: "给右手边的人设计一个今晚专属的夸张称号。",
  },
  {
    type: "真心话",
    level: "熟络",
    text: "你第一次见到在场某个人时，对他的第一印象是什么？",
  },
  {
    type: "大冒险",
    level: "熟络",
    text: "用三句话复刻刚才这桌最有画面感的一瞬间。",
  },
  {
    type: "真心话",
    level: "深入",
    text: "有没有一个你很少说出口、但其实一直很在意的愿望？",
  },
  {
    type: "大冒险",
    level: "深入",
    text: "对在场一位朋友说一句你平时不太会认真说的话。",
  },
];

function pickQuestion(mode, level, currentIndex) {
  const pool = QUESTIONS.filter((question) => {
    const modeMatched = mode === "混合" || question.type === mode;
    return modeMatched && question.level === level;
  });

  const usablePool = pool.length > 0 ? pool : QUESTIONS;
  const next = usablePool[(currentIndex + 1) % usablePool.length];
  const originalIndex = QUESTIONS.findIndex((question) => question.text === next.text);

  return {
    question: next,
    index: originalIndex === -1 ? 0 : originalIndex,
  };
}

function App() {
  const [mode, setMode] = useState("混合");
  const [level, setLevel] = useState("轻松");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [feedbackLog, setFeedbackLog] = useState([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  const currentQuestion = QUESTIONS[questionIndex];
  const letterNumber = String(round).padStart(2, "0");
  const questionLengthClass =
    currentQuestion.text.length > 160
      ? "question-text xxlong"
      : currentQuestion.text.length > 120
      ? "question-text xlong"
      : currentQuestion.text.length > 60
        ? "question-text long"
      : currentQuestion.text.length > 28
        ? "question-text medium"
        : "question-text";
  const letterCardClass = [
    "letter-card",
    gameStarted ? "is-started" : "is-intro",
    isOpening ? "is-opening" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const reportTone = useMemo(() => {
    const goodCount = feedbackLog.filter((item) => item.result === "真不错").length;
    if (goodCount >= 3) return "今晚有点会玩";
    if (goodCount >= 1) return "正在升温";
    return "慢慢热场";
  }, [feedbackLog]);

  function startGame() {
    if (isOpening) return;

    setIsOpening(true);
    window.setTimeout(() => {
      setRound(1);
      setQuestionIndex(0);
      setFeedbackLog([]);
      setGameStarted(true);
      setIsOpening(false);
    }, 620);
  }

  function drawNext(result) {
    setFeedbackLog((log) => [...log, { text: currentQuestion.text, result }]);
    setRound((value) => value + 1);
    setQuestionIndex((index) => pickQuestion(mode, level, index).index);
  }

  function skipQuestion() {
    setFeedbackLog((log) => [...log, { text: currentQuestion.text, result: "跳过" }]);
    setRound((value) => value + 1);
    setQuestionIndex((index) => pickQuestion(mode, level, index).index);
  }

  return (
    <main className="scene">
      <section className="phone" aria-label="AFTERS 真心话大冒险抽题页">
        <header className={gameStarted ? "topline" : "topline intro-topline"}>
          <span className="brand">AFTERS</span>
          <span className={gameStarted ? "counter" : "counter intro-counter"}>
            {gameStarted ? `已抽 ${letterNumber}` : "下方选择题目类型，开始游戏"}
          </span>
          {gameStarted ? (
            <button className="end-button" type="button">
              结束本局
            </button>
          ) : (
            <span className="topline-placeholder" aria-hidden="true" />
          )}
        </header>

        <section className="switches" aria-label="抽题设置">
          <div className="switch-row" role="tablist" aria-label="模式">
            {MODES.map((item) => (
              <button
                className={item === mode ? "switch-option active" : "switch-option"}
                key={item}
                type="button"
                onClick={() => setMode(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="switch-row" role="tablist" aria-label="强度">
            {LEVELS.map((item) => (
              <button
                className={item === level ? "switch-option active" : "switch-option"}
                key={item}
                type="button"
                onClick={() => setLevel(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <p className="letter-label">{gameStarted ? `LETTER ${letterNumber} / ${currentQuestion.type} · ${level}` : "LETTER 00 / 准备中"}</p>

        <article className={letterCardClass}>
          <div className="envelope-flap" aria-hidden="true" />
          <div className="postmark" aria-hidden="true">
            <span>AFTERS</span>
          </div>
          <div className="post-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          {gameStarted ? (
            <h1 className={questionLengthClass}>{currentQuestion.text}</h1>
          ) : (
            <h1 className="intro-text">
              <span>准备好了吗？</span>
              <span>抽一题，让好玩儿的事发生</span>
            </h1>
          )}

          <footer className="letter-footer">
            {gameStarted ? (
              <button className="letter-skip-button" type="button" onClick={skipQuestion}>
                跳过这题
              </button>
            ) : (
              <button className="letter-start-button" type="button" onClick={startGame} disabled={isOpening}>
                {isOpening ? "正在开启" : "开始抽题"}
              </button>
            )}
          </footer>
        </article>

        {gameStarted && (
          <section className="feedback" aria-label="题目反馈">
            <h2>这题玩得怎么样？</h2>
            <p>游戏结束后会生成你们的专属聚会报告</p>
            <div className="feedback-actions">
              <button className="feedback-button primary" type="button" onClick={() => drawNext("真不错")}>
                真不错
              </button>
              <button className="feedback-button secondary" type="button" onClick={() => drawNext("一般般")}>
                一般般
              </button>
            </div>
            <div className="next-hint">
              <span />
              <em>点一下进入下一题</em>
              <span />
            </div>
          </section>
        )}

        <aside className="report-chip" aria-label="当前报告状态">
          <span>报告关键词</span>
          <strong>{reportTone}</strong>
        </aside>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
