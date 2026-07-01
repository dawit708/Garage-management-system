import React, { useState, useEffect } from 'react';
import './Customer.css';

const Customer = () => {
    const [customers, setCustomers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ id: null, name: '', phone: '', email: '', address: '' });

    useEffect(() => { fetchCustomers(); }, []);

    const fetchCustomers = async () => {
        const res = await fetch('http://localhost:5000/api/admin/customers');
        const data = await res.json();
        if (data.success) setCustomers(data.data);
    };

    // Save (Add or Update)
    const handleSave = async (e) => {
        e.preventDefault();
        const method = formData.id ? 'PUT' : 'POST';
        const url = formData.id 
            ? `http://localhost:5000/api/admin/customers/${formData.id}` 
            : 'http://localhost:5000/api/admin/customers';

        await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        setIsModalOpen(false);
        setFormData({ id: null, name: '', phone: '', email: '', address: '' });
        fetchCustomers();
    };

    // Delete
    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this customer?")) {
            await fetch(`http://localhost:5000/api/admin/customers/${id}`, { method: 'DELETE' });
            fetchCustomers();
        }
    };

    const filteredCustomers = customers.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.phone.includes(searchTerm)
    );

    return (
        <div className="customer-container">
            <h2>Manage Customers</h2>
            
            <div className="toolbar">
                <input type="text" placeholder="Search by name or phone..." onChange={(e) => setSearchTerm(e.target.value)} />
                <button onClick={() => { setFormData({id: null, name: '', phone: '', email: '', address: ''}); setIsModalOpen(true); }}>+ Add Customer</button>
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>{formData.id ? 'Edit Customer' : 'Add New Customer'}</h3>
                        <form onSubmit={handleSave}>
                            <input placeholder="Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                            <input placeholder="Phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                            <input placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                            <input placeholder="Address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
                            <div className="modal-actions">
                                <button type="submit">Save</button>
                                <button type="button" onClick={() => setIsModalOpen(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <table className="customer-table">
                <thead>
                    <tr><th>Name</th><th>Phone</th><th>Email</th><th>Address</th><th>Action</th></tr>
                </thead>
                <tbody>
                    {filteredCustomers.map(c => (
                        <tr key={c.id}>
                            <td>{c.name}</td><td>{c.phone}</td><td>{c.email}</td><td>{c.address}</td>
                            <td>
                                <button onClick={() => { setFormData(c); setIsModalOpen(true); }}>Edit</button>
                                <button className="delete-btn" onClick={() => handleDelete(c.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
export default Customer;