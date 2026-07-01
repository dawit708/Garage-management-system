// controllers/userController.js
const userService = require('../services/userService');
class UserController {
    async login(req, res) {
        try {
            const { email, password } = req.body;

            // 1. Check if email and password were provided
            if (!email || !password) {
                return res.status(400).json({ message: "Please provide email and password" });
            }

            // 2. Find the user in the database
            const user = await userService.findUserByEmail(email);

            // 3. If user doesn't exist or password doesn't match
            if (!user || user.password !== password) {
                return res.status(401).json({ message: "Invalid email or password" });
            }

            // 4. Login successful! Send user details back (including their role)
            return res.status(200).json({
                message: "Login successful!",
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role // 'admin', 'manager', or 'employee'
                }
            });

        } catch (error) {
            console.error("Login Error:", error);
            return res.status(500).json({ message: "Internal server error" });
        }
    }
}

module.exports = new UserController();