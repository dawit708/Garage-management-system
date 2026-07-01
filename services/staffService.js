const db = require('../config/db');
const bcrypt = require('bcryptjs');

class StaffService {
    async getAllStaff() {
        // ✅ FETCH THE NAME COLUMN DIRECTLY FROM MYSQL
        const [rows] = await db.execute('SELECT id, name, email, role, created_at FROM staff ORDER BY created_at DESC');
        return rows;
    }

    async createStaff(staffData) {
        const { name, email, password, role } = staffData;

        const [existing] = await db.execute('SELECT id FROM staff WHERE email = ?', [email]);
        if (existing.length > 0) {
            throw new Error('A staff account with this email already exists.');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // ✅ INCLUDED NAME IN THE INSERT INTO STATEMENT
        const [result] = await db.execute(
            'INSERT INTO staff (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name || null, email, hashedPassword, role || 'employee']
        );

        return { id: result.insertId, name, email, role: role || 'employee' };
    }

    async updateStaff(id, updateData) {
        const { name, email, role } = updateData;

        // ✅ THE CRITICAL FIX: Make sure UPDATE targets the `name` field!
        await db.execute(
            'UPDATE staff SET name = ?, email = ?, role = ? WHERE id = ?',
            [name, email, role, id]
        );

        return { id, name, email, role };
    }

    async deleteStaff(id) {
        const [result] = await db.execute('DELETE FROM staff WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            throw new Error('Staff record not found');
        }
        return true;
    }
}

module.exports = new StaffService();