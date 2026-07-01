import React, { useState, useEffect } from 'react';
import './AdminLeaveList.css';

const AdminLeaveList = () => {
    const [leaves, setLeaves] = useState([]);

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/admin/leaves');
            const data = await res.json();
            if (data.success) setLeaves(data.data);
        } catch (err) {
            console.error("Error fetching leaves:", err);
        }
    };

    const handleAction = async (id, status) => {
        const admin_comment = prompt("Enter your reason/comment:");
        if (admin_comment === null) return; // Cancel if pressed

        const res = await fetch(`http://localhost:5000/api/admin/leaves/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status, admin_comment })
        });

        if (res.ok) {
            alert(`Leave ${status} successfully!`);
            fetchLeaves(); // Refresh table
        }
    };

    return (
        <div className="admin-leave-container">
            <h2>Employee Leave Requests</h2>
            <table className="admin-leave-table">
                <thead>
                    <tr>
                        <th>Employee</th>
                        <th>Type</th>
                        <th>Dates</th>
                        <th>Reason</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {leaves.map(l => (
                        <tr key={l.id}>
                            <td>{l.employee_name}</td>
                            <td>{l.leave_type}</td>
                            <td>{l.start_date.split('T')[0]} to {l.end_date.split('T')[0]}</td>
                            <td>{l.reason}</td>
                            <td><span className={`status-badge ${l.status}`}>{l.status}</span></td>
                            <td>
                                {l.status === 'pending' ? (
                                    <div className="action-buttons">
                                        <button className="accept-btn" onClick={() => handleAction(l.id, 'accepted')}>Accept</button>
                                        <button className="reject-btn" onClick={() => handleAction(l.id, 'rejected')}>Reject</button>
                                    </div>
                                ) : (
                                    <span className="processed">Processed</span>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminLeaveList;