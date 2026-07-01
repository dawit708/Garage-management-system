const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const [rows] = await db.query("SELECT * FROM employees WHERE email = ?", [email]);
        
        if (rows.length === 0) return res.status(401).json({ message: "Invalid email" });

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) return res.status(401).json({ message: "Invalid password" });

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.json({
            message: "Login successful",
            user: { id: user.id, name: user.name, role: user.role },
            token
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};