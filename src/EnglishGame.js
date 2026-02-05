import React, { useState, useEffect, useCallback, useMemo, memo } from "react";
import { useUser } from "./UserContext";
import ConfettiExplosion from 'react-confetti-explosion';
import congratsSound from './assets/Congratulations Sound Effect.mp3';
import wrongSound from './assets/Wrong.mp3';
import "./EnglishGame.css";

// Translations
const translations = {
  english: {
    title: "English Game - Tic Tac Toe Challenge",
    languageButton: "தமிழ்",
    home: "Home",
    player1: "Player 1",
    player2: "Player 2",
    turn: "Turn",
    question: "Question",
    selectAnswerPrompt: "Select the correct answer:",
    checkAnswer: "Submit Answer",
    correct: "🎉 Correct! Place your mark!",
    incorrect: "❌ Wrong! Next player's turn",
    player1Wins: "🎉 Player 1 Wins!",
    player2Wins: "🎉 Player 2 Wins!",
    tieGame: "🤝 It's a Tie!",
    playAgain: "Play Again",
    score: "Score",
  },
  tamil: {
    title: "ஆங்கிலம் விளையாட்டு - திக் டாக் டோ சவால்",
    languageButton: "English",
    home: "முகப்பு",
    player1: "வீரர் 1",
    player2: "வீரர் 2",
    turn: "முறை",
    question: "கேள்வி",
    selectAnswerPrompt: "சரியான விடையைத் தேர்ந்தெடுக்கவும்:",
    checkAnswer: "விடையை சமர்ப்பிக்கவும்",
    correct: "🎉 சரி! உங்கள் குறிப்பைப் வைக்கவும்!",
    incorrect: "❌ தவறு! அடுத்த வீரரின் முறை",
    player1Wins: "🎉 வீரர் 1 வெற்றி!",
    player2Wins: "🎉 வீரர் 2 வெற்றி!",
    tieGame: "🤝 சமன்!",
    playAgain: "மீண்டும் விளையாடு",
    score: "மதிப்பெண்",
  },
};

// English Question Bank
const questionBank = [
  {
    q: "What is the past tense of 'eat'?",
    tamil_q: "'சாப்பிடு' என்ற வார்த்தையின் கடந்த காலம் என்ன?",
    correct: "ate",
    options: ["ate", "eats", "eating", "eatted"],
  },
  {
    q: "Which word is a noun?",
    tamil_q: "எந்த வார்த்தை பெயர்ச்சொல்?",
    correct: "happiness",
    options: ["happy", "happily", "happiness", "happier"],
  },
  {
    q: "What is the opposite of 'hot'?",
    tamil_q: "'சூடான' என்ற வார்த்தையின் எதிரான வார்த்தை என்ன?",
    correct: "cold",
    options: ["cold", "cool", "warm", "mild"],
  },
  {
    q: "Choose the correct sentence:",
    tamil_q: "சரியான வாக்கியத்தைத் தேர்ந்தெடுக்கவும்:",
    correct: "She goes to school every day.",
    options: ["She go to school every day.", "She goes to school every day.", "She going to school every day.", "She gone to school every day."],
  },
  {
    q: "What is the plural of 'child'?",
    tamil_q: "'குழந்தை' என்ற வார்த்தையின் பன்மை என்ன?",
    correct: "children",
    options: ["childs", "children", "childes", "childies"],
  },
  {
    q: "Which word is a verb?",
    tamil_q: "எந்த வார்த்தை செயல்பாட்டுச் சொல்?",
    correct: "run",
    options: ["beautiful", "run", "table", "blue"],
  },
  {
    q: "What is the synonym of 'big'?",
    tamil_q: "'பெரிய' என்ற வார்த்தையின் சொல்லிணையி என்ன?",
    correct: "large",
    options: ["small", "large", "tiny", "little"],
  },
  {
    q: "Fill the blank: 'I ___ going to the park.'",
    tamil_q: "வெற்று இடத்ை நிரப்பவும்: 'நான் பூங்காவுக்கு ___.'",
    correct: "am",
    options: ["am", "is", "are", "be"],
  },
  {
    q: "What is the comparative form of 'good'?",
    tamil_q: "'நல்ல' என்ற வார்த்தையின் ஒப்பீட்டு வடிவம் என்ன?",
    correct: "better",
    options: ["gooder", "better", "best", "goodest"],
  },
  {
    q: "Which is a vowel?",
    tamil_q: "எந்தது உயிரெழுத்து?",
    correct: "e",
    options: ["b", "c", "e", "d"],
  },
];

// Tic Tac Toe Game Component
const EnglishGame = () => {
  const { user } = useUser();
  const [language, setLanguage] = useState("english");
  const [gameStarted, setGameStarted] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [board, setBoard] = useState(Array(9).fill(null));
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [player1Score, setPlayer1Score] = useState(0);
  const [player2Score, setPlayer2Score] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [answerSubmitted, setAnswerSubmitted] = useState(false);

  const t = translations[language];
  const currentQuestion = questionBank[currentQuestionIndex];

  // Shuffle questions on game start
  const shuffledQuestions = useMemo(() => {
    return [...questionBank].sort(() => Math.random() - 0.5);
  }, []);

  // Check for winner
  const checkWinner = useCallback((squares) => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];

    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  }, []);

  // Handle answer submission
  const handleAnswerSubmit = useCallback(() => {
    if (!selectedAnswer) return;

    setAnswerSubmitted(true);
    const isCorrect = selectedAnswer === currentQuestion.correct;

    if (isCorrect) {
      setFeedback("correct");
      setShowConfetti(true);
      if (currentPlayer === 1) {
        setPlayer1Score((prev) => prev + 1);
      } else {
        setPlayer2Score((prev) => prev + 1);
      }

      // Play correct sound
      const audio = new Audio(congratsSound);
      audio.play();

      setTimeout(() => {
        setShowConfetti(false);
      }, 2000);
    } else {
      setFeedback("incorrect");
      // Play wrong sound
      const audio = new Audio(wrongSound);
      audio.play();
    }
  }, [selectedAnswer, currentQuestion, currentPlayer]);

  // Handle tile placement
  const handleTileClick = useCallback((index) => {
    if (feedback !== "correct" || board[index] !== null || gameOver) return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer === 1 ? "X" : "O";
    setBoard(newBoard);

    // Check for winner
    const gameWinner = checkWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner === "X" ? 1 : 2);
      setGameOver(true);
      setShowConfetti(true);
      return;
    }

    // Check for tie
    if (newBoard.every((cell) => cell !== null)) {
      setWinner("tie");
      setGameOver(true);
      return;
    }

    // Reset for next question
    setSelectedAnswer(null);
    setFeedback(null);
    setAnswerSubmitted(false);
    setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
    setCurrentQuestionIndex(
      (currentQuestionIndex + 1) % shuffledQuestions.length
    );
  }, [
    feedback,
    board,
    gameOver,
    currentPlayer,
    checkWinner,
    currentQuestionIndex,
    shuffledQuestions.length,
  ]);

  // Handle play again
  const handlePlayAgain = useCallback(() => {
    setGameStarted(false);
    setCurrentPlayer(1);
    setBoard(Array(9).fill(null));
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setFeedback(null);
    setGameOver(false);
    setWinner(null);
    setPlayer1Score(0);
    setPlayer2Score(0);
    setAnswerSubmitted(false);
  }, []);

  if (!gameStarted) {
    return (
      <div className="english-game-container intro-screen">
        <div className="intro-card glass-card">
          <h1 className="intro-title">{t.title}</h1>
          <p className="intro-description">
            Answer English questions to place your mark on the tic-tac-toe board!
          </p>
          <div className="intro-rules">
            <h3>🎮 How to Play:</h3>
            <ul>
              <li>Two players take turns answering English questions</li>
              <li>Answer correctly to place your mark (X or O)</li>
              <li>First player to get 3 in a row wins!</li>
              <li>Wrong answer = next player's turn</li>
            </ul>
          </div>
          <button
            className="start-button"
            onClick={() => setGameStarted(true)}
          >
            Start Game
          </button>
          <button
            className="language-button"
            onClick={() =>
              setLanguage(language === "english" ? "tamil" : "english")
            }
          >
            {t.languageButton}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="english-game-container">
      {showConfetti && <ConfettiExplosion />}

      <div className="game-header">
        <h1 className="game-title">{t.title}</h1>
      </div>

      {!gameOver && (
        <div className="game-content-layout">
          {/* LEFT SIDE - PLAYER 1 */}
          <div className="side-panel left-panel">
            <div className={`player-info ${currentPlayer === 1 ? "active" : ""}`}>
              <div className="player-name">{t.player1}</div>
              <div className="player-score-display">{player1Score}</div>
              <div className="mark-symbol">X</div>
            </div>
            {currentPlayer === 1 && (
              <div className="questions-display-section">
                <p className="turn-question">{currentQuestion.q}</p>
              </div>
            )}
          </div>

          {/* CENTER - BOARD & CURRENT QUESTION */}
          <div className="center-panel">

            <div className="current-question-section">
              <h2 className="question-counter">
                Q{currentQuestionIndex + 1}/10
              </h2>
              <p className="question-text">{currentQuestion.q}</p>
              <p className="question-prompt">{t.selectAnswerPrompt}</p>

              <div className="options-grid">
                {currentQuestion.options.map((option, idx) => (
                  <button
                    key={idx}
                    className={`option-button ${
                      selectedAnswer === option ? "selected" : ""
                    } ${
                      answerSubmitted && option === currentQuestion.correct
                        ? "correct"
                        : ""
                    } ${
                      answerSubmitted &&
                      selectedAnswer === option &&
                      option !== currentQuestion.correct
                        ? "incorrect"
                        : ""
                    }`}
                    onClick={() => setSelectedAnswer(option)}
                    disabled={answerSubmitted}
                  >
                    {option}
                  </button>
                ))}
              </div>

              {feedback && (
                <div className={`feedback-message ${feedback}`}>
                  {feedback === "correct" ? t.correct : t.incorrect}
                </div>
              )}

              {!answerSubmitted && (
                <button
                  className="submit-button"
                  onClick={handleAnswerSubmit}
                  disabled={!selectedAnswer}
                >
                  {t.checkAnswer}
                </button>
              )}

              {answerSubmitted && feedback !== "correct" && (
                <button
                  className="next-button"
                  onClick={() => {
                    setSelectedAnswer(null);
                    setFeedback(null);
                    setAnswerSubmitted(false);
                    setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
                    setCurrentQuestionIndex(
                      (currentQuestionIndex + 1) % questionBank.length
                    );
                  }}
                >
                  Next Question
                </button>
              )}
            </div>

            <div className="board-section">
              <h2 className="board-title">Tic Tac Toe</h2>
              <div className="tictactoe-board">
                {board.map((value, index) => (
                  <button
                    key={index}
                    className={`tictactoe-cell ${value === "X" ? "x-mark" : value === "O" ? "o-mark" : ""}`}
                    onClick={() => handleTileClick(index)}
                    disabled={feedback !== "correct" || gameOver}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE - PLAYER 2 */}
          <div className="side-panel right-panel">
            <div className={`player-info ${currentPlayer === 2 ? "active" : ""}`}>
              <div className="player-name">{t.player2}</div>
              <div className="player-score-display">{player2Score}</div>
              <div className="mark-symbol">O</div>
            </div>
            {currentPlayer === 2 && (
              <div className="questions-display-section">
                <p className="turn-question">{currentQuestion.q}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {gameOver && (
        <div className="game-over-screen glass-card">
          <h2 className="game-over-title">
            {winner === 1
              ? t.player1Wins
              : winner === 2
              ? t.player2Wins
              : t.tieGame}
          </h2>
          <div className="final-scores">
            <div className="final-score-card">
              <p className="final-score-label">{t.player1}</p>
              <p className="final-score-value">{player1Score}</p>
            </div>
            <div className="final-score-card">
              <p className="final-score-label">{t.player2}</p>
              <p className="final-score-value">{player2Score}</p>
            </div>
          </div>
          <button className="play-again-button" onClick={handlePlayAgain}>
            {t.playAgain}
          </button>
        </div>
      )}
    </div>
  );
};

export default EnglishGame;