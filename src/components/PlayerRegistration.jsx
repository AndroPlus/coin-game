import { useState } from 'react'
import './PlayerRegistration.css'
import { useLanguage } from '../context/LanguageContext'

const PlayerRegistration = ({ onStartGame }) => {
    const { t } = useLanguage()
    const [players, setPlayers] = useState([
        { name: '', avatar: 'male', age: '' },
        { name: '', avatar: 'female', age: '' }
    ])
    const [error, setError] = useState('')

    const handleInputChange = (index, field, value) => {
        const newPlayers = [...players]
        newPlayers[index][field] = value
        setPlayers(newPlayers)
        setError('')
    }

    const suggestName = (index) => {
        const suggestedNames = t('suggestedNames')
        const randomName = suggestedNames[Math.floor(Math.random() * suggestedNames.length)]
        handleInputChange(index, 'name', randomName)
    }

    const handleSubmit = (e) => {
        e.preventDefault()

        // Validation
        for (let i = 0; i < 2; i++) {
            if (!players[i].name.trim()) {
                setError(`${t('player')} ${i + 1} ${t('errorNameRequired')}`)
                return
            }
            if (!players[i].age || parseInt(players[i].age) < 5) {
                setError(`${t('player')} ${i + 1} ${t('errorAgeMinimum')}`)
                return
            }
        }

        onStartGame(players)
    }

    return (
        <div className="registration-container">
            <h2 className="reg-title">{t('playerRegistration')}</h2>
            <form onSubmit={handleSubmit} className="reg-form">
                {players.map((player, index) => (
                    <div key={index} className="player-input-group">
                        <h3>{t('player')} {index + 1}</h3>

                        <div className="input-row">
                            <label>{t('name')}:</label>
                            <div className="name-input-wrapper">
                                <input
                                    type="text"
                                    value={player.name}
                                    onChange={(e) => handleInputChange(index, 'name', e.target.value)}
                                    placeholder={t('enterName')}
                                />
                                <button type="button" onClick={() => suggestName(index)} className="suggest-btn">
                                    🎲
                                </button>
                            </div>
                        </div>

                        <div className="input-row">
                            <label>{t('age')}:</label>
                            <input
                                type="number"
                                value={player.age}
                                onChange={(e) => handleInputChange(index, 'age', e.target.value)}
                                placeholder={t('age')}
                                min="1"
                            />
                        </div>

                        <div className="input-row">
                            <label>{t('avatar')}:</label>
                            <div className="avatar-select">
                                <label className={`avatar-option ${player.avatar === 'male' ? 'selected' : ''}`}>
                                    <input
                                        type="radio"
                                        name={`avatar-${index}`}
                                        value="male"
                                        checked={player.avatar === 'male'}
                                        onChange={(e) => handleInputChange(index, 'avatar', e.target.value)}
                                    />
                                    👨 {t('male')}
                                </label>
                                <label className={`avatar-option ${player.avatar === 'female' ? 'selected' : ''}`}>
                                    <input
                                        type="radio"
                                        name={`avatar-${index}`}
                                        value="female"
                                        checked={player.avatar === 'female'}
                                        onChange={(e) => handleInputChange(index, 'avatar', e.target.value)}
                                    />
                                    👩 {t('female')}
                                </label>
                            </div>
                        </div>
                    </div>
                ))}

                {error && <div className="error-msg">{error}</div>}

                <button type="submit" className="start-btn">{t('startGame')}</button>
            </form>
        </div>
    )
}

export default PlayerRegistration

