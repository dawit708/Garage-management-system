import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Report.css';

const Report = ({ userId }) => {
    const [staffList, setStaffList] = useState([]);
    const [reports, setReports] = useState([]);
    const [formData, setFormData] = useState({ 
        sender_id: userId, receiver_id: '', subject: '', message: '', report_type: '' 
    });

    useEffect(() => {
        axios.get('http://localhost:5000/api/admin/list').then(res => setStaffList(res.data.data));
        axios.get(`http://localhost:5000/api/reports/${userId}`).then(res => setReports(res.data.data));
    }, [userId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/reports/send', formData);
            alert("Report Sent Successfully!");
            window.location.reload();
        } catch (err) { alert("Error sending report"); }
    };

    return (
        <div className="report-container">
            <h2>Send Report</h2>
            <form onSubmit={handleSubmit} className="report-form">
                <select onChange={(e) => setFormData({...formData, receiver_id: e.target.value})} required>
                    <option value="">Select Staff Member</option>
                    {staffList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>

                <select onChange={(e) => setFormData({...formData, report_type: e.target.value})} required>
                    <option value="">Select Service</option>
                    <option value="General">General Service</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Emergency">Emergency</option>
                </select>
                
                <input type="text" placeholder="Subject" onChange={(e) => setFormData({...formData, subject: e.target.value})} required />
                <textarea placeholder="Message" onChange={(e) => setFormData({...formData, message: e.target.value})} required />
                <button type="submit">Submit</button>
            </form>

            <h2>Inbox</h2>
            <table className="report-table">
                <thead><tr><th>From</th><th>Subject</th><th>Message</th></tr></thead>
                <tbody>
                    {reports.map(r => (
                        <tr key={r.id}><td>{r.sender_name}</td><td>{r.subject}</td><td>{r.message}</td></tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
export default Report;