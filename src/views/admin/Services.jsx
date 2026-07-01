import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Services.css';

const Services = () => {
    const [servicesList, setServicesList] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [message, setMessage] = useState({ text: '', type: '' });

    // Form States map cleanly to input fields
    const [formData, setFormData] = useState({
        service_name: '',
        price: ''
    });

    const API_URL = 'http://localhost:5000/api/admin/services';

    const fetchServices = async () => {
        try {
            const response = await axios.get(API_URL);
            if (response.data.success) {
                setServicesList(response.data.data);
            }
        } catch (error) {
            showNotification('Failed to load workshop services from server.', 'error');
        }
    };

    useEffect(() => {
        fetchServices();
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
        setFormData({ service_name: '', price: '' });
        setIsModalOpen(true);
    };

    const openEditModal = (service) => {
        setIsEditing(true);
        setCurrentId(service.id);
        setFormData({
            // 🚀 Maps incoming database 'name' to frontend state element
            service_name: service.name, 
            price: service.price
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // 🚀 Transform the frontend form object keys to match your database layout values
        const payload = {
            name: formData.service_name,
            price: formData.price,
            is_active: 1
        };

        try {
            if (isEditing) {
                const response = await axios.put(`${API_URL}/${currentId}`, payload);
                if (response.data.success) {
                    showNotification('Service packages updated successfully!', 'success');
                }
            } else {
                const response = await axios.post(API_URL, payload);
                if (response.data.success) {
                    showNotification('New workshop service registered completely!', 'success');
                }
            }
            setIsModalOpen(false);
            fetchServices();
        } catch (error) {
            showNotification(error.response?.data?.message || 'Error processing request.', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this repair service?')) {
            try {
                const response = await axios.delete(`${API_URL}/${id}`);
                if (response.data.success) {
                    showNotification('Service profile deleted successfully.', 'success');
                    fetchServices();
                }
            } catch (error) {
                showNotification('Could not execute delete action.', 'error');
            }
        }
    };

    // 🛠️ FIXES THE CRASH: Checks item.name cleanly with safety fallbacks
    const filteredServices = servicesList.filter(item => {
        const query = searchQuery.toLowerCase();
        const serviceName = item.name ? String(item.name).toLowerCase() : '';
        
        return (
            serviceName.includes(query) ||
            String(item.id).includes(query) ||
            String(item.price).includes(query)
        );
    });

    return (
        <div className="dashboard-master-wrapper">
            <div className="services-container">
                <div className="services-header">
                    <h2>Workshop Services Management</h2>
                    <div className="services-actions">
                        <input 
                            type="text" 
                            placeholder="Search by ID, service name..." 
                            className="search-input"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button className="btn-add" onClick={openAddModal}>+ Add New Service</button>
                    </div>
                </div>

                {message.text && (
                    <div className={`services-message ${message.type}`}>
                        {message.text}
                    </div>
                )}

                <div className="services-table-wrapper">
                    <table className="services-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Service Name</th>
                                <th>Base Price</th>
                                <th>Created At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredServices.length > 0 ? (
                                filteredServices.map((service) => (
                                    <tr key={service.id}>
                                        <td className="id-cell">#{service.id}</td>
                                        {/* 🚀 FIXED: Renders service.name from database layout */}
                                        <td className="font-semibold-cell">{service.name}</td>
                                        <td className="price-cell">
                                            ${parseFloat(service.price).toFixed(2)}
                                        </td>
                                        <td>
                                            {new Date(service.created_at).toLocaleDateString(undefined, {
                                                year: 'numeric', month: 'short', day: 'numeric'
                                            })}
                                        </td>
                                        <td>
                                            <button className="btn-edit" onClick={() => openEditModal(service)}>Edit</button>
                                            <button className="btn-delete" onClick={() => handleDelete(service.id)}>Delete</button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="empty-table-state">No matching service items recorded.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {isModalOpen && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <h3>{isEditing ? 'Modify Service Parameter' : 'Register New Workshop Service'}</h3>
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Service Description Name</label>
                                    <input 
                                        type="text" 
                                        name="service_name" 
                                        required 
                                        placeholder="e.g., Full Brake Maintenance & Pad Replacement"
                                        value={formData.service_name}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Base Operational Fee ($)</label>
                                    <input 
                                        type="number" 
                                        name="price" 
                                        step="0.01"
                                        min="0"
                                        required 
                                        placeholder="0.00"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="modal-buttons">
                                    <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                    <button type="submit" className="btn-save">Save Package</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Services;