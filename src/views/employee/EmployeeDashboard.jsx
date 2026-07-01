import React, { useState } from 'react';
import './EmployeeSidebar.css';

const EmployeeSidebar = () => {
    const [activeTab, setActiveTab] = useState('myTickets');

    const handleTabClick = (tab) => {
        setActiveTab(tab);
        console.log(`Selected employee tab: ${tab}`);
    };

    const logout = () => {
        localStorage.removeItem('authToken');
        window.location.href = '/login';
    };

    return (
        <aside className="employee-sidebar">
            <h2>🔧 Employee Panel</h2>
            <nav>
                <button 
                    className={activeTab === 'myTickets' ? 'active' : ''} 
                    onClick={() => handleTabClick('myTickets')}
                >
                    🎫 My Tickets
                </button>
                <button 
                    className={activeTab === 'updateStatus' ? 'active' : ''} 
                    onClick={() => handleTabClick('updateStatus')}
                >
                    ✅ Update Status
                </button>
                <button 
                    className={activeTab === 'myLeaves' ? 'active' : ''} 
                    onClick={() => handleTabClick('myLeaves')}
                >
                    🌴 My Leaves
                </button>
                <button 
                    className={activeTab === 'profile' ? 'active' : ''} 
                    onClick={() => handleTabClick('profile')}
                >
                    👤 My Profile
                </button>
                <button 
                    className={activeTab === 'schedule' ? 'active' : ''} 
                    onClick={() => handleTabClick('schedule')}
                >
                    📅 Work Schedule
                </button>
                <button className="signout" onClick={logout}>
                    🚪 Sign Out
                </button>
            </nav>
        </aside>
    );
};

export default EmployeeSidebar;