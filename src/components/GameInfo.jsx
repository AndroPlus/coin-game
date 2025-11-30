import './GameInfo.css'
import { useLanguage } from '../context/LanguageContext'

const GameInfo = ({ players, isPlayerOneTurn, winner, onReset, roomCode, playerKey, isMyTurn }) => {
    const { t } = useLanguage()
    const currentPlayer = isPlayerOneTurn ? players[0] : players[1]
    const winnerPlayer = winner === 'P1' ? players[0] : (winner === 'P2' ? players[1] : null)

    const copyRoomCode = () => {
        if (roomCode) {
            navigator.clipboard.writeText(roomCode)
            alert('Room code copied!')
        }
    }

    return (
        <div className="game-info">
            {roomCode && (
                <div className="online-info">
                    <div className="room-code-small">
                        <span className="room-label">Room:</span>
                        <span className="room-value">{roomCode}</span>
                        <button className="copy-small-btn" onClick={copyRoomCode}>📋</button>
                    </div>
                    <div className="player-role">
                        You are: <strong>{playerKey === 'P1' ? players[0]?.name : players[1]?.name}</strong>
                    </div>
                </div>
            )}

            <div className="score-board">
                {players.map((p, i) => (
                    <div key={i} className={`player-score ${i === 0 ? 'p1' : 'p2'} ${isPlayerOneTurn && i === (isPlayerOneTurn ? 0 : 1) && !winner ? 'active' : ''}`}>
                        <div className="avatar">{p.avatar === 'male' ? '👨' : '👩'}</div>
                        <div className="name">{p.name}</div>
                        <div className="score">{p.score} {t('points')}</div>
                    </div>
                ))}
            </div>

            <div className="status-divider"></div>

            {!winner ? (
                <div className="turn-indicator">
                    <span className="label">{t('currentTurn')}</span>
                    <div className={`player-badge ${isPlayerOneTurn ? 'p1' : 'p2'}`}>
                        {currentPlayer?.name}
                    </div>
                    {roomCode && (
                        <div className="turn-status">
                            {isMyTurn ? '✅ Your Turn' : '⏳ Waiting...'}
                        </div>
                    )}
                </div>
            ) : (
                <div className="winner-display">
                    {winner === 'Draw' ? (
                        <h2 className="draw-text">{t('draw')}</h2>
                    ) : (
                        <>
                            <h2 className="winner-text">
                                <span className={winner === 'P1' ? 'p1-text' : 'p2-text'}>
                                    {winnerPlayer?.name}
                                </span> {t('wins')}
                            </h2>
                            <div className="reward-msg">
                                {t('pointsCredited')} 🏆
                            </div>
                        </>
                    )}
                    <button className="reset-btn" onClick={onReset}>
                        {t('playAgain')}
                    </button>
                </div>
            )}
        </div>
    )
}

export default GameInfo

