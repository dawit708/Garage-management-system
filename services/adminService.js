const pool = require('../config/db');
const bcrypt = require('bcrypt');
const { sendEmail } = require('../utils/emailNotifier');
const { sendSMS } = require('../utils/smsNotifier');

class AdminService {
    // ================= DASHBOARD =================
    async getDashboardMetrics() {
        const [active] = await pool.query("SELECT COUNT(*) AS count FROM tickets WHERE status NOT IN ('closed','completed')");
        const [staff] = await pool.query("SELECT COUNT(*) AS count FROM users WHERE role IN ('manager','employee')");
        const [services] = await pool.query("SELECT COUNT(*) AS count FROM services");
        const [revenue] = await pool.query("SELECT SUM(total_price) AS revenue FROM tickets WHERE status = 'closed'");
        const [lowStock] = await pool.query("SELECT COUNT(*) AS count FROM inventory WHERE quantity <= reorder_level");
        const [pendingLeaves] = await pool.query("SELECT COUNT(*) AS count FROM leave_requests WHERE status = 'pending'");
        return {
            activeTickets: active[0].count || 0,
            totalStaff: staff[0].count || 0,
            totalServices: services[0].count || 0,
            closedRevenue: revenue[0].revenue || 0,
            lowStockItems: lowStock[0].count || 0,
            pendingLeaveRequests: pendingLeaves[0].count || 0
        };
    }

    // ================= STAFF MANAGEMENT =================
    async getAllStaff() {
        const [rows] = await pool.query("SELECT id, name, email, role, created_at FROM users WHERE role IN ('manager','employee') ORDER BY id DESC");
        return rows;
    }

    async addStaff(name, email, password, role) {
        const hashed = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
            [name, email, hashed, role]
        );
        return { id: result.insertId, name, email, role };
    }

    async updateStaff(id, name, email, role) {
        const [result] = await pool.query(
            "UPDATE users SET name = ?, email = ?, role = ? WHERE id = ? AND role != 'admin'",
            [name, email, role, id]
        );
        return result.affectedRows > 0;
    }

    async deleteStaff(id) {
        const [result] = await pool.query("DELETE FROM users WHERE id = ? AND role != 'admin'", [id]);
        return result.affectedRows > 0;
    }

    // ================= SERVICE PACKAGES =================
    async getAllServices() {
        const [rows] = await pool.query("SELECT * FROM services ORDER BY id");
        return rows;
    }

    async createService(service_name, price) {
        const [result] = await pool.query("INSERT INTO services (service_name, price) VALUES (?, ?)", [service_name, price]);
        return { id: result.insertId, service_name, price };
    }

    async updateService(id, service_name, price) {
        const [result] = await pool.query("UPDATE services SET service_name = ?, price = ? WHERE id = ?", [service_name, price, id]);
        return result.affectedRows > 0;
    }

    async deleteService(id) {
        const [result] = await pool.query("DELETE FROM services WHERE id = ?", [id]);
        return result.affectedRows > 0;
    }

    // ================= TICKETS =================
    async getAllTickets() {
        const [rows] = await pool.query(`
            SELECT t.id, c.name AS customer_name, v.model AS vehicle_model, s.service_name AS job_type,
                   u.name AS assigned_mechanic, t.status, t.total_price, t.created_at
            FROM tickets t
            JOIN customers c ON t.customer_id = c.id
            JOIN vehicles v ON t.vehicle_id = v.id
            LEFT JOIN services s ON t.service_id = s.id
            LEFT JOIN users u ON t.mechanic_id = u.id
            ORDER BY t.created_at DESC
        `);
        return rows;
    }

    async getTicketById(id) {
        const [rows] = await pool.query(`
            SELECT t.*, c.name AS customer_name, c.phone, c.email, v.model, v.license_plate,
                   s.service_name, s.price AS service_price, u.name AS mechanic_name
            FROM tickets t
            JOIN customers c ON t.customer_id = c.id
            JOIN vehicles v ON t.vehicle_id = v.id
            LEFT JOIN services s ON t.service_id = s.id
            LEFT JOIN users u ON t.mechanic_id = u.id
            WHERE t.id = ?
        `, [id]);
        if (rows.length === 0) return null;
        const [parts] = await pool.query(`
            SELECT i.part_name, tp.quantity, i.price
            FROM ticket_parts tp
            JOIN inventory i ON tp.part_id = i.id
            WHERE tp.ticket_id = ?
        `, [id]);
        rows[0].parts = parts;
        return rows[0];
    }

    async updateTicketStatus(ticketId, status, userId) {
        const valid = ['pending','in_progress','completed','closed'];
        if (!valid.includes(status)) return false;
        const [result] = await pool.query("UPDATE tickets SET status = ? WHERE id = ?", [status, ticketId]);
        if (result.affectedRows > 0 && status === 'completed') {
            const [ticket] = await pool.query(`
                SELECT c.phone, c.email, v.model FROM tickets t
                JOIN customers c ON t.customer_id = c.id
                JOIN vehicles v ON t.vehicle_id = v.id
                WHERE t.id = ?
            `, [ticketId]);
            if (ticket[0].phone) await sendSMS(ticket[0].phone, `Your vehicle ${ticket[0].model} repair is complete.`);
            if (ticket[0].email) await sendEmail(ticket[0].email, 'Repair Completed', `Your ${ticket[0].model} is ready for pickup.`);
        }
        return result.affectedRows > 0;
    }

    async assignMechanic(ticketId, mechanicId) {
        const [result] = await pool.query("UPDATE tickets SET mechanic_id = ? WHERE id = ?", [mechanicId, ticketId]);
        return result.affectedRows > 0;
    }

    async getAvailableMechanics() {
        const [rows] = await pool.query("SELECT id, name FROM users WHERE role = 'employee'");
        return rows;
    }

    // ================= CUSTOMERS & VEHICLES =================
    async getAllCustomers() {
        const [rows] = await pool.query(`
            SELECT c.*, COUNT(t.id) AS total_jobs, SUM(t.total_price) AS total_spent
            FROM customers c
            LEFT JOIN vehicles v ON c.id = v.customer_id
            LEFT JOIN tickets t ON v.id = t.vehicle_id
            GROUP BY c.id
        `);
        return rows;
    }

    async getCustomerDetails(customerId) {
        const [customer] = await pool.query("SELECT * FROM customers WHERE id = ?", [customerId]);
        if (customer.length === 0) return null;
        const [vehicles] = await pool.query("SELECT * FROM vehicles WHERE customer_id = ?", [customerId]);
        for (let v of vehicles) {
            const [tickets] = await pool.query(`
                SELECT t.id, t.status, t.total_price, s.service_name, t.created_at
                FROM tickets t
                LEFT JOIN services s ON t.service_id = s.id
                WHERE t.vehicle_id = ?
            `, [v.id]);
            v.tickets = tickets;
        }
        customer[0].vehicles = vehicles;
        return customer[0];
    }

    async addCustomer(name, phone, email, address) {
        const [result] = await pool.query(
            "INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)",
            [name, phone, email, address]
        );
        return { id: result.insertId, name, phone, email, address };
    }

    async addVehicle(customer_id, model, license_plate, year) {
        const [result] = await pool.query(
            "INSERT INTO vehicles (customer_id, model, license_plate, year) VALUES (?, ?, ?, ?)",
            [customer_id, model, license_plate, year]
        );
        return result.insertId;
    }

    // ================= REPORTS =================
    async getRevenueReport(period = 'daily') {
        let groupBy;
        if (period === 'daily') groupBy = 'DATE(created_at)';
        else if (period === 'weekly') groupBy = 'YEARWEEK(created_at)';
        else groupBy = 'DATE_FORMAT(created_at, "%Y-%m")';
        const [rows] = await pool.query(`
            SELECT ${groupBy} AS period, COUNT(*) AS jobs, SUM(total_price) AS revenue
            FROM tickets WHERE status = 'closed' GROUP BY period ORDER BY period DESC LIMIT 30
        `);
        return rows;
    }

    async getJobLogs(startDate, endDate) {
        const [rows] = await pool.query(`
            SELECT t.id, c.name AS customer, v.model, s.service_name, u.name AS mechanic, t.status, t.total_price, t.created_at
            FROM tickets t
            JOIN customers c ON t.customer_id = c.id
            JOIN vehicles v ON t.vehicle_id = v.id
            LEFT JOIN services s ON t.service_id = s.id
            LEFT JOIN users u ON t.mechanic_id = u.id
            WHERE t.created_at BETWEEN ? AND ?
            ORDER BY t.created_at DESC
        `, [startDate, endDate]);
        return rows;
    }

    // ================= SYSTEM SETTINGS =================
    async getSystemSettings() {
        const [rows] = await pool.query("SELECT setting_key, setting_value FROM system_settings");
        const settings = {};
        rows.forEach(row => settings[row.setting_key] = row.setting_value);
        return settings;
    }

    async updateSystemSettings(settings) {
        for (const [key, value] of Object.entries(settings)) {
            await pool.query(
                "INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?",
                [key, value, value]
            );
        }
        return true;
    }

    // ================= ACTIVITY LOGS =================
    async getActivityLogs(limit = 100) {
        const [rows] = await pool.query(`
            SELECT al.*, u.name AS user_name
            FROM activity_logs al
            LEFT JOIN users u ON al.user_id = u.id
            ORDER BY al.created_at DESC LIMIT ?
        `, [limit]);
        return rows;
    }

    // ================= LEAVE REQUESTS =================
    async getLeaveRequests(status = null) {
        let query = "SELECT lr.*, u.name AS employee_name FROM leave_requests lr JOIN users u ON lr.user_id = u.id";
        if (status) query += " WHERE lr.status = ?";
        query += " ORDER BY lr.created_at DESC";
        const params = status ? [status] : [];
        const [rows] = await pool.query(query, params);
        return rows;
    }

    async createLeaveRequest(userId, startDate, endDate, reason) {
        const [result] = await pool.query(
            "INSERT INTO leave_requests (user_id, start_date, end_date, reason) VALUES (?, ?, ?, ?)",
            [userId, startDate, endDate, reason]
        );
        return result.insertId;
    }

    async updateLeaveStatus(requestId, status) {
        const [result] = await pool.query("UPDATE leave_requests SET status = ? WHERE id = ?", [status, requestId]);
        if (result.affectedRows > 0 && status === 'approved') {
            const [req] = await pool.query("SELECT user_id FROM leave_requests WHERE id = ?", [requestId]);
            const [user] = await pool.query("SELECT email FROM users WHERE id = ?", [req[0].user_id]);
            await sendEmail(user[0].email, 'Leave Request Approved', 'Your leave has been approved.');
        }
        return result.affectedRows > 0;
    }

    // ================= INVENTORY =================
    async getAllInventory() {
        const [rows] = await pool.query("SELECT * FROM inventory ORDER BY part_name");
        return rows;
    }

    async addInventoryItem(part_name, quantity, price, reorder_level = 5) {
        const [result] = await pool.query(
            "INSERT INTO inventory (part_name, quantity, price, reorder_level) VALUES (?, ?, ?, ?)",
            [part_name, quantity, price, reorder_level]
        );
        return { id: result.insertId, part_name, quantity, price, reorder_level };
    }

    async updateInventoryItem(id, part_name, quantity, price, reorder_level) {
        const [result] = await pool.query(
            "UPDATE inventory SET part_name = ?, quantity = ?, price = ?, reorder_level = ? WHERE id = ?",
            [part_name, quantity, price, reorder_level, id]
        );
        return result.affectedRows > 0;
    }

    async deleteInventoryItem(id) {
        const [result] = await pool.query("DELETE FROM inventory WHERE id = ?", [id]);
        return result.affectedRows > 0;
    }

    async getLowStockItems() {
        const [rows] = await pool.query("SELECT * FROM inventory WHERE quantity <= reorder_level");
        return rows;
    }
}

module.exports = new AdminService();