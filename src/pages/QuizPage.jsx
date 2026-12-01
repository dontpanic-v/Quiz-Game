
import { useState, useCallback, useEffect, useEffectEvent, useRef } from "react";
import { useBlocker, useSearchParams, useNavigate, Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useSettings } from "../hooks/useSettings.js";
import { useQuiz } from "../hooks/useQuiz.js";
import { useQuizLibrary } from "../hooks/useQuizLibrary.js";
import { useTimer } from "../hooks/useTimer.js";

import { fetchQuestions } from "../services/triviaApi.js";
import {
  CAMBODIA_CATEGORIES,
  getCambodiaQuestions,
} from "../data/cambodia/index.js";
import { shuffle } from "../utils/shuffle.js";

import ProgressBar from "../components/Quiz/ProgressBar.jsx";
import QuestionCard from "../components/Quiz/QuestionCard.jsx";
import ConfirmDialog from "../components/Layout/ConfirmDialog.jsx";
import BackButton from "../components/Layout/BackButton.jsx";

import { ROUTES, OPEN_TRIVIA_CATEGORIES } from "../siteConfig.js";
import styles from "./QuizPage.module.css";

function secondsFor(difficulty) {
  switch (difficulty) {
    case "easy":
      return 20;
    case "medium":
      return 15;
    case "hard":
      return 10;
    default:
      return 20;
  }
}

export default function QuizPage() {
  const { settings } = useSettings();

  const {
    questions,
    currentQuestion,
    currentIndex,
    total,
    score,
    status,
    answers,
    startQuiz,
    submitAnswer,
    goToQuestion,
    finishQuiz,
    resetQuiz,
    abandonQuiz,
    leaveTarget,
    requestLeave,
    cancelLeave,
  } = useQuiz();

  const { getQuiz } = useQuizLibrary();

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setId = searchParams.get("set");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const questionRef = useRef(null);
  const nextButtonRef = useRef(null);
  // Where keyboard focus goes after the next change: "next", "question" or "newQuestion".
  const focusRef = useRef(null);
  // Milliseconds left on each question the player skipped, so coming back gives no extra
  // time. Keyed by the question object: a new game has new objects and starts fresh.
  const timeLeftRef = useRef(new WeakMap());

  // Each answer is kept for the whole game, so an earlier question shows it again.
  const isAnswered = (question) =>
    answers.some((a) => a.questionId === question.id);
  const answer = answers.find((a) => a.questionId === currentQuestion?.id);
  const revealed = answer !== undefined;
  const selected = answer?.selected ?? null;

  const difficulty = currentQuestion?.difficulty || settings.difficulty;

  const { secondsLeft, isRunning, start, stop, reset, getRemaining } = useTimer(
    secondsFor(difficulty),
    handleTimeUp,
  );

  function handleTimeUp() {
    if (loading || error || !currentQuestion || revealed || status !== "playing") {
      return;
    }

    focusRef.current = "question";
    submitAnswer(null);
  }

  // The settings and quizzes as they are when a game starts. Read through an effect event,
  // so a change made later in another tab does not restart the game being played.
  const readSetup = useEffectEvent(() => ({ settings, getQuiz }));

  useEffect(() => {
    let ignore = false;

    const setup = readSetup();

    // Delay loading so StrictMode can cancel its first effect.
    const timeout = setTimeout(async () => {
      setLoading(true);
      setError("");
      setNotFound(false);

      const { settings, getQuiz } = setup;

      try {
        let questions;
        let metadata;

        if (setId !== null) {
          const quiz = getQuiz(setId);

          if (!quiz) {
            if (!ignore) {
              setNotFound(true);
              setError("Quiz not found");
            }
            return;
          }

          questions = quiz.questions.map((item) => ({
            id: item.id,
            question: item.question,
            answers: shuffle(item.answers),
            correctAnswer: item.correctAnswer,
            difficulty: quiz.difficulty,
            category: quiz.title,
          }));

          metadata = {
            title: quiz.title,
            setId: quiz.id,
          };
        } else if (settings.source === "cambodia") {
          questions = getCambodiaQuestions(settings);

          const categoryName = CAMBODIA_CATEGORIES.find(
            (c) => c.id === settings.category,
          )?.name;

          metadata = {
            title: categoryName ? `Cambodia: ${categoryName}` : "Cambodia",
            setId: null,
          };
        } else {
          // Ignore a category saved before the list was shortened.
          const category = OPEN_TRIVIA_CATEGORIES.some(
            (c) => c.id === settings.category,
          )
            ? settings.category
            : "";

          questions = await fetchQuestions({ ...settings, category });

          metadata = {
            title: "Open Trivia",
            setId: null,
          };
        }

        if (ignore) return;

        if (questions.length === 0) {
          throw new Error("This quiz has no questions.");
        }

        startQuiz(questions, metadata);
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Something went wrong loading questions.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }, 0);

    return () => {
      ignore = true;
      clearTimeout(timeout);
    };
  }, [setId, startQuiz]);

  // The browser's Back and Forward buttons ask before ending a game, like every other way out.
  const isLeavingRef = useRef(false);
  const shouldBlock = useCallback(
    () => status === "playing" && !isLeavingRef.current,
    [status],
  );
  const blocker = useBlocker(shouldBlock);
  const isAskingToLeave = leaveTarget !== null || blocker.state === "blocked";

  // Run the timer on an open question: from the start, or from where it was when the player
  // moved away. An answered question has no timer.
  useEffect(() => {
    if (!loading && !error && currentQuestion && !revealed) {
      reset(timeLeftRef.current.get(currentQuestion));
    } else {
      stop();
    }
  }, [loading, error, currentQuestion, revealed, reset, stop]);

  useEffect(() => {
    if (!loading && !error && status === "finished") {
      // Replace: Back from the results must not land here and start a new game.
      navigate(ROUTES.results, { replace: true });
    }
  }, [status, loading, error, navigate]);

  // Answering disables the option that has focus, so keyboard focus moves to Next. After a
  // time-out it moves to the question instead: an Enter meant for an option must not skip on.
  // After moving to another question: start reading at the top, with focus on that question.
  useEffect(() => {
    const focus = focusRef.current;
    if (focus === null) return;
    focusRef.current = null;

    if (focus === "newQuestion") window.scrollTo(0, 0);
    const target = focus === "next" ? nextButtonRef : questionRef;
    target.current?.focus({ preventScroll: true });
  }, [currentIndex, answers.length]);

  // Pause the clock while the "Leave this quiz?" dialog is open, so deciding is free.
  const pausedForLeaveRef = useRef(false);

  useEffect(() => {
    if (isAskingToLeave && isRunning) {
      pausedForLeaveRef.current = true;
      stop();
    } else if (!isAskingToLeave && pausedForLeaveRef.current) {
      pausedForLeaveRef.current = false;
      start();
    }
  }, [isAskingToLeave, isRunning, start, stop]);

  // However this page closes mid-game, the game ends with it.
  useEffect(() => () => abandonQuiz(), [abandonQuiz]);

  // Closing or reloading the tab mid-game: let the browser show its own warning.
  useEffect(() => {
    if (status !== "playing") return;

    function handleBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [status]);

  // Custom quizzes go back to the library, other quizzes go home.
  const exitPath = setId !== null ? ROUTES.myQuizzes : ROUTES.home;

  function handleConfirmLeave() {
    const to = leaveTarget ?? exitPath;
    isLeavingRef.current = true;
    resetQuiz();
    // Back or Forward was pressed: let it continue to where it was going.
    if (blocker.state === "blocked") blocker.proceed();
    else navigate(to);
  }

  function handleCancelLeave() {
    cancelLeave();
    if (blocker.state === "blocked") blocker.reset();
  }

  function handleSelect(choice) {
    if (revealed) return;

    focusRef.current = "next";

    stop();
    submitAnswer(choice);
  }

  function moveTo(index) {
    if (!revealed) {
      const timeLeft = getRemaining();
      timeLeftRef.current.set(currentQuestion, timeLeft);
      // Moving on in the last instant: the time is up, it cannot be skipped.
      if (timeLeft === 0) submitAnswer(null);
    }

    // Set now, not only in the effect above, so the old time never shows on the new question.
    const target = questions[index];
    if (isAnswered(target)) stop();
    else {
      const fullTime = secondsFor(target.difficulty || settings.difficulty) * 1000;
      reset(timeLeftRef.current.get(target) ?? fullTime);
    }

    focusRef.current = "newQuestion";
    goToQuestion(index);
  }

  if (loading) {
    return (
      <div className={styles.loading} role="status">
        <div className={styles.spinner} />
        <p>Loading questions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error} role="alert">
        <h1>{notFound ? "Quiz not found" : "Unable to load quiz"}</h1>

        {!notFound && <p>{error}</p>}

        {/* Trying again cannot fix a custom quiz: it is already on this device. */}
        {setId !== null ? (
          <Link to={ROUTES.myQuizzes} className="button">
            My Quizzes
          </Link>
        ) : (
          <div className={styles.errorActions}>
            <button
              type="button"
              className="button"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
            <Link to={ROUTES.settings} className={styles.settingsLink}>
              Change settings
            </Link>
          </div>
        )}
      </div>
    );
  }

  if (!currentQuestion || status === "finished") {
    return null;
  }

  const answeredCount = answers.length;

  // Next goes to the closest open question ahead, then back to the ones that were skipped.
  const isOpen = (question) => !isAnswered(question);
  const openAhead = questions.findIndex((q, i) => i > currentIndex && isOpen(q));
  const nextOpen = openAhead !== -1 ? openAhead : questions.findIndex(isOpen);

  let nextLabel = "Next";
  if (nextOpen === -1) nextLabel = "See results";
  else if (nextOpen !== currentIndex + 1) nextLabel = `Question ${nextOpen + 1}`;

  function handleNext() {
    if (nextOpen === -1) finishQuiz();
    else moveTo(nextOpen);
  }

  return (
    <div className={styles.container}>
      <BackButton onClick={() => requestLeave(exitPath)}>Leave quiz</BackButton>

      <ProgressBar
        current={currentIndex + 1}
        total={total}
        score={score}
        secondsLeft={revealed ? null : secondsLeft}
      />

      <QuestionCard
        question={currentQuestion}
        questionRef={questionRef}
        selected={selected}
        revealed={revealed}
        onSelect={handleSelect}
      />

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.moveButton}
          aria-label="Back to the previous question"
          disabled={currentIndex === 0}
          onClick={() => moveTo(currentIndex - 1)}
        >
          <ChevronLeft size={20} aria-hidden="true" /> Back
        </button>

        <button
          type="button"
          className={styles.moveButton}
          aria-label={revealed ? "Forward to the next question" : "Skip this question for now"}
          disabled={currentIndex + 1 === total}
          onClick={() => moveTo(currentIndex + 1)}
        >
          {revealed ? "Forward" : "Skip"} <ChevronRight size={20} aria-hidden="true" />
        </button>

        {revealed && (
          <button
            ref={nextButtonRef}
            type="button"
            className={`button ${styles.nextButton}`}
            onClick={handleNext}
            onKeyDown={(event) => {
              // Enter still held down from answering must not skip the feedback.
              if (event.repeat) event.preventDefault();
            }}
          >
            {nextLabel}
          </button>
        )}
      </div>

      <ConfirmDialog
        open={isAskingToLeave}
        title="Leave this quiz?"
        message={
          answeredCount === 0
            ? "You haven't answered any questions yet. This game won't be saved."
            : `You've answered ${answeredCount} of ${total} questions. If you leave now, this game won't be saved to the leaderboard.`
        }
        confirmLabel="Leave quiz"
        cancelLabel="Keep playing"
        onConfirm={handleConfirmLeave}
        onCancel={handleCancelLeave}
      />
    </div>
  );
}
