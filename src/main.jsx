import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { QUESTIONS as QUESTION_BANK } from "./questions.generated.js";
import "./styles.css";

const MODES = ["真心话", "大冒险", "混合"];
const LEVELS = ["轻松", "熟络", "深入"];
const QUESTIONS = QUESTION_BANK.filter((question) => !question.status || question.status === "可上线");

function getQuestionPool(mode, level) {
  const pool = QUESTIONS.filter((question) => {
    const modeMatched = mode === "混合" || question.type === mode;
    return modeMatched && question.level === level;
  });

  return pool.length > 0 ? pool : QUESTIONS;
}

function pickQuestion(mode, level, currentIndex) {
  const usablePool = getQuestionPool(mode, level);
  const next = usablePool[(currentIndex + 1) % usablePool.length];
  const originalIndex = QUESTIONS.findIndex((question) => question.text === next.text);

  return {
    question: next,
    index: originalIndex === -1 ? 0 : originalIndex,
  };
}

function pickFirstQuestion(mode, level) {
  const first = getQuestionPool(mode, level)[0];
  const index = QUESTIONS.findIndex((question) => question.id === first.id);
  return index === -1 ? 0 : index;
}

function App() {
  const [mode, setMode] = useState("混合");
  const [level, setLevel] = useState("轻松");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [feedbackLog, setFeedbackLog] = useState([]);
  const [screen, setScreen] = useState("intro");
  const [isOpening, setIsOpening] = useState(false);

  const currentQuestion = QUESTIONS[questionIndex];
  const isIntro = screen === "intro";
  const isPlaying = screen === "play";
  const isReport = screen === "report";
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
    isPlaying ? "is-started" : "is-intro",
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

  const reportStats = useMemo(() => {
    const total = feedbackLog.length;
    const good = feedbackLog.filter((item) => item.result === "真不错").length;
    const normal = feedbackLog.filter((item) => item.result === "一般般").length;
    const skipped = feedbackLog.filter((item) => item.result === "跳过").length;
    const goodRate = total === 0 ? 0 : good / total;

    let title = "今晚还没正式开场";
    if (total > 0 && goodRate >= 0.7) title = "今晚有点会玩";
    else if (total > 0 && goodRate >= 0.4) title = "这桌正在升温";
    else if (total > 0) title = "慢热也算一种默契";

    const notes =
      total === 0
        ? ["这局还没有记录题目效果。", "先抽几题，再生成更像样的小票。", `当前预设是「${mode} · ${level}」。`]
        : [
            good >= normal ? "你们明显更吃能把话题点起来的题。" : "这局有点克制，下一轮可以换个强度试试。",
            skipped > 0 ? `有 ${skipped} 题被跳过，题库会记住这些现场边界。` : "没有跳过题，今晚的接受度还不错。",
            `当前最适合继续用「${mode} · ${level}」往下玩。`,
          ];

    return { total, good, normal, skipped, title, notes };
  }, [feedbackLog, level, mode]);

  function startGame() {
    if (isOpening) return;

    setIsOpening(true);
    window.setTimeout(() => {
      setRound(1);
      setQuestionIndex(pickFirstQuestion(mode, level));
      setFeedbackLog([]);
      setScreen("play");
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

  function endGame() {
    setScreen("report");
  }

  function restartGame() {
    setRound(0);
    setQuestionIndex(0);
    setFeedbackLog([]);
    setScreen("intro");
    setIsOpening(false);
  }

  return (
    <main className="scene">
      <section className="phone" aria-label="AFTERS 真心话大冒险抽题页">
        <header className={isIntro ? "topline intro-topline" : "topline"}>
          <span className="brand">AFTERS</span>
          <span className={isIntro ? "counter intro-counter" : "counter"}>
            {isIntro ? "下方选择题目类型，开始游戏" : isReport ? "今晚小票" : `已抽 ${letterNumber}`}
          </span>
          {isPlaying ? (
            <button className="end-button" type="button" onClick={endGame}>
              结束本局
            </button>
          ) : isReport ? (
            <button className="end-button" type="button" onClick={restartGame}>
              再来一局
            </button>
          ) : (
            <span className="topline-placeholder" aria-hidden="true" />
          )}
        </header>

        {!isReport && (
          <>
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

            <p className="letter-label">{isPlaying ? `LETTER ${letterNumber} / ${currentQuestion.type} · ${level}` : "LETTER 00 / 准备中"}</p>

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

              {isPlaying ? (
                <h1 className={questionLengthClass}>{currentQuestion.text}</h1>
              ) : (
                <h1 className="intro-text">
                  <span>准备好了吗？</span>
                  <span>抽一题，让好玩儿的事发生</span>
                </h1>
              )}

              <footer className="letter-footer">
                {isPlaying ? (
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
          </>
        )}

        {isPlaying && (
          <section className="feedback" aria-label="题目反馈">
            <h2>这题玩得怎么样？</h2>
            <p className="feedback-instruction">根据现场效果选一个，直接进入下一题</p>
            <div className="feedback-actions">
              <button className="feedback-button primary" type="button" onClick={() => drawNext("真不错")}>
                真不错
              </button>
              <button className="feedback-button secondary" type="button" onClick={() => drawNext("一般般")}>
                一般般
              </button>
            </div>
            <p className="feedback-report-note">游戏结束后会生成你们的专属聚会报告</p>
          </section>
        )}

        {isReport && (
          <section className="report-page" aria-label="局后小票">
            <p className="report-kicker">AFTER REPORT / {mode} · {level}</p>
            <article className="receipt">
              <header className="receipt-header">
                <span>AFTERS</span>
                <span>TONIGHT</span>
              </header>

              <h1>{reportStats.title}</h1>

              <dl className="receipt-stats" aria-label="本局统计">
                <div>
                  <dt>本局共抽</dt>
                  <dd>{String(reportStats.total).padStart(2, "0")} 题</dd>
                </div>
                <div>
                  <dt>真不错</dt>
                  <dd>{String(reportStats.good).padStart(2, "0")}</dd>
                </div>
                <div>
                  <dt>一般般</dt>
                  <dd>{String(reportStats.normal).padStart(2, "0")}</dd>
                </div>
                <div>
                  <dt>跳过</dt>
                  <dd>{String(reportStats.skipped).padStart(2, "0")}</dd>
                </div>
              </dl>

              <div className="receipt-lines">
                {reportStats.notes.map((note) => (
                  <p key={note}>{note}</p>
                ))}
              </div>

              <footer className="receipt-footer">
                <span>题库建议 / 合作 / 反馈</span>
                <strong>联系 AFTERS</strong>
              </footer>
            </article>

            <div className="report-actions">
              <button className="report-button primary" type="button" onClick={restartGame}>
                再来一局
              </button>
              <button className="report-button secondary" type="button">
                截图分享
              </button>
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
