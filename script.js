// An easy level Sudoku puzzle
// 0 represents empty cells
const easyPuzzle = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
];

// The active game board state
let currentBoard = [];
const boardEl = document.getElementById('sudoku-board');

/**
 * Validates if placing a 'num' at 'row' and 'col' is valid based on CSP constraints:
 * 1. Must be unique in its row.
 * 2. Must be unique in its column.
 * 3. Must be unique in its 3x3 subgrid.
 */
function isValid(board, row, col, num) {
    // Check row constraint
    for (let i = 0; i < 9; i++) {
        if (board[row][i] === num && i !== col) return false;
    }
    
    // Check column constraint
    for (let i = 0; i < 9; i++) {
        if (board[i][col] === num && i !== row) return false;
    }
    
    // Check 3x3 subgrid constraint
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            const r = startRow + i;
            const c = startCol + j;
            if (board[r][c] === num && (r !== row || c !== col)) return false;
        }
    }
    
    return true;
}

/**
 * Validates the entire board and highlights cells with errors.
 * Returns true if there is at least one error.
 */
function validateAllCells() {
    let hasError = false;
    const inputs = document.querySelectorAll('.cell');
    
    // Reset all errors first
    inputs.forEach(input => input.classList.remove('error'));
    
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const val = currentBoard[r][c];
            if (val !== 0) {
                if (!isValid(currentBoard, r, c, val)) {
                    // Find the corresponding input cell
                    const index = r * 9 + c;
                    inputs[index].classList.add('error');
                    hasError = true;
                }
            }
        }
    }
    return hasError;
}

/**
 * Renders the DOM elements based on `currentBoard`.
 */
function renderBoard() {
    boardEl.innerHTML = '';
    
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.min = 1;
            input.max = 9;
            input.className = 'cell';
            
            const val = currentBoard[r][c];
            
            // If it's part of the original puzzle, make it read-only and styled differently
            if (easyPuzzle[r][c] !== 0) {
                input.value = val;
                input.classList.add('fixed');
                input.readOnly = true;
            } else if (val !== 0) {
                input.value = val;
            }
            
            // Handle user input
            input.addEventListener('input', (e) => {
                let valStr = e.target.value;
                // Keep only the last typed digit (1-9)
                if (valStr.length > 1) valStr = valStr.slice(-1);
                
                const num = parseInt(valStr);
                
                if (isNaN(num) || num < 1 || num > 9) {
                    e.target.value = '';
                    currentBoard[r][c] = 0;
                } else {
                    e.target.value = num;
                    currentBoard[r][c] = num;
                }
                
                // Immediately validate rules and highlight errors
                validateAllCells();
            });
            
            boardEl.appendChild(input);
        }
    }
    validateAllCells();
}

/**
 * Constraint Satisfaction Problem (CSP) Solver for Sudoku
 * Uses Backtracking Algorithm with MRV (Minimum Remaining Values) heuristic.
 */

// Helper to get all valid values for an empty cell
function getPossibleValues(board, row, col) {
    const possible = [];
    for (let num = 1; num <= 9; num++) {
        if (isValid(board, row, col, num)) {
            possible.push(num);
        }
    }
    return possible;
}

// MRV Heuristic: Find the empty cell with the fewest valid options
function findEmptyMRV(board) {
    let minValues = 10;
    let bestCell = null;
    
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === 0) {
                const possible = getPossibleValues(board, r, c);
                // If a cell has no possible values left, it's a dead end
                if (possible.length === 0) return { r, c, possible: [] };
                
                if (possible.length < minValues) {
                    minValues = possible.length;
                    bestCell = { r, c, possible };
                }
            }
        }
    }
    return bestCell; // Returns null if no empty cells are left (board is solved)
}

/**
 * The main recursive Backtracking CSP solver
 */
function solveCSP(board) {
    const cell = findEmptyMRV(board);
    
    // Base Case: If no empty cell is found, the puzzle is solved!
    if (!cell) return true; 
    
    const { r, c, possible } = cell;
    
    // If there is an empty cell but it has NO valid options, we must backtrack
    if (possible.length === 0) return false;

    // Try assigning each valid value
    for (const num of possible) {
        board[r][c] = num; // Assign
        
        // Recursively try to solve the rest of the board
        if (solveCSP(board)) return true;
        
        // If it failed, undo the assignment (Backtrack)
        board[r][c] = 0;
    }
    
    return false; // Triggers backtracking to previous cell
}

// Initializes or resets the game state
function initGame() {
    // Deep copy the original puzzle
    currentBoard = easyPuzzle.map(row => [...row]);
    renderBoard();
}

// Event Listeners for Controls
document.getElementById('reset-btn').addEventListener('click', initGame);

document.getElementById('solve-btn').addEventListener('click', () => {
    // Prevent solving if the user has already input conflicting/invalid numbers
    if (validateAllCells()) {
        alert("Please fix the conflicting numbers highlighted in red before solving, or reset the board.");
        return;
    }
    
    // Clone the board so we don't modify the UI state directly until solved
    const boardCopy = currentBoard.map(row => [...row]);
    
    // Run the CSP Solver
    if (solveCSP(boardCopy)) {
        currentBoard = boardCopy;
        renderBoard(); // Update UI with solution
    } else {
        alert("This puzzle is unsolvable in its current state. Try resetting the board.");
    }
});

// Start the game!
initGame();
