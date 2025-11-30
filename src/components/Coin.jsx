import './Coin.css'

const Coin = ({ type }) => {
    return (
        <div className={`coin ${type.toLowerCase()}`}>
            <div className="coin-inner"></div>
        </div>
    )
}

export default Coin
