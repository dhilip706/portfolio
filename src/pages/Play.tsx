import { useState, useCallback, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Chess, Square, PieceSymbol, Color } from "chess.js";
import RedoxChessEngine from "../utils/redoxchessEngine";
import { config } from "../config";
import "./Play.css";

const PIECES: Record<string, string> = {
  wK: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#1a1a1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><path stroke-linejoin="miter" d="M22.5 11.63V6M20 8h5"/><path fill="#fffef8" stroke-linecap="butt" stroke-linejoin="miter" d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path fill="#fffef8" d="M12.5 37c5.5 3.5 14.5 3.5 20 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-2.5-7.5-12-10.5-16-4-3 6 6 10.5 6 10.5v7"/><path d="M12.5 30c5.5-3 14.5-3 20 0m-20 3.5c5.5-3 14.5-3 20 0m-20 3.5c5.5-3 14.5-3 20 0"/></g></svg>`,
  wQ: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill="#fffef8" fill-rule="evenodd" stroke="#1a1a1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm16.5-4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z"/><path stroke-linecap="butt" d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15L14 11v14L7 14l2 12z"/><path stroke-linecap="butt" d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path fill="none" d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0"/></g></svg>`,
  wR: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill="#fffef8" fill-rule="evenodd" stroke="#1a1a1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><path stroke-linecap="butt" d="M9 39h27v-3H9v3zm3-3v-4h21v4H12zm-1-22V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path stroke-linecap="butt" stroke-linejoin="miter" d="M31 17v12.5H14V17"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path fill="none" stroke-linejoin="miter" d="M11 14h23"/></g></svg>`,
  wB: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#1a1a1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><g fill="#fffef8" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path stroke-linejoin="miter" d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5"/></g></svg>`,
  wN: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#1a1a1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><path fill="#fffef8" d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path fill="#fffef8" d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><path fill="#1a1a1a" d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0zm5.433-9.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z"/></g></svg>`,
  wP: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><path fill="#fffef8" stroke="#1a1a1a" stroke-width="1.4" stroke-linecap="round" d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/></svg>`,
  bK: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#1a1a1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><path stroke-linejoin="miter" d="M22.5 11.63V6"/><path fill="#3a3a3a" stroke-linecap="butt" stroke-linejoin="miter" d="M20 8h5"/><path fill="#3a3a3a" d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path fill="#3a3a3a" d="M12.5 37c5.5 3.5 14.5 3.5 20 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-2.5-7.5-12-10.5-16-4-3 6 6 10.5 6 10.5v7"/><path stroke="#5a5a5a" d="M12.5 30c5.5-3 14.5-3 20 0m-20 3.5c5.5-3 14.5-3 20 0m-20 3.5c5.5-3 14.5-3 20 0"/></g></svg>`,
  bQ: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill-rule="evenodd" stroke="#1a1a1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><g fill="#3a3a3a"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/></g><path fill="#3a3a3a" stroke-linecap="butt" d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path fill="#3a3a3a" stroke-linecap="butt" d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path fill="none" stroke-linecap="butt" d="M11 38.5a35 35 1 0 0 23 0"/><path fill="none" d="M11 29a35 35 1 0 1 23 0m-21.5 2.5h20m-21 3a35 35 1 0 0 22 0"/></g></svg>`,
  bR: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill-rule="evenodd" stroke="#1a1a1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><path fill="#3a3a3a" stroke-linecap="butt" d="M9 39h27v-3H9v3zm3.5-7l1.5-2.5h17l1.5 2.5h-20zm-.5 4v-4h21v4H12z"/><path fill="#3a3a3a" stroke-linecap="butt" stroke-linejoin="miter" d="M14 29.5v-13h17v13H14z"/><path fill="#3a3a3a" stroke-linecap="butt" d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z"/><path fill="none" stroke-linejoin="miter" d="M12 35.5h21m-20-4h19m-18-2h17m-17-13h17M11 14h23"/></g></svg>`,
  bB: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#1a1a1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><g fill="#3a3a3a" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path stroke-linejoin="miter" d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5"/></g></svg>`,
  bN: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#1a1a1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><path fill="#3a3a3a" d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path fill="#3a3a3a" d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><path fill="#6a6a6a" d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0zm5.433-9.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z"/></g></svg>`,
  bP: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><path fill="#3a3a3a" stroke="#1a1a1a" stroke-width="1.4" stroke-linecap="round" d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/></svg>`,
};

interface MoveHistory {
  from: string;
  to: string;
  piece: string;
  captured?: string;
  san: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const buildSystemPrompt = () => {
  const projectList = config.projects
    .map(
      (p, i) =>
        `${i + 1}. ${p.title} (${p.category})\n   Description: ${p.description}\n   Technologies: ${p.technologies}`
    )
    .join("\n\n");

  return `You are ${config.developer.fullName}'s AI assistant on his portfolio chess page.
Answer every question helpfully, clearly, and naturally.

About ${config.developer.fullName}:
- ${config.developer.title} from ${config.social.location}
- ${config.developer.description}
- Email: ${config.contact.email}
- GitHub: ${config.contact.github}

IMPORTANT — Only discuss these CURRENT portfolio projects (My Works). Do not mention old or removed projects:
${projectList}

When asked about projects, give accurate details from the list above. Be friendly and concise.`;
};

const pickFallbackMove = (fen: string): { from: Square; to: Square } | null => {
  const temp = new Chess(fen);
  const moves = temp.moves({ verbose: true });
  if (!moves.length) return null;
  const captures = moves.filter((m) => m.captured);
  const pool = captures.length ? captures : moves;
  const choice = pool[Math.floor(Math.random() * pool.length)];
  return { from: choice.from as Square, to: choice.to as Square };
};

const Play = () => {
  const [game, setGame] = useState(new Chess());
  const [playerColor, setPlayerColor] = useState<Color>("w");
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<Square[]>([]);
  const [moveHistory, setMoveHistory] = useState<MoveHistory[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [gameStatus, setGameStatus] = useState("Your turn");
  const [engineThinking, setEngineThinking] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [engineFailed, setEngineFailed] = useState(false);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: `Hi! I'm ${config.developer.name}. Ask about my work — NetScope, TNEB Sync, HostelMate, CookWise, and more.`,
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [winEmailSent, setWinEmailSent] = useState(false);

  const redoxchessRef = useRef<RedoxChessEngine | null>(null);
  const engineBusyRef = useRef(false);
  const gameFenRef = useRef(game.fen());
  const playerColorRef = useRef(playerColor);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const winNotifiedRef = useRef(false);

  const aiColor: Color = playerColor === "w" ? "b" : "w";
  const boardFlipped = playerColor === "b";

  const files = boardFlipped
    ? ["h", "g", "f", "e", "d", "c", "b", "a"]
    : ["a", "b", "c", "d", "e", "f", "g", "h"];
  const ranks = boardFlipped
    ? ["1", "2", "3", "4", "5", "6", "7", "8"]
    : ["8", "7", "6", "5", "4", "3", "2", "1"];

  playerColorRef.current = playerColor;

  const updateGameStatus = useCallback(
    (g: Chess, human: Color) => {
      if (g.isCheckmate()) {
        setGameStatus(g.turn() === human ? "Checkmate — you lost" : "Checkmate — you win");
      } else if (g.isDraw()) {
        setGameStatus("Draw");
      } else if (g.isCheck()) {
        setGameStatus(g.turn() === human ? "You are in check" : "DHILIPAN M is in check");
      } else if (g.turn() === human) {
        setGameStatus("Your turn");
      } else {
        setGameStatus("DHILIPAN M is thinking");
      }
    },
    []
  );

  useEffect(() => {
    gameFenRef.current = game.fen();
    updateGameStatus(game, playerColor);
  }, [game, playerColor, updateGameStatus]);

  const notifyWinByEmail = useCallback(async (moves: string) => {
    try {
      await fetch("/api/notify-win", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wonAt: new Date().toISOString(),
          moves,
        }),
      });
      setWinEmailSent(true);
    } catch {
      setWinEmailSent(false);
    }
  }, []);

  useEffect(() => {
    if (!game.isCheckmate()) return;
    const playerWon = game.turn() !== playerColor;
    if (!playerWon || winNotifiedRef.current) return;
    winNotifiedRef.current = true;
    const sanList = moveHistory.map((m) => m.san).join(" ");
    notifyWinByEmail(sanList);
  }, [game, playerColor, moveHistory, notifyWinByEmail]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTyping]);

  useEffect(() => {
    let mounted = true;
    const initEngine = async () => {
      try {
        const engine = new RedoxChessEngine();
        redoxchessRef.current = engine;
        await engine.init();
        if (mounted) {
          setEngineReady(true);
          setEngineFailed(false);
        }
      } catch {
        if (mounted) {
          setEngineFailed(true);
          setEngineReady(true);
        }
      }
    };
    initEngine();
    return () => {
      mounted = false;
      redoxchessRef.current?.quit();
      redoxchessRef.current = null;
    };
  }, []);

  const makeMove = useCallback((from: Square, to: Square) => {
    try {
      const gameCopy = new Chess(gameFenRef.current);
      const move = gameCopy.move({ from, to, promotion: "q" });
      if (!move) return false;

      setMoveHistory((prev) => [
        ...prev,
        {
          from: move.from,
          to: move.to,
          piece: move.piece,
          captured: move.captured,
          san: move.san,
        },
      ]);

      setLastMove({ from, to });
      setGame(gameCopy);
      setSelectedSquare(null);
      setPossibleMoves([]);
      return true;
    } catch {
      setSelectedSquare(null);
      setPossibleMoves([]);
      return false;
    }
  }, []);

  const runAiMove = useCallback(() => {
    const human = playerColorRef.current;
    const ai = human === "w" ? "b" : "w";
    const current = new Chess(gameFenRef.current);

    if (current.isGameOver() || current.turn() !== ai) return;
    if (engineBusyRef.current) return;

    let cancelled = false;
    engineBusyRef.current = true;
    setEngineThinking(true);
    const fenAtStart = current.fen();

    const finish = (from: Square, to: Square) => {
      if (cancelled) return;
      makeMove(from, to);
      setEngineThinking(false);
      engineBusyRef.current = false;
    };

    const useFallback = () => {
      const pick = pickFallbackMove(fenAtStart);
      if (pick) finish(pick.from, pick.to);
      else {
        setEngineThinking(false);
        engineBusyRef.current = false;
      }
    };

    const timeout = window.setTimeout(() => {
      if (!cancelled) useFallback();
    }, 6000);

    const engine = redoxchessRef.current;
    if (engine?.isReady && !engineFailed) {
      engine.setPosition(fenAtStart);
      engine.getBestMove((uci) => {
        window.clearTimeout(timeout);
        if (cancelled) return;
        if (!uci || uci.length < 4 || uci === "(none)") {
          useFallback();
          return;
        }
        finish(uci.substring(0, 2) as Square, uci.substring(2, 4) as Square);
      }, 12);
    } else {
      window.clearTimeout(timeout);
      useFallback();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      engineBusyRef.current = false;
      setEngineThinking(false);
    };
  }, [engineFailed, makeMove]);

  useEffect(() => {
    if (!engineReady) return;
    const current = new Chess(game.fen());
    if (current.isGameOver() || current.turn() !== aiColor) return;
    const cleanup = runAiMove();
    return cleanup;
  }, [game, engineReady, aiColor, runAiMove]);

  const getPieceAt = (square: Square) => game.get(square) || null;

  const handleSquareClick = (square: Square) => {
    if (engineThinking || game.turn() !== playerColor || game.isGameOver()) return;
    const piece = getPieceAt(square);

    if (selectedSquare) {
      if (possibleMoves.includes(square)) {
        makeMove(selectedSquare, square);
      } else if (piece && piece.color === playerColor) {
        setSelectedSquare(square);
        setPossibleMoves(
          game.moves({ square, verbose: true }).map((m) => m.to as Square)
        );
      } else {
        setSelectedSquare(null);
        setPossibleMoves([]);
      }
    } else if (piece && piece.color === playerColor) {
      setSelectedSquare(square);
      setPossibleMoves(
        game.moves({ square, verbose: true }).map((m) => m.to as Square)
      );
    }
  };

  const startNewGame = useCallback((color: Color) => {
    engineBusyRef.current = false;
    setEngineThinking(false);
    winNotifiedRef.current = false;
    setWinEmailSent(false);
    setPlayerColor(color);
    playerColorRef.current = color;
    setGame(new Chess());
    setSelectedSquare(null);
    setPossibleMoves([]);
    setMoveHistory([]);
    setLastMove(null);
    setGameStatus(color === "w" ? "Your turn" : "DHILIPAN M is thinking");
  }, []);

  const resetGame = () => startNewGame(playerColor);

  const switchSides = () => {
    const next: Color = playerColor === "w" ? "b" : "w";
    startNewGame(next);
  };

  const sendMessage = async () => {
    const text = chatInput.trim();
    if (!text || isTyping) return;

    const userMessage: ChatMessage = { role: "user", content: text };
    const nextMessages = [...chatMessages, userMessage];
    setChatMessages(nextMessages);
    setChatInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: buildSystemPrompt() },
            ...nextMessages.map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.details || "Request failed");
      }

      const reply = data.choices?.[0]?.message?.content;
      if (!reply) throw new Error("Empty response");

      setChatMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Error";
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Could not reply. ${msg}` },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const renderPiece = (piece: { type: PieceSymbol; color: Color } | null) => {
    if (!piece) return null;
    const key = `${piece.color}${piece.type.toUpperCase()}`;
    const svg = PIECES[key];
    if (!svg) return null;
    return <div className="chess-piece" dangerouslySetInnerHTML={{ __html: svg }} />;
  };

  const isSquareLight = (file: string, rank: string) => {
    const fileIndex = "abcdefgh".indexOf(file);
    const rankIndex = parseInt(rank, 10) - 1;
    return (fileIndex + rankIndex) % 2 === 1;
  };

  const formatMoves = () => {
    const rows: { num: number; white: string; black: string }[] = [];
    for (let i = 0; i < moveHistory.length; i += 2) {
      rows.push({
        num: Math.floor(i / 2) + 1,
        white: moveHistory[i]?.san || "",
        black: moveHistory[i + 1]?.san || "",
      });
    }
    return rows;
  };

  return (
    <div className="play-page">
      <header className="play-topbar">
        <Link to="/" className="back-button" data-cursor="disable">
          ← Home
        </Link>
        <div className="play-title-block">
          <h1 className="play-title">
            PLAY WITH <span>DHILIPAN M</span>
          </h1>
          <p className="play-subtitle">IF U WIN FREE PROJECTS AND WEBSITE</p>
        </div>
        <button
          type="button"
          className="header-action-btn"
          onClick={switchSides}
          title={`Play as ${playerColor === "w" ? "Black" : "White"}`}
          data-cursor="disable"
        >
          ›
        </button>
      </header>

      <div className="chess-container">
        <aside className="chat-panel">
          <div className="chat-header">
            <span className="chat-title">Talk with me</span>
          </div>
          <div className="chat-messages">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`chat-message ${msg.role}`}>
                <div className="message-content">{msg.content}</div>
              </div>
            ))}
            {isTyping && (
              <div className="chat-message assistant">
                <div className="message-content typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="chat-input-area">
            <input
              type="text"
              className="chat-input"
              placeholder="Message…"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isTyping}
              data-cursor="disable"
            />
            <button
              type="button"
              className="chat-send-btn"
              onClick={sendMessage}
              disabled={isTyping || !chatInput.trim()}
              data-cursor="disable"
            >
              ➤
            </button>
          </div>
        </aside>

        <section className="chess-board-section">
          <div className="player-bar opponent-bar">
            <div className="player-info">
              <div className="player-avatar player-avatar--img">
                <img src="/images/mypic.jpeg" alt="DHILIPAN M" />
              </div>
              <div className="player-details">
                <span className="player-name">
                  DHILIPAN M ({aiColor === "w" ? "WHITE" : "BLACK"})
                </span>
                <span className="player-meta">
                  3640{engineThinking ? " · …" : ""}
                </span>
              </div>
            </div>
          </div>

          <div className={`chess-board-wrapper ${game.isGameOver() ? "board-game-over" : ""}`}>
            <div className="chess-board">
              {ranks.map((rank) =>
                files.map((file) => {
                  const square = `${file}${rank}` as Square;
                  const piece = getPieceAt(square);
                  const isLight = isSquareLight(file, rank);
                  const isSelected = selectedSquare === square;
                  const isPossibleMove = possibleMoves.includes(square);
                  const isLastMove =
                    lastMove &&
                    (lastMove.from === square || lastMove.to === square);
                  const isCheck =
                    game.isCheck() &&
                    piece?.type === "k" &&
                    piece?.color === game.turn();

                  return (
                    <div
                      key={square}
                      className={`chess-square ${isLight ? "light" : "dark"}
                        ${isSelected ? "selected" : ""}
                        ${isLastMove ? "last-move" : ""}
                        ${isCheck ? "in-check" : ""}`}
                      onClick={() => handleSquareClick(square)}
                      data-cursor="disable"
                    >
                      {file === (boardFlipped ? "h" : "a") && (
                        <span className="coord-rank">{rank}</span>
                      )}
                      {rank === (boardFlipped ? "8" : "1") && (
                        <span className="coord-file">{file}</span>
                      )}
                      {renderPiece(piece)}
                      {isPossibleMove && (
                        <div className={`move-indicator ${piece ? "capture" : ""}`} />
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {game.isCheckmate() && (
              <div className="game-end-overlay">
                <div className="game-end-card">
                  {game.turn() === playerColor ? (
                    <>
                      <h2>Checkmate</h2>
                      <p>You lost. Try again!</p>
                    </>
                  ) : (
                    <>
                      <h2>You win!</h2>
                      <p className="win-prize">
                        Beat DHILIPAN M — claim your free website &amp; project build.
                      </p>
                      <p className="win-contact">
                        Contact: {config.contact.email}
                        {winEmailSent && (
                          <span className="win-sent"> · Win reported by email</span>
                        )}
                      </p>
                    </>
                  )}
                  <button type="button" className="game-end-btn" onClick={resetGame} data-cursor="disable">
                    New game
                  </button>
                </div>
              </div>
            )}

            {game.isGameOver() && !game.isCheckmate() && (
              <div className="game-end-overlay">
                <div className="game-end-card">
                  <h2>{gameStatus}</h2>
                  <button type="button" className="game-end-btn" onClick={resetGame} data-cursor="disable">
                    New game
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="player-bar you-bar">
            <div className="player-info">
              <div className="player-avatar you-avatar">♟</div>
              <div className="player-details">
                <span className="player-name">
                  You ({playerColor === "w" ? "WHITE" : "BLACK"})
                </span>
              </div>
            </div>
          </div>
        </section>

        <aside className="chess-side-panel">
          <div className="move-history">
            <div className="move-history-header">MOVES</div>
            <div className="game-status-inline">
              <span className={game.isCheck() ? "check" : ""}>{gameStatus}</span>
            </div>
            <div className="move-history-list">
              {formatMoves().map((row) => (
                <div key={row.num} className="move-row">
                  <span className="move-num">{row.num}.</span>
                  <span>{row.white}</span>
                  <span>{row.black || "…"}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="game-controls">
            <button type="button" onClick={resetGame} className="control-btn control-btn--primary" data-cursor="disable">
              New game
            </button>
            <button type="button" onClick={switchSides} className="control-btn control-btn--ghost" data-cursor="disable">
              Play as {playerColor === "w" ? "Black" : "White"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Play;
