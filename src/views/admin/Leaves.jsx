import React, { useState } from 'react';
import './Leaves.css';

const LeaveRequest = () => {
    const [formData, setFormData] = useState({ 
        employee_id: 1, // ይህንን ከ Login session መውሰድ ትችላለህ
        leave_type: '', 
        start_date: '', 
        end_date: '', 
        reason: '' 
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/admin/leave/request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                alert("Your leave request has been submitted!");
                setFormData({ ...formData, leave_type: '', start_date: '', end_date: '', reason: '' });
            }
        } catch (err) {
            console.error("Error:", err);
        }
    };

    return (
        <div className="leave-container">
            <form onSubmit={handleSubmit} className="leave-form">
                <h2>Apply for Leave</h2>
                
                <label>Leave Type</label>
                <select onChange={(e) => setFormData({...formData, leave_type: e.target.value})} required>
                    <option value="">Select Type</option>
                    <option value="Sick">Sick Leave</option>
                    <option value="Annual">Annual Leave</option>
                    <option value="Emergency">Emergency Leave</option>
                </select>

                <div className="date-group">
                    <div>
                        <label>Start Date</label>
                        <input type="date" onChange={(e) => setFormData({...formData, start_date: e.target.value})} required />
                    </div>
                    <div>
                        <label>End Date</label>
                        <input type="date" onChange={(e) => setFormData({...formData, end_date: e.target.value})} required />
                    </div>
                </div>

                <label>Reason</label>
                <textarea rows="4" placeholder="Explain your reason..." onChange={(e) => setFormData({...formData, reason: e.target.value})} required />

                <button type="submit" className="submit-btn">Submit Request</button>
            </form>
        </div>
    );
};

export default LeaveRequest;