import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

enum Token {
  Empty = " ",
  X = "X",
  O = "O",
}

type Cell = Token;
type Row = [Cell, Cell, Cell];
type Board = [Row, Row, Row];
type PlayerToken = Token.X | Token.O;
type Index = 0 | 1 | 2;

const rl = readline.createInterface({ input, output });

function createBoard(): Board {
  return [
    [Token.Empty, Token.Empty, Token.Empty],
    [Token.Empty, Token.Empty, Token.Empty],
    [Token.Empty, Token.Empty, Token.Empty],
  ];
}

function printBoard(board: Board): void {
  const idx = [0, 1, 2] as const;

  for (const r of idx) {
    console.log(` ${board[r][0]} | ${board[r][1]} | ${board[r][2]} `);
    if (r < 2) {
      console.log("---+---+---");
    }
  }
}

function switchPlayer(player: PlayerToken): PlayerToken {
  return player === Token.X ? Token.O : Token.X;
}

function placeMove(
  board: Board,
  row: Index,
  col: Index,
  player: PlayerToken
): boolean {
  if (board[row][col] !== Token.Empty) {
    return false;
  }

  board[row][col] = player;
  return true;
}

function checkWinner(board: Board): PlayerToken | null {
  const idx = [0, 1, 2] as const;

  // rows
  for (const r of idx) {
    const t = board[r][0];
    if (t !== Token.Empty && t === board[r][1] && t === board[r][2]) {
      return t;
    }
  }

  // columns
  for (const c of idx) {
    const t = board[0][c];
    if (t !== Token.Empty && t === board[1][c] && t === board[2][c]) {
      return t;
    }
  }

  // diagonals
  const center = board[1][1];
  if (
    center !== Token.Empty &&
    ((center === board[0][0] && center === board[2][2]) ||
      (center === board[0][2] && center === board[2][0]))
  ) {
    return center;
  }

  return null;
}

function isDraw(board: Board): boolean {
  return board.every(row => row.every(cell => cell !== Token.Empty));
}

function parseMove(text: string): { row: Index; col: Index } | null {
  const parts = text.trim().split(/\s+/);
  if (parts.length !== 2) return null;

  const row = Number(parts[0]) - 1;
  const col = Number(parts[1]) - 1;

  if (row < 0 || row > 2 || col < 0 || col > 2) return null;

  return {
    row: row as Index,
    col: col as Index,
  };
}

async function gameLoop(): Promise<void> {
  const board = createBoard();
  let current: PlayerToken = Token.X;

  while (true) {
    console.log("");
    printBoard(board);

    const answer = await rl.question(`\n${current}'s move (row col): `);
    const move = parseMove(answer);

    if (!move) {
      console.log("Invalid input. Use: row col (1-3)");
      continue;
    }

    if (!placeMove(board, move.row, move.col, current)) {
      console.log("That spot is already taken.");
      continue;
    }

    const winner = checkWinner(board);
    if (winner) {
      console.log("");
      printBoard(board);
      console.log(`\n${winner} wins!`);
      break;
    }

    if (isDraw(board)) {
      console.log("");
      printBoard(board);
      console.log("\nIt's a draw!");
      break;
    }

    current = switchPlayer(current);
  }

  rl.close();
}

gameLoop();
