import React, { useState } from 'react';
import axios from 'axios';
import './WithdrawTRX.css';
function WithdrawTRX() {
    const [trc20Address, setTrc20Address] = useState('');
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const handleWithdraw = () => {
        if (!trc20Address || !withdrawAmount) {
            alert('Please enter both TRC20 address and amount to withdraw.');
            return;
        }
        // Make the request to the backend for withdrawal
        const token = localStorage.getItem('token');
        axios.post('http://localhost:3000/withdraw', { address: trc20Address, amount: withdrawAmount }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(response => {
                if(response.status ===200){
                    alert('withdrawal success')
                }
                setTrc20Address('');
                setWithdrawAmount('');
            })
            .catch(error => {
                console.error("Error with withdrawal:", error);
                alert('Withdrawal failed. Please try again.');
            });
    };
    return (
        <div className="withdraw-trx-container">
            <h2>Withdraw TRX</h2>
            <div className="input-group">
                <label>TRC20 Address:</label>
                <input
                    type="text"
                    value={trc20Address}
                    onChange={(e) => setTrc20Address(e.target.value)}
                    placeholder="Enter your TRC20 address"
                />
            </div>
            <div className="input-group">
                <label>Amount to Withdraw:</label>
                <input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="Enter amount"
                />
            </div>
            <button onClick={handleWithdraw} className="withdraw-button">Withdraw</button>
        </div>
    );
}
export default WithdrawTRX;
