export const LADDERS = { 3: 21, 9: 31, 28: 84, 58: 77, 75: 92, 80: 96 };
export const SNAKES = { 17: 7, 52: 29, 57: 19, 62: 40, 95: 71, 98: 26 };
export const PLAYERCOLORS = ["#ff4757", "#1e90ff", "#2ed573", "#ffa502"];

export function getCoords(square) {
  // zero-based row from top
  const rowFromTop = Math.floor((100 - square) / 10);
  const colFromLeftInRow = (100 - square) % 10;

  // in snakes and ladders, rows alternate direction
  const evenRow = rowFromTop % 2 === 0; // top row even
  const colIndex = evenRow ? colFromLeftInRow : 9 - colFromLeftInRow;

  return {
    left: colIndex * 40,
    top: rowFromTop * 40,
  };
}
