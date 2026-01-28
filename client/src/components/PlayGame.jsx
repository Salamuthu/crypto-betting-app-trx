import { useState, useEffect } from 'react';
import axios from 'axios';
import './PlayGame.css';
import io from 'socket.io-client';

const socket = io('http://localhost:3000');

function PlayGame() {
    const [trxBalance, setTrxBalance] = useState(null);
    const [betChoice, setBetChoice] = useState('');
    const [betAmount, setBetAmount] = useState('');
    const [winningBet, setWinningBet] = useState(null);
    const [countdown, setCountdown] = useState(120);
    const [message, setMessage] = useState('');
    const [animate, setAnimate] = useState(false);
    const [placedBet, setPlacedBet] = useState(null);
    const [placedAmount, setPlacedAmount] = useState(null);

    /* Fetch TRX balance */
    useEffect(() => {
        const token = localStorage.getItem('token');

        axios.get('http://localhost:3000/get-balance', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(res => setTrxBalance(res.data.balance))
            .catch(err => console.error("Error fetching TRX balance:", err));
    }, []);

    const handlePlaceBet = () => {
        if (!betChoice || !betAmount) {
            alert("Please select 'Head' or 'Tail' and enter an amount.");
            return;
        }
        const token = localStorage.getItem('token');
        axios.post('http://localhost:3000/place-bet', {
            choice: betChoice,
            amount: betAmount,
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(() => {
                setPlacedBet(betChoice);
                setPlacedAmount(betAmount);
                setMessage('');
            })
            .catch(err => {
                console.error("Error placing bet:", err);
                alert("Failed to place bet.");
            });
    };

    /* Countdown socket */
    useEffect(() => {
        socket.on('countdown', (data) => {
            setCountdown(data.remainingTime);
        });

        return () => socket.off('countdown');
    }, []);

    /* Fetch winning bet */
    useEffect(() => {
        if (countdown === 0 && placedBet && placedAmount) {
            axios.get('http://localhost:3000/winning-bet')
                .then(res => {
                    const fetchedWinningBet = res.data.winningBet;
                    setWinningBet(fetchedWinningBet);
                    setAnimate(true);

                    if (fetchedWinningBet === placedBet) {
                        setMessage(`You won ${placedAmount} TRX!`);
                    } else {
                        setMessage(`You lost ${placedAmount} TRX. Better luck next time!`);
                    }

                    setTimeout(() => {
                        setPlacedBet(null);
                        setPlacedAmount(null);
                        setAnimate(false);
                    }, 5000);
                })
                .catch(err => {
                    console.error("Error fetching winning bet:", err);
                    setMessage("Failed to fetch winning bet.");
                });
        }
    }, [countdown, placedBet, placedAmount]);

    /* Format countdown */
    const formattedCountdown = `${Math.floor(countdown / 60)}:${String(countdown % 60).padStart(2, '0')}`;

    return (
        <div className="play-game-container">
            <h2>Play Game</h2>

            <div className="trx-balance">
                <strong>TRX Balance:</strong>{' '}
                {trxBalance !== null ? `${trxBalance} TRX` : "Loading..."}
            </div>

            <div className="bet-choice">
                <label>Select your bet:</label>
                <button
                    onClick={() => setBetChoice('Head')}
                    className={betChoice === 'Head' ? 'selected' : ''}
                >
                    Head
                </button>
                <button
                    onClick={() => setBetChoice('Tail')}
                    className={betChoice === 'Tail' ? 'selected' : ''}
                >
                    Tail
                </button>
            </div>

            <div className="bet-amount">
                <label>Amount to bet:</label>
                <input
                    type="number"
                    value={betAmount}
                    onChange={(e) => setBetAmount(e.target.value)}
                    placeholder="Enter amount"
                />
            </div>

            <button onClick={handlePlaceBet} className="place-bet-button">
                Place Bet
            </button>

            {message && (
                <div className={`message ${message.includes('lost') ? 'lost-message' : 'win-message'}`}>
                    {message}
                </div>
            )}

            {placedBet && placedAmount && (
                <div className="selected-bet">
                    <p><strong>Bet Choice:</strong> {placedBet}</p>
                    <p><strong>Bet Amount:</strong> {placedAmount} TRX</p>
                </div>
            )}

            <div className="winning-bet">
                <h3>Winning Bet:</h3>
                <p className={animate ? "pulse-effect" : ""}>
                    {winningBet ? winningBet : "Waiting for result..."}
                </p>
                <p><strong>Next update in:</strong> {formattedCountdown}</p>
            </div>
        </div>
    );
}

export default PlayGame;
