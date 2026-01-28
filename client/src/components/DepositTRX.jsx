

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './DepositTRX.css';

function DepositTRX() {
    const [trc20Address, setTrc20Address] = useState('');
    const [message, setMessage] = useState(''); // To display balance update message

    useEffect(() => {
        // Fetch the TRC20 address from the backend
        const token = localStorage.getItem('token');
        axios.get('http://localhost:3000/get-address',  {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(response => {
                setTrc20Address(response.data);
            })
            .catch(error => {
                console.error("Error fetching the TRC20 address:", error);
            });
    }, []);
    // Function to update balance
    const handleUpdateBalance = () => {
        const token = localStorage.getItem('token');
        axios.get('http://localhost:3000/update-balance', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(response => {
                if (response.data > 0) {
                    setMessage(`${response.data} TRX added to your wallet.`);
                }
                else {
                    setMessage('No TRX received yet.');
                }
            })
    };
    return (
        <div className="deposit-trx-container">
            <h2>Deposit TRX</h2>
            <p>Your TRC20 address:</p>
            <div className="trc20-address">
                {trc20Address ? trc20Address : "Loading..."}
            </div>
            {/* Update Balance Button */}
            <button className="update-balance-btn" onClick={handleUpdateBalance}>
                Update Balance
            </button>
            {/* Display the message */}
            {message && <p className="balance-message">{message}</p>}
        </div>
    );
}
export default DepositTRX;