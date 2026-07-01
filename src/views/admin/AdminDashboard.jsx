import React, { useState } from 'react';
import Staff from './Staff';
import Services from './Services';
import Tickets from './Tickets';
import Customer from './Customer';
import Inventory from './Inventory';
import AdminLeaveList from './AdminLeaveList';
// import Leaves from './Leaves';
import './AdminSidebar.css';
 import Report from './Report';
// import ActivityLogs from './ActivityLogs';
// import Settings from './Settings';


const AdminSidebar = () => {
    const [activeTab, setActiveTab] = useState('overview');

    const handleTabClick = (tab) => {
        setActiveTab(tab);
    };

    const logout = () => {
        localStorage.removeItem('adminToken');
        window.location.href = '/login';
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <h2>🚗 Garage Admin</h2>
                <nav>
                    <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => handleTabClick('overview')}>📊 Overview</button>
                    <button className={activeTab === 'staff' ? 'active' : ''} onClick={() => handleTabClick('staff')}>👥 Staff</button>
                    <button className={activeTab === 'services' ? 'active' : ''} onClick={() => handleTabClick('services')}>🔧 Services</button>
                    <button className={activeTab === 'tickets' ? 'active' : ''} onClick={() => handleTabClick('tickets')}>🎫 Tickets</button>
                    <button className={activeTab === 'customer' ? 'active' : ''} onClick={() => handleTabClick('customer')}>👤 Customer</button>
                    <button className={activeTab === 'inventory' ? 'active' : ''} onClick={() => handleTabClick('inventory')}>📦 Inventory</button>
                    <button className={activeTab === 'leaves' ? 'active' : ''} onClick={() => handleTabClick('leaves')}>🌴 Leaves</button>
                    <button className={activeTab === 'reports' ? 'active' : ''} onClick={() => handleTabClick('reports')}>📈 Reports</button>
                    <button className={activeTab === 'logs' ? 'active' : ''} onClick={() => handleTabClick('logs')}>📜 Activity Logs</button>
                    <button className={activeTab === 'settings' ? 'active' : ''} onClick={() => handleTabClick('settings')}>⚙️ Settings</button>
                    <button className="signout" onClick={logout}>🚪 Sign Out</button>
                </nav>
            </aside>

            <main className="admin-content">
                {activeTab === 'overview' && (
                    <div className="placeholder">
                        <h1>Administrative Control Panel</h1>
                        <p>Dashboard metrics will appear here.</p>
                    </div>
                )}
                {activeTab === 'staff' && <Staff />}
                {activeTab === 'services' && <Services />}
                {activeTab === 'tickets' && <Tickets />}
                {activeTab === 'customer' && <Customer />}
                {activeTab === 'inventory' && <Inventory />}
                {activeTab === 'leaves' && <AdminLeaveList/>}
                  {activeTab === 'reports' && <Report />} 
                {/* ለወደፊት የምትጨምራቸው */}
           
                {/* {activeTab === 'logs' && <ActivityLogs />} */}
                {/* {activeTab === 'settings' && <Settings />} */}
            </main>
        </div>
    );
};

export default AdminSidebar;