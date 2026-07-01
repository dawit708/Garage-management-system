
const router = require('express').Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
require('dotenv').config();

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Check if user exists
        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // 2. Compare password
        const isMatch = await User.comparePassword(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // 3. Generate JWT token (Make sure JWT_SECRET is in your .env file!)
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'my_super_secret_key_123',
            { expiresIn: '1d' }
        );

        // 4. APPROVED FIX: Send user data WITH a message property!
        res.json({
            message: "Login successful!", // Added this so React doesn't crash
            user: {
                id: user.id,
                email: user.email,
                role: user.role
            },
            token
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
});

// Test route to check if backend is alive (http://localhost:5000/api/users/test)
router.get('/test', (req, res) => {
    res.json({ success: true, message: 'Backend is reachable' });
});

module.exports = router;