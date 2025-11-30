import { useState, useEffect } from 'react'
import './App.css'
import GameBoard from './components/GameBoard'
import GameInfo from './components/GameInfo'
import PlayerRegistration from './components/PlayerRegistration'
import GameModeSelection from './components/GameModeSelection'
import OnlineGameSetup from './components/OnlineGameSetup'
import LanguageToggle from './components/LanguageToggle'
import { LanguageProvider, useLanguage } from './context/LanguageContext'
import { SocketProvider, useSocket } from './context/SocketContext'

const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Horizontal
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Vertical
  [0, 4, 8], [2, 4, 6]             // Diagonal
]

function GameContent() {
  const { t } = useLanguage()
  const { socket } = useSocket()

  // Game flow states
  const [gameMode, setGameMode] = useState(null) // null, 'local', 'online'
  const [gameStage, setGameStage] = useState('modeSelection') // 'modeSelection', 'onlineSetup', 'registration', 'playing'

  // Game state
  const [players, setPlayers] = useState([])
  const [board, setBoard] = useState(Array(9).fill(null))
  const [isPlayerOneTurn, setIsPlayerOneTurn] = useState(true)
  const [winner, setWinner] = useState(null)
  const [winningLine, setWinningLine] = useState(null)

  // Online game state
  const [roomCode, setRoomCode] = useState(null)
  const [playerKey, setPlayerKey] = useState(null) // 'P1' or 'P2'
  const [isMyTurn, setIsMyTurn] = useState(false)

  // Handle mode selection
  const handleModeSelection = (mode) => {
    setGameMode(mode)
    if (mode === 'local') {
      setGameStage('registration')
    } else if (mode === 'online') {
      setGameStage('onlineSetup')
    }
  }

  // Handle local game start
  const handleStartLocalGame = (registeredPlayers) => {
    setPlayers(registeredPlayers.map(p => ({ ...p, score: 0 })))
    setGameStage('playing')
  }

  // Handle online game ready
  const handleOnlineGameReady = ({ room, playerKey: key, roomCode: code }) => {
    setRoomCode(code)
    setPlayerKey(key)
    setPlayers(room.players)
    setBoard(room.board)
    setIsPlayerOneTurn(room.currentTurn === 'P1')
    setIsMyTurn(room.currentTurn === key)
    setGameStage('playing')
  }

  // Handle cell click for local game
  const handleLocalCellClick = (index) => {
    if (board[index] || winner) return

    const newBoard = [...board]
    newBoard[index] = isPlayerOneTurn ? 'P1' : 'P2'
    setBoard(newBoard)

    checkWinner(newBoard, isPlayerOneTurn ? 'P1' : 'P2')
    setIsPlayerOneTurn(!isPlayerOneTurn)
  }

  // Handle cell click for online game
  const handleOnlineCellClick = (index) => {
    if (!isMyTurn || board[index] || winner) return

    // Emit move to server
    socket.emit('makeMove', { roomCode, index })
  }

  // Check winner (local game)
  const checkWinner = (currentBoard, currentPlayerKey) => {
    for (let combo of WINNING_COMBINATIONS) {
      const [a, b, c] = combo
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        setWinner(currentPlayerKey)
        setWinningLine(combo)
        updateScore(currentPlayerKey)
        return
      }
    }

    if (!currentBoard.includes(null)) {
      setWinner('Draw')
    }
  }

  // Update score (local game)
  const updateScore = (winnerKey) => {
    const winnerIndex = winnerKey === 'P1' ? 0 : 1
    const newPlayers = [...players]
    newPlayers[winnerIndex].score += 10
    setPlayers(newPlayers)
  }

  // Reset game
  const resetGame = () => {
    if (gameMode === 'online' && socket) {
      socket.emit('playAgain', { roomCode })
    } else {
      setBoard(Array(9).fill(null))
      setIsPlayerOneTurn(true)
      setWinner(null)
      setWinningLine(null)
    }
  }

  // Back to mode selection
  const backToModeSelection = () => {
    if (gameMode === 'online' && socket && roomCode) {
      socket.emit('leaveRoom', { roomCode })
    }
    setGameMode(null)
    setGameStage('modeSelection')
    setPlayers([])
    setBoard(Array(9).fill(null))
    setIsPlayerOneTurn(true)
    setWinner(null)
    setWinningLine(null)
    setRoomCode(null)
    setPlayerKey(null)
    setIsMyTurn(false)
  }

  // Socket event listeners for online game
  useEffect(() => {
    if (!socket || gameMode !== 'online') return

    // Handle move made by opponent
    socket.on('moveMade', ({ board: newBoard, currentTurn }) => {
      setBoard(newBoard)
      setIsPlayerOneTurn(currentTurn === 'P1')
      setIsMyTurn(currentTurn === playerKey)
    })

    // Handle game over
    socket.on('gameOver', ({ board: newBoard, winner: gameWinner, winningLine: line, players: updatedPlayers }) => {
      setBoard(newBoard)
      setWinner(gameWinner)
      setWinningLine(line)
      setPlayers(updatedPlayers)
    })

    // Handle game reset
    socket.on('gameReset', ({ room }) => {
      setBoard(room.board)
      setIsPlayerOneTurn(true)
      setIsMyTurn(room.currentTurn === playerKey)
      setWinner(null)
      setWinningLine(null)
    })

    // Handle player left
    socket.on('playerLeft', ({ message }) => {
      alert(message)
      backToModeSelection()
    })

    // Handle errors
    socket.on('error', ({ message }) => {
      alert(`Error: ${message}`)
    })

    return () => {
      socket.off('moveMade')
      socket.off('gameOver')
      socket.off('gameReset')
      socket.off('playerLeft')
      socket.off('error')
    }
  }, [socket, gameMode, playerKey, roomCode])

  return (
    <div className="app-container">
      <LanguageToggle />
      <h1 className="game-title">{t('gameTitle')}</h1>

      {gameStage === 'modeSelection' && (
        <GameModeSelection onSelectMode={handleModeSelection} />
      )}

      {gameStage === 'onlineSetup' && (
        <OnlineGameSetup
          onGameReady={handleOnlineGameReady}
          onBack={backToModeSelection}
        />
      )}

      {gameStage === 'registration' && (
        <PlayerRegistration onStartGame={handleStartLocalGame} />
      )}

      {gameStage === 'playing' && (
        <div className="game-layout">
          <GameBoard
            board={board}
            onCellClick={gameMode === 'online' ? handleOnlineCellClick : handleLocalCellClick}
            winningLine={winningLine}
            disabled={gameMode === 'online' && !isMyTurn}
          />
          <GameInfo
            players={players}
            isPlayerOneTurn={isPlayerOneTurn}
            winner={winner}
            onReset={resetGame}
            roomCode={gameMode === 'online' ? roomCode : null}
            playerKey={gameMode === 'online' ? playerKey : null}
            isMyTurn={gameMode === 'online' ? isMyTurn : true}
          />
        </div>
      )}

      {gameStage === 'playing' && (
        <button className="back-to-menu-btn" onClick={backToModeSelection}>
          ← Back to Menu
        </button>
      )}
    </div>
  )
}

function App() {
  return (
    <LanguageProvider>
      <SocketProvider>
        <GameContent />
      </SocketProvider>
    </LanguageProvider>
  )
}

export default App
