import React, { useState } from "react";
import { LADDERS, SNAKES } from "../utils/helpers";

const usePlayer = () => {
  const [playerPos, setPlayerPos] = useState([1, 1]); // two players
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [message, setMessage] = useState("");

  //   function rollDice(roll) {
  //     setMessage(`Player ${currentPlayer + 1} rolled ${roll}`);
  //     let newPos = [...playerPos];
  //     let nextSquare = newPos[currentPlayer] + roll;

  //     if (nextSquare > 100) nextSquare = 100; // stay at 100
  //     if (LADDERS[nextSquare]) nextSquare = LADDERS[nextSquare];
  //     if (SNAKES[nextSquare]) nextSquare = SNAKES[nextSquare];

  //     newPos[currentPlayer] = nextSquare;
  //     setPlayerPos(newPos);

  //     if (nextSquare === 100) {
  //       alert(`Player ${currentPlayer + 1} wins!`);
  //       return;
  //     }

  //     setCurrentPlayer((currentPlayer + 1) % playerPos.length);
  //   }

  function rollDice(roll, setWinner, setDisable) {
    setDisable(true);
    setMessage(`Player ${currentPlayer + 1} rolled ${roll}`);
    let newPos = [...playerPos];
    let startSquare = newPos[currentPlayer];
    let intermediateSquare = startSquare;
    let endSquare = startSquare + roll;

    if (endSquare > 100) endSquare = 100;

    // Animate step by step to the rolled number
    let step = 1;
    const stepInterval = setInterval(() => {
      intermediateSquare += 1;
      newPos = [...playerPos];
      newPos[currentPlayer] = intermediateSquare;
      setPlayerPos(newPos);

      if (intermediateSquare >= endSquare) {
        clearInterval(stepInterval);

        // After reaching the rolled square, handle ladders/snakes
        let nextSquare = endSquare;

        if (LADDERS[nextSquare]) {
          // animate ladder jump
          setMessage(`Player ${currentPlayer + 1} climbed a ladder!`);
          animateJump(currentPlayer, nextSquare, LADDERS[nextSquare]);
          nextSquare = LADDERS[nextSquare];
        } else if (SNAKES[nextSquare]) {
          // animate snake slide
          setMessage(`Player ${currentPlayer + 1} stepped on a snake`);
          animateJump(currentPlayer, nextSquare, SNAKES[nextSquare]);
          nextSquare = SNAKES[nextSquare];
        } else {
          finalizeTurn(nextSquare);
        }
      }
    }, 300); // 300ms per square movement

    function animateJump(playerIndex, fromSquare, toSquare) {
      // Quick pause at fromSquare then jump to toSquare
      setTimeout(() => {
        let jumpPos = [...playerPos];
        jumpPos[playerIndex] = toSquare;
        setPlayerPos(jumpPos);
        finalizeTurn(toSquare);
      }, 400); // delay before jump
    }

    function finalizeTurn(square) {
      if (square === 100) {
        setWinner(currentPlayer);
        // alert(`Player ${currentPlayer + 1} wins!`);
        return;
      }
      setCurrentPlayer((currentPlayer + 1) % playerPos.length);
      setDisable(false);
    }
  }

  return {
    playerPos,
    setPlayerPos,
    currentPlayer,
    rollDice,
    message,
    setMessage,
  };
};

export default usePlayer;
