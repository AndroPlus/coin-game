import './GameModeSelection.css'
import { useLanguage } from '../context/LanguageContext'

const GameModeSelection = ({ onSelectMode }) => {
    const { t } = useLanguage()

    return (
        <div className="mode-selection-container">
            <h2 className="mode-title">{t('selectGameMode') || 'Select Game Mode'}</h2>
            <div className="mode-options">
                <button
                    className="mode-btn local-mode"
                    onClick={() => onSelectMode('local')}
                >
                    <div className="mode-icon">🏠</div>
                    <div className="mode-name">{t('localMode') || 'Local Game'}</div>
                    <div className="mode-desc">{t('localModeDesc') || 'Play on the same device'}</div>
                </button>

                <button
                    className="mode-btn online-mode"
                    onClick={() => onSelectMode('online')}
                >
                    <div className="mode-icon">🌐</div>
                    <div className="mode-name">{t('onlineMode') || 'Online Game'}</div>
                    <div className="mode-desc">{t('onlineModeDesc') || 'Play with remote players'}</div>
                </button>
            </div>
        </div>
    )
}

export default GameModeSelection
