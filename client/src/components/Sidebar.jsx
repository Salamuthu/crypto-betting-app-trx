
import './Sidebar.css'

const Sidebar = ({ onDeposit, onWithdraw, onPlayGame, onLogout }) => {
    return (
        <div className="sidebar">
            <h2 className="sidebar-title">Menu</h2>
            <button className="sidebar-button" onClick={onDeposit}>Deposit</button>
            <button className="sidebar-button" onClick={onWithdraw}>Withdraw</button>
            <button className="sidebar-button" onClick={onPlayGame}>Play Game</button>
            <button className="sidebar-button logout" onClick={onLogout}>Logout</button>
        </div>
    );
};
export default Sidebar;