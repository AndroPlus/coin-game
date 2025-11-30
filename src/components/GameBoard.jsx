import './GameBoard.css'
import Coin from './Coin'

const GameBoard = ({ board, onCellClick, winningLine }) => {
    return (
        <div className="board-wrapper">
            <div className="board-background">
                {/* Visual lines connecting corners and sides */}
                <svg viewBox="0 0 300 300" className="board-lines">
                    {/* Diagonals */}
                    <line x1="0" y1="0" x2="300" y2="300" className="grid-line diagonal" />
                    <line x1="300" y1="0" x2="0" y2="300" className="grid-line diagonal" />

                    {/* Verticals */}
                    <line x1="50" y1="0" x2="50" y2="300" className="grid-line" />
                    <line x1="150" y1="0" x2="150" y2="300" className="grid-line center" />
                    <line x1="250" y1="0" x2="250" y2="300" className="grid-line" />

                    {/* Horizontals */}
                    <line x1="0" y1="50" x2="300" y2="50" className="grid-line" />
                    <line x1="0" y1="150" x2="300" y2="150" className="grid-line center" />
                    <line x1="0" y1="250" x2="300" y2="250" className="grid-line" />

                    {/* Border */}
                    <rect x="2" y="2" width="296" height="296" className="board-border" />
                </svg>
            </div>

            <div className="board-grid">
                {board.map((cell, index) => {
                    const isWinningCell = winningLine?.includes(index)
                    return (
                        <button
                            key={index}
                            className={`cell ${isWinningCell ? 'winning' : ''}`}
                            onClick={() => onCellClick(index)}
                            disabled={cell !== null}
                        >
                            {cell && <Coin type={cell} />}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

export default GameBoard
