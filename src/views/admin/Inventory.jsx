import React, { useState, useEffect } from 'react';
import './Inventory.css';

const Inventory = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Initial state for form
    const initialState = { id: '', name: '', category_id: '', supplier_id: '', quantity: '', sell_price: '' };
    const [formData, setFormData] = useState(initialState);

    useEffect(() => { 
        fetchProducts(); 
        fetchDropdowns();
    }, []);

    const fetchProducts = async () => {
        const res = await fetch('http://localhost:5000/api/admin/products');
        const data = await res.json();
        if (data.success) setProducts(data.data);
    };

    const fetchDropdowns = async () => {
        const res = await fetch('http://localhost:5000/api/admin/inventory/dropdowns');
        const data = await res.json();
        if (data.success) {
            setCategories(data.categories);
            setSuppliers(data.suppliers);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        const method = formData.id ? 'PUT' : 'POST';
        const url = formData.id ? `http://localhost:5000/api/admin/products/${formData.id}` : 'http://localhost:5000/api/admin/products';
        
        await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        setIsModalOpen(false);
        setFormData(initialState);
        fetchProducts();
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this product?")) {
            await fetch(`http://localhost:5000/api/admin/products/${id}`, { method: 'DELETE' });
            fetchProducts();
        }
    };

    return (
        <div className="inventory-container">
            <div className="inv-header">
                <h2>Inventory Management</h2>
                <button className="add-btn" onClick={() => { setFormData(initialState); setIsModalOpen(true); }}>+ Add New Product</button>
            </div>

            <table className="inv-table">
                <thead>
                    <tr><th>Name</th><th>Category</th><th>Supplier</th><th>Stock</th><th>Price</th><th>Action</th></tr>
                </thead>
                <tbody>
                    {products.map(p => (
                        <tr key={p.id}>
                            <td>{p.name}</td>
                            <td>{p.category_name || 'N/A'}</td>
                            <td>{p.supplier_name || 'N/A'}</td>
                            <td>{p.quantity_in_stock}</td>
                            <td>{p.selling_price} ETB</td>
                            <td>
                                <button className="edit-btn" onClick={() => { setFormData({
                                    id: p.id, 
                                  name: p.name, 
                            category_id: p.category_id, 
                        supplier_id: p.supplier_id, 
                       quantity: p.quantity_in_stock, 
                            sell_price: p.selling_price
                                });
                                    
                                    setIsModalOpen(true); }}>Edit</button>
                                <button className="del-btn" onClick={() => handleDelete(p.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {isModalOpen && (
                <div className="modal-overlay">
                    <form onSubmit={handleSave} className="modal-content">
                        <h3>{formData.id ? 'Edit Product' : 'Add Product'}</h3>
                        <input placeholder="Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                        
                        <select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}>
                            <option value="">Select Category</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        
                        <select value={formData.supplier_id} onChange={(e) => setFormData({...formData, supplier_id: e.target.value})}>
                            <option value="">Select Supplier</option>
                            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                        
                        <input type="number" placeholder="Stock Quantity" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} />
                        <input type="number" placeholder="Selling Price" value={formData.sell_price} onChange={(e) => setFormData({...formData, sell_price: e.target.value})} />
                        
                        <div className="modal-actions">
                            <button type="submit" className="save-btn">Save</button>
                            <button type="button" onClick={() => setIsModalOpen(false)}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};
export default Inventory;