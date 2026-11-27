
export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

export function checkGuess(guess, solutionWord) {
  const result = Array(WORD_LENGTH).fill('absent');
  const remaining = solutionWord.split('');

  // First stage: identify correct letters.
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === solutionWord[i]) {
      result[i] = 'correct';
      remaining[i] = null;
    }
  }

  // Second stage: identify misplaced letters.
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === 'correct') continue;

    const index = remaining.indexOf(guess[i]);

    if (index !== -1) {
      result[i] = 'present';
      remaining[index] = null;
    }
  }

  return result;
}

export function getKeyStatuses(pastGuesses, solutionWord) {
  const keyStatuses = {};

  const priority = {
    absent: 1,
    present: 2,
    correct: 3
  };

  pastGuesses.forEach((guess) => {
    const statuses = checkGuess(guess, solutionWord);

    guess.split('').forEach((letter, i) => {
      const newStatus = statuses[i];
      const oldStatus = keyStatuses[letter];

      if (
        !oldStatus ||
        priority[newStatus] > priority[oldStatus]
      ) {
        keyStatuses[letter] = newStatus;
      }
    });
  });

  return keyStatuses;
}
