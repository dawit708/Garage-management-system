import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Staff.css';

const Staff = () => {
    const [staffList, setStaffList] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [message, setMessage] = useState({ text: '', type: '' });

    // Form States - includes name field
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'employee'
    });

    const API_URL = 'http://localhost:5000/api/admin/staff';

    const fetchStaff = async () => {
        try {
            const response = await axios.get(API_URL);
            if (response.data.success) {
                setStaffList(response.data.data);
            }
        } catch (error) {
            showNotification('Failed to load staff profiles from server.', 'error');
        }
    };

    useEffect(() => {
        fetchStaff();
    }, []);

    const showNotification = (text, type) => {
        setMessage({ text, type });
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const openAddModal = () => {
        setIsEditing(false);
        setFormData({ name: '', email: '', password: '', role: 'employee' });
        setIsModalOpen(true);
    };

    const openEditModal = (member) => {
        setIsEditing(true);
        setCurrentId(member.id);
        setFormData({
            name: member.name || '', 
            email: member.email,
            password: '', 
            role: member.role
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                // Update Name, Email, and Role in your database
                const response = await axios.put(`${API_URL}/${currentId}`, {
                    name: formData.name,
                    email: formData.email,
                    role: formData.role
                });
                if (response.data.success) {
                    showNotification('Staff profile updated successfully!', 'success');
                }
            } else {
                const response = await axios.post(API_URL, formData);
                if (response.data.success) {
                    showNotification('New staff member added completely!', 'success');
                }
            }
            setIsModalOpen(false);
            fetchStaff();
        } catch (error) {
            showNotification(error.response?.data?.message || 'Error processing request.', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you absolutely sure you want to remove this staff profile?')) {
            try {
                const response = await axios.delete(`${API_URL}/${id}`);
                if (response.data.success) {
                    showNotification('Staff member removed successfully.', 'success');
                    fetchStaff();
                }
            } catch (error) {
                showNotification('Could not execute delete action.', 'error');
            }
        }
    };

    const filteredStaff = staffList.filter(item => {
        const query = searchQuery.toLowerCase();
        const displayName = (item.name || item.email.split('@')[0]).toLowerCase();
        return (
            item.email.toLowerCase().includes(query) ||
            item.role.toLowerCase().includes(query) ||
            displayName.includes(query) ||
            String(item.id).includes(query)
        );
    });

    return (
        /* The wrapper class ensures flex management out from the sidebar */
        <div className="dashboard-master-wrapper">
            <div className="staff-container">
                <div className="staff-header">
                    <h2>Staff Directory Management</h2>
                    <div className="staff-actions">
                        <input 
                            type="text" 
                            placeholder="Search by ID, name, email..." 
                            className="search-input"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button className="btn-add" onClick={openAddModal}>+ Add Staff</button>
                    </div>
                </div>

                {message.text && (
                    <div className={`staff-message ${message.type}`}>
                        {message.text}
                    </div>
                )}

                <div className="staff-table-wrapper">
                    <table className="staff-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Full Name</th>
                                <th>Email Address</th>
                                <th>Role</th>
                                <th>Created At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStaff.length > 0 ? (
                                filteredStaff.map((member) => (
                                    <tr key={member.id}>
                                        <td className="id-cell">#{member.id}</td>
                                        <td className="font-semibold-cell">
                                            {/* Updates immediately if name field is present, otherwise falls back to string split */}
                                            {member.name ? member.name : member.email.split('@')[0]}
                                        </td>
                                        <td className="email-cell">{member.email}</td>
                                        <td>
                                            <span className={`role-badge role-${member.role}`}>
                                                {member.role}
                                            </span>
                                        </td>
                                        <td>
                                            {new Date(member.created_at).toLocaleDateString(undefined, {
                                                year: 'numeric', month: 'short', day: 'numeric'
                                            })}
                                        </td>
                                        <td>
                                            <button className="btn-edit" onClick={() => openEditModal(member)}>Edit</button>
                                            <button className="btn-delete" onClick={() => handleDelete(member.id)}>Delete</button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="empty-table-state">No matching staff records found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {isModalOpen && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <h3>{isEditing ? 'Modify Staff Profile' : 'Register New Staff'}</h3>
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Name</label>
                                    <input 
                                        type="text" 
                                        name="name" 
                                        required 
                                        placeholder="e.g. John Doe"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input 
                                        type="email" 
                                        name="email" 
                                        required 
                                        placeholder="example@garage.com"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        disabled={isEditing} 
                                                                        />
                                </div>
                                {!isEditing && (
                                    <div className="form-group">
                                        <label>Password</label>
                                        <input 
                                            type="password" 
                                            name="password" 
                                            required 
                                            placeholder="Min 6 characters"
                                            value={formData.password}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                )}
                                <div className="form-group">
                                    <label>Workspace Role Access</label>
                                    <select name="role" value={formData.role} onChange={handleInputChange}>
                                        <option value="employee">Employee (Mechanic)</option>
                                        <option value="manager">Workshop Manager</option>
                                        <option value="admin">Administrator</option>
                                    </select>
                                </div>
                                <div className="modal-buttons">
                                    <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                    <button type="submit" className="btn-save">Save Changes</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Staff;