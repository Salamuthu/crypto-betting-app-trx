
import Sidebar from "../components/Sidebar.jsx";
import DepositTRX from "../components/DepositTRX.jsx";
import WithdrawTRX from "../components/WithdrawTRX.jsx";
import PlayGame from "../components/PlayGame.jsx";
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css'

const Dashboard = () => {
    const navigate = useNavigate();
    const [activeComponent, setActiveComponent] = useState('deposit'); // Default component

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        alert('Logged out');
        navigate('/login');
    };
    const renderComponent = () => {
        switch (activeComponent) {
            case 'deposit':
                return <DepositTRX />;
            case 'withdraw':
                return <WithdrawTRX />;
            case 'play':
                return <PlayGame />;
            default:
                return <DepositTRX />;
        }
    };
    return (
        <div className="dashboard-container">
            <Sidebar
                onDeposit={() => setActiveComponent('deposit')}
                onWithdraw={() => setActiveComponent('withdraw')}
                onPlayGame={() => setActiveComponent('play')}
                onLogout={handleLogout}
            />
            <div className="dashboard-content">
                <div className="dashboard-panel">
                    {renderComponent()}
                </div>
            </div>

        </div>
    );
};
export default Dashboard;
