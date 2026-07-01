import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Tickets.css';

const Tickets = () => {
    const [ticketsList, setTicketsList] = useState([]);
    const [servicesList, setServicesList] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [message, setMessage] = useState({ text: '', type: '' });

    const [formData, setFormData] = useState({
        customer_name: '',
        car_model: '',
        issue_details: '',
        service_id: '',
        assigned_to: '',
        status: 'Pending',
        mechanic_notes: ''
    });

    const API_URL = 'http://localhost:5000/api/admin/tickets';
    const SERVICES_API_URL = 'http://localhost:5000/api/admin/services';

    const fetchTicketsData = async () => {
        try {
            const [ticketsRes, servicesRes] = await Promise.all([
                axios.get(API_URL),
                axios.get(SERVICES_API_URL)
            ]);
            setTicketsList(Array.isArray(ticketsRes.data.data) ? ticketsRes.data.data : []);
            setServicesList(Array.isArray(servicesRes.data.data) ? servicesRes.data.data : []);
        } catch (error) {
            showNotification('Failed to sync workflow tracking logs.', 'error');
        }
    };

    useEffect(() => {
        fetchTicketsData();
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
        setFormData({
            customer_name: '', car_model: '', issue_details: '',
            service_id: '', assigned_to: '', status: 'Pending', mechanic_notes: ''
        });
        setIsModalOpen(true);
    };

    const openEditModal = (ticket) => {
        setIsEditing(true);
        setCurrentId(ticket.id);
        setFormData({
            customer_name: ticket.customer_name,
            car_model: ticket.car_model,
            issue_details: ticket.issue_details,
            service_id: ticket.service_id || '',
            assigned_to: ticket.assigned_to || '',
            status: ticket.status,
            mechanic_notes: ticket.mechanic_notes || ''
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`${API_URL}/${currentId}`, formData);
                showNotification('Ticket modified successfully.', 'success');
            } else {
                await axios.post(API_URL, formData);
                showNotification('New job entry ticket issued.', 'success');
            }
            setIsModalOpen(false);
            fetchTicketsData();
        } catch (error) {
            showNotification(error.response?.data?.message || 'Error executing operation.', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to drop this ticket?')) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                showNotification('Ticket order successfully destroyed.', 'success');
                fetchTicketsData();
            } catch (error) {
                showNotification('Could not clean target row entry.', 'error');
            }
        }
    };

    const getServiceName = (id) => {
        const service = servicesList.find(s => s.id === parseInt(id));
        return service ? service.name : 'Unassigned';
    };

    const filteredTickets = (ticketsList || []).filter(ticket => {
        const query = searchQuery.toLowerCase();
        return (
            ticket?.customer_name?.toLowerCase().includes(query) ||
            ticket?.car_model?.toLowerCase().includes(query) ||
            ticket?.status?.toLowerCase().includes(query) ||
            String(ticket?.id || '').includes(query)
        );
    });

    return (
        <div className="dashboard-master-wrapper">
            <div className="tickets-container">
                <div className="tickets-header">
                    <h2>Live Garage Tickets Desk</h2>
                    <div className="tickets-actions">
                        <input type="text" placeholder="Filter..." className="search-input" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                        <button className="btn-add-ticket" onClick={openAddModal}>+ Issue New Ticket</button>
                    </div>
                </div>

                {message.text && <div className={`tickets-message ${message.type}`}>{message.text}</div>}

                <table className="tickets-table">
                    <thead>
                        <tr>
                            <th>Ticket ID</th>
                            <th>Customer</th>
                            <th>Vehicle</th>
                            <th>Service</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTickets.map((ticket) => (
                            <tr key={ticket.id}>
                                <td>#{ticket.id}</td>
                                <td>{ticket.customer_name}</td>
                                <td>{ticket.car_model}</td>
                                <td>{getServiceName(ticket.service_id)}</td>
                                <td>{ticket.status}</td>
                                <td>
                                    <button className="btn-edit" onClick={() => openEditModal(ticket)}>Update</button>
                                    <button className="btn-delete" onClick={() => handleDelete(ticket.id)}>Drop</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content tickets-modal">
                        <h3>{isEditing ? 'Modify Job' : 'Issue New Ticket'}</h3>
                        <form onSubmit={handleSubmit}>
                            <input name="customer_name" value={formData.customer_name} onChange={handleInputChange} placeholder="Customer Name" required />
                            <input name="car_model" value={formData.car_model} onChange={handleInputChange} placeholder="Car Model" required />
                            <textarea name="issue_details" value={formData.issue_details} onChange={handleInputChange} placeholder="Issue Details" required />
                            <select name="service_id" value={formData.service_id} onChange={handleInputChange}>
                                <option value="">Select Service</option>
                                {servicesList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <select name="status" value={formData.status} onChange={handleInputChange}>
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>
                            <div className="modal-buttons">
                                <button type="button" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit">Submit</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Tickets;