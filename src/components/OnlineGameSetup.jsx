import { useState } from 'react'
import './OnlineGameSetup.css'
import { useLanguage } from '../context/LanguageContext'
import { useSocket } from '../context/SocketContext'

const OnlineGameSetup = ({ onGameReady, onBack }) => {
    const { t } = useLanguage()
    const { socket, connected } = useSocket()
    const [mode, setMode] = useState('menu') // 'menu', 'create', 'join', 'waiting'
    const [roomCode, setRoomCode] = useState('')
    const [joinCode, setJoinCode] = useState('')
    const [playerData, setPlayerData] = useState({ name: '', avatar: 'male', age: '' })
    const [error, setError] = useState('')
    const [playerKey, setPlayerKey] = useState(null)

    const handleCreateRoom = () => {
        if (!playerData.name.trim()) {
            setError(t('errorNameRequired') || 'Name is required!')
            return
        }
        if (!playerData.age || parseInt(playerData.age) < 5) {
            setError(t('errorAgeMinimum') || 'Must be at least 5 years old')
            return
        }

        socket.emit('createRoom', playerData)

        socket.once('roomCreated', ({ roomCode, playerKey: key, room }) => {
            setRoomCode(roomCode)
            setPlayerKey(key)
            setMode('waiting')
            setError('')
        })

        socket.once('error', ({ message }) => {
            setError(message)
        })
    }

    const handleJoinRoom = () => {
        if (!playerData.name.trim()) {
            setError(t('errorNameRequired') || 'Name is required!')
            return
        }
        if (!playerData.age || parseInt(playerData.age) < 5) {
            setError(t('errorAgeMinimum') || 'Must be at least 5 years old')
            return
        }
        if (!joinCode.trim()) {
            setError('Please enter a room code')
            return
        }

        socket.emit('joinRoom', { roomCode: joinCode.toUpperCase(), playerData })

        socket.once('gameStart', ({ room }) => {
            setError('')
            onGameReady({ room, playerKey: 'P2', roomCode: joinCode.toUpperCase() })
        })

        socket.once('error', ({ message }) => {
            setError(message)
        })
    }

    // Listen for game start when waiting
    if (mode === 'waiting' && socket) {
        socket.once('gameStart', ({ room }) => {
            onGameReady({ room, playerKey, roomCode })
        })
    }

    const copyRoomCode = () => {
        navigator.clipboard.writeText(roomCode)
        alert('Room code copied to clipboard!')
    }

    if (!connected) {
        return (
            <div className="online-setup-container">
                <div className="connection-error">
                    <div className="error-icon">⚠️</div>
                    <h2>Connecting to server...</h2>
                    <p>Please wait while we establish connection</p>
                </div>
            </div>
        )
    }

    if (mode === 'waiting') {
        return (
            <div className="online-setup-container">
                <div className="waiting-room">
                    <h2>Waiting for Opponent...</h2>
                    <div className="room-code-display">
                        <div className="code-label">Room Code:</div>
                        <div className="code-value">{roomCode}</div>
                        <button className="copy-btn" onClick={copyRoomCode}>
                            📋 Copy Code
                        </button>
                    </div>
                    <div className="waiting-animation">
                        <div className="spinner"></div>
                        <p>Share this code with your friend to join!</p>
                    </div>
                    <button className="back-btn" onClick={onBack}>
                        ← Back to Menu
                    </button>
                </div>
            </div>
        )
    }

    if (mode === 'create' || mode === 'join') {
        return (
            <div className="online-setup-container">
                <h2>{mode === 'create' ? 'Create Game Room' : 'Join Game Room'}</h2>

                <div className="player-form">
                    <div className="input-group">
                        <label>{t('name')}:</label>
                        <input
                            type="text"
                            value={playerData.name}
                            onChange={(e) => setPlayerData({ ...playerData, name: e.target.value })}
                            placeholder={t('enterName')}
                        />
                    </div>

                    <div className="input-group">
                        <label>{t('age')}:</label>
                        <input
                            type="number"
                            value={playerData.age}
                            onChange={(e) => setPlayerData({ ...playerData, age: e.target.value })}
                            placeholder={t('age')}
                            min="1"
                        />
                    </div>

                    <div className="input-group">
                        <label>{t('avatar')}:</label>
                        <div className="avatar-options">
                            <label className={`avatar-option ${playerData.avatar === 'male' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    value="male"
                                    checked={playerData.avatar === 'male'}
                                    onChange={(e) => setPlayerData({ ...playerData, avatar: e.target.value })}
                                />
                                👨 {t('male')}
                            </label>
                            <label className={`avatar-option ${playerData.avatar === 'female' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    value="female"
                                    checked={playerData.avatar === 'female'}
                                    onChange={(e) => setPlayerData({ ...playerData, avatar: e.target.value })}
                                />
                                👩 {t('female')}
                            </label>
                        </div>
                    </div>

                    {mode === 'join' && (
                        <div className="input-group">
                            <label>Room Code:</label>
                            <input
                                type="text"
                                value={joinCode}
                                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                                placeholder="Enter 6-digit code"
                                maxLength="6"
                                style={{ textTransform: 'uppercase' }}
                            />
                        </div>
                    )}

                    {error && <div className="error-message">{error}</div>}

                    <div className="button-group">
                        <button className="action-btn" onClick={mode === 'create' ? handleCreateRoom : handleJoinRoom}>
                            {mode === 'create' ? '🎮 Create Room' : '🚪 Join Room'}
                        </button>
                        <button className="back-btn" onClick={() => setMode('menu')}>
                            ← Back
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="online-setup-container">
            <h2>Online Multiplayer</h2>
            <div className="setup-options">
                <button className="setup-btn create-btn" onClick={() => setMode('create')}>
                    <div className="btn-icon">➕</div>
                    <div className="btn-text">Create Room</div>
                    <div className="btn-desc">Start a new game</div>
                </button>

                <button className="setup-btn join-btn" onClick={() => setMode('join')}>
                    <div className="btn-icon">🔗</div>
                    <div className="btn-text">Join Room</div>
                    <div className="btn-desc">Enter a room code</div>
                </button>
            </div>

            <button className="back-btn" onClick={onBack}>
                ← Back to Mode Selection
            </button>
        </div>
    )
}

export default OnlineGameSetup
