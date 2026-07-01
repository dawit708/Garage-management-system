import React, { useState } from 'react';
import './ManagerSidebar.css';

const ManagerSidebar = () => {
    const [activeTab, setActiveTab] = useState('overview');

    const handleTabClick = (tab) => {
        setActiveTab(tab);
        // You can later lift this up to the parent component
        console.log(`Selected tab: ${tab}`);
    };

    const logout = () => {
        localStorage.removeItem('adminToken');
        window.location.href = '/login';
    };

    return (
        <aside className="manager-sidebar">
            <h2>🔧 Manager Panel</h2>
            <nav>
                <button 
                    className={activeTab === 'overview' ? 'active' : ''} 
                    onClick={() => handleTabClick('overview')}
                >
                    📊 Dashboard
                </button>
                <button 
                    className={activeTab === 'tickets' ? 'active' : ''} 
                    onClick={() => handleTabClick('tickets')}
                >
                    🎫 Active Tickets
                </button>
                <button 
                    className={activeTab === 'staff' ? 'active' : ''} 
                    onClick={() => handleTabClick('staff')}
                >
                    👥 Staff Directory
                </button>
                <button 
                    className={activeTab === 'reports' ? 'active' : ''} 
                    onClick={() => handleTabClick('reports')}
                >
                    📈 Reports
                </button>
                <button 
                    className={activeTab === 'leaves' ? 'active' : ''} 
                    onClick={() => handleTabClick('leaves')}
                >
                    🌴 Leave Requests
                </button>
                <button className="signout" onClick={logout}>
                    🚪 Sign Out
                </button>
            </nav>
        </aside>
    );
};

export default ManagerSidebar;