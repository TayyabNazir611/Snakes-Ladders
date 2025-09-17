import React, { useEffect, useState } from 'react'
import usePlayer from '../hooks/player';
import "./Board.css";
import { LADDERS, PLAYERCOLORS, SNAKES } from '../utils/helpers';
import { motion } from "framer-motion";
import "./Dice.css";
import Modal from './Modal';

const pipPositions = {
    1: [[1, 1]],
    2: [[0, 0], [2, 2]],
    3: [[0, 0], [1, 1], [2, 2]],
    4: [[0, 0], [0, 2], [2, 0], [2, 2]],
    5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
    6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

function Dice({ value, rolling }) {
    const pips = pipPositions[value] || [];

    return (
        <div className={`dice ${rolling ? "rolling" : ""}`}>
            {pips.map(([row, col], i) => (
                <span
                    key={i}
                    className="pip"
                    style={{
                        gridRow: row + 1,
                        gridColumn: col + 1,
                    }}
                />
            ))}
        </div>
    );
}


function PlayerToken({ color }) {
    return (
        <motion.div
            layout  // this tells framer-motion to animate position changes
            style={{
                position: "relative",
                width: 18,
                height: 18,
                borderRadius: "50%",
                backgroundColor: color,
                border: "2px solid #fff",
                margin: "1px",
            }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
        />
    );
}

const Board = () => {
    const { rollDice, message, playerPos, setPlayerPos, setMessage, currentPlayer } = usePlayer();
    const [diceValue, setDiceValue] = React.useState(1);
    const [rolling, setRolling] = React.useState(false);


    const [winner, setWinner] = useState(null);
    const [boardLoaded, setBoardLoaded] = useState(true);
    const [selectedPlayers, setSelectPlayers] = useState(2);
    const [disable, setDisable] = useState(false);

    // utils/boardHelpers.js
    function squareToCoords(squareNumber, squareSize = 80) {
        const rowFromBottom = Math.floor((squareNumber - 1) / 10);
        const colInRow = (squareNumber - 1) % 10;

        let colIdx;
        if (rowFromBottom % 2 === 0) {
            colIdx = colInRow;
        } else {
            colIdx = 9 - colInRow;
        }

        // row index from top:
        const rowFromTop = 9 - rowFromBottom;

        return {
            x: colIdx * squareSize + squareSize / 2,
            y: rowFromTop * squareSize + squareSize / 2,
        };
    }

    function createWavyPath(x1, y1, x2, y2, segments = 6, amplitude = 15) {
        // break the line into segments
        const dx = (x2 - x1) / segments;
        const dy = (y2 - y1) / segments;
        const path = [`M ${x1} ${y1}`];

        for (let i = 1; i <= segments; i++) {
            const px = x1 + dx * i;
            const py = y1 + dy * i;
            // alternate the wave above/below the line
            const offsetX = -dy;
            const offsetY = dx;
            const norm = Math.sqrt(offsetX * offsetX + offsetY * offsetY);
            const nx = (offsetX / norm) * amplitude * (i % 2 === 0 ? 1 : -1);
            const ny = (offsetY / norm) * amplitude * (i % 2 === 0 ? 1 : -1);
            // create control point a bit before target point
            const cx = x1 + dx * (i - 0.5) + nx;
            const cy = y1 + dy * (i - 0.5) + ny;

            // use quadratic curve to next point
            path.push(`Q ${cx} ${cy} ${px} ${py}`);
        }
        return path.join(" ");
    }

    const handleRoll = () => {
        setRolling(true);
        // simulate rolling time
        setTimeout(() => {
            const result = Math.ceil(Math.random() * 6); // your dice roll logic
            setDiceValue(result);
            setRolling(false);
            rollDice(result, setWinner, setDisable); // pass value to your hook
        }, 1000); // 1 second roll
    };


    return (
        <div className='mainScreen'>
            <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                alignItems: "center",
                justifyContent: "space-between",
                height: "80vh"
            }}>
                <h1 className='pirata-one-regular'>Snakes & Ladders</h1>
                <div className='messages'>
                    <p>{message}</p>
                    <div className='notes'>
                        <p>Refreshing the Page will reset the game progress and the game would restart</p>
                        <p>This game is under development and will have some bugs</p>
                    </div>
                </div>

                <span style={{ display: "flex", flexDirection: "column", gap: "12px", alignItems: "center" }}>
                    <Dice value={diceValue} rolling={rolling} />
                    <button onClick={handleRoll} disabled={rolling || disable}>Roll Dice</button>
                    <p>Player {currentPlayer+1} turn</p>
                </span>
            </div>

            {/* <div className="board">
                {Array.from({ length: 10 }, (_, rowIdx) => {
                    // row index 0 = top row, row index 9 = bottom row
                    return Array.from({ length: 10 }, (_, colIdx) => {
                        // Calculate square number based on zigzag layout:
                        const rowFromBottom = 9 - rowIdx; // row 9 = bottom row (index 0)
                        let square;
                        if (rowFromBottom % 2 === 0) {
                            // even row from bottom → left to right
                            square = rowFromBottom * 10 + colIdx + 1;
                        } else {
                            // odd row from bottom → right to left
                            square = rowFromBottom * 10 + (10 - colIdx);
                        }

                        const playersHere = playerPos
                            .map((p, idx) => (p === square ? idx : null))
                            .filter((p) => p !== null);

                        return (
                            <div key={square} className="square">
                                <span style={{ fontSize: 10 }}>{square}</span>
                                {LADDERS[square] && (
                                    <span
                                        style={{
                                            // position: "absolute",
                                            // top: "2px",
                                            // right: "2px",
                                            fontSize: "14px",
                                        }}
                                    >
                                        🪜
                                    </span>
                                )}

                                {SNAKES[square] && (
                                    <span
                                        style={{
                                            // position: "absolute",
                                            // top: "2px",
                                            // right: "2px",
                                            fontSize: "14px",
                                        }}
                                    >
                                        🐍
                                    </span>
                                )}
                                <div style={{ display: "flex", gap: "2px", flexWrap: "wrap" }}>
                                    {playersHere.map((pIdx) => (
                                        <PlayerToken key={pIdx} color={PLAYERCOLORS[pIdx]} />
                                    ))}
                                </div>
                            </div>
                        );
                    });
                })}
            </div> */}

            <div className="boardWrapper" style={{ position: "relative", width: 800, height: 800 }}>
                {/* SVG overlay */}
                <svg
                    width="800"
                    height="800"
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        pointerEvents: "none",
                    }}
                >
                    {/* ladders */}
                    {Object.entries(LADDERS).map(([start, end], idx) => {
                        const from = squareToCoords(Number(start));
                        const to = squareToCoords(Number(end));
                        return (
                            <line
                                key={`ladder-${idx}`}
                                x1={from.x}
                                y1={from.y}
                                x2={to.x}
                                y2={to.y}
                                stroke="#2F306144"
                                strokeWidth="16"
                                strokeDasharray="6,6"
                            />
                        );
                    })}

                    {/* snakes */}
                    {Object.entries(SNAKES).map(([start, end], idx) => {
                        const from = squareToCoords(Number(start));
                        const to = squareToCoords(Number(end));
                        const d = createWavyPath(from.x, from.y, to.x, to.y, 6, 15);

                        return (
                            <path
                                key={`snake-${idx}`}
                                d={d}
                                fill="none"
                                stroke="#F45D01"
                                strokeWidth="10"
                                strokeLinecap='round'
                            />
                        );
                    })}

                </svg>

                {/* your board grid */}
                <div className="board">
                    {Array.from({ length: 10 }, (_, rowIdx) => {
                        return Array.from({ length: 10 }, (_, colIdx) => {
                            const rowFromBottom = 9 - rowIdx;
                            let square;
                            if (rowFromBottom % 2 === 0) {
                                square = rowFromBottom * 10 + colIdx + 1;
                            } else {
                                square = rowFromBottom * 10 + (10 - colIdx);
                            }

                            const playersHere = playerPos
                                .map((p, idx) => (p === square ? idx : null))
                                .filter((p) => p !== null);

                            // setNewPos(square);

                            return (
                                <div key={square} className="square">
                                    <span style={{ fontSize: 10 }}>{square}</span>
                                    <div
                                        style={{
                                            display: "flex",
                                            gap: "2px",
                                            flexWrap: "wrap",
                                            marginTop: "10px",
                                        }}
                                    >
                                        {playersHere.map((pIdx) => (
                                            <PlayerToken key={pIdx} color={PLAYERCOLORS[pIdx]} />
                                        ))}
                                    </div>
                                </div>
                            );
                        });
                    })}
                </div>
            </div>
            <Modal isOpen={boardLoaded} onClose={() => setBoardLoaded(false)}>
                <h2 style={{ color: "#343434" }}>Select number of players</h2>
                <select onChange={(e) => setSelectPlayers(e.target.value)} style={{
                    padding: "12px 16px",
                    border: "1px solid #343434",
                    borderRadius: "8px",
                    background: "white",
                    width: "100%",
                    color: "#343434",
                    outline: "none"
                }}>
                    <option value={2}>2 Players</option>
                    <option value={3}>3 Players</option>
                    <option value={4}>4 Players</option>
                </select>

                <button
                    style={{
                        width: "80%",
                        marginTop: "10px"
                    }}
                    onClick={() => {
                        // optional: reset your game state here
                        if (selectedPlayers == 4)
                            setPlayerPos([1, 1, 1, 1])
                        else if (selectedPlayers == 3)
                            setPlayerPos([1, 1, 1])
                        else
                            setPlayerPos([1, 1])
                        setBoardLoaded(false);
                    }}
                >
                    OK
                </button>
            </Modal>
            <Modal isOpen={winner !== null} onClose={() => setWinner(null)}>
                <h2 style={{
                    color: PLAYERCOLORS[winner]
                }}>🎉<br /> Player {winner + 1} Wins!</h2>
                <p style={{ color: 'gray' }}>They reached the top!</p>

                <button
                    onClick={() => {
                        // optional: reset your game state here
                        setWinner(null);
                        setPlayerPos([]);
                        setMessage("");
                    }}
                >
                    Close
                </button>
            </Modal>
        </div>
    )
}

export default Board