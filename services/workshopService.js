// services/workshopService.js
const db = require('../config/db');

const workshopService = {
    // 1. Fetch all services (both active and inactive)
    getAllServices: async () => {
        const [rows] = await db.execute('SELECT * FROM service ORDER BY id DESC');
        return rows;
    },

    // 2. Insert using your exact table parameters
    createService: async (serviceData) => {
        const { name, price, is_active } = serviceData;
        // Default to 1 (true) if is_active isn't sent from the client payload
        const activeStatus = is_active !== undefined ? is_active : 1;

        const [result] = await db.execute(
            'INSERT INTO service (name, price, is_active) VALUES (?, ?, ?)',
            [name, price, activeStatus]
        );
        return { id: result.insertId, name, price, is_active: activeStatus };
    },

    // 3. Update all schema parameters including operational status toggles
    updateService: async (id, serviceData) => {
        const { name, price, is_active } = serviceData;
        
        await db.execute(
            'UPDATE service SET name = ?, price = ?, is_active = ? WHERE id = ?',
            [name, price, is_active, id]
        );
        return { id, name, price, is_active };
    },

    // 4. Safely remove the service row entry
    deleteService: async (id) => {
        const [result] = await db.execute('DELETE FROM service WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
};

module.exports = workshopService;