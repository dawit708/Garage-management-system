// models/User.js
const db = require('../config/db'); // Your MAMP connection pool

class User {
    // Find user in MAMP database by email
    static async findByEmail(email) {
        try {
            const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
            return rows[0]; // Returns the user row or undefined
        } catch (error) {
            throw error;
        }
    }

    // Compare passwords (plain-text for now since your DB uses 'admin123')
    static async comparePassword(inputPassword, storedPassword) {
        return inputPassword === storedPassword;
    }
}

module.exports = User;