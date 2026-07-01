// services/userService.js
const db = require('../config/db');
class UserService {
    async findUserByEmail(email) {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0]; 
    }
}

module.exports = new UserService();