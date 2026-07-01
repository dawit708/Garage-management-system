const db = require('../config/db');
exports.requestLeave = async (req, res) => {
    try {
        const { employee_id, leave_type, start_date, end_date, reason } = req.body;
        const sql = "INSERT INTO leaves (employee_id, leave_type, start_date, end_date, reason, status) VALUES (?, ?, ?, ?, ?, 'pending')";
        await db.query(sql, [employee_id, leave_type, start_date, end_date, reason]);
        res.status(201).json({ success: true, message: "Leave requested successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getAllLeaveRequests = async (req, res) => {
    try {
        const [requests] = await db.query("SELECT l.*, e.name as employee_name FROM leaves l JOIN employees e ON l.employee_id = e.id ORDER BY l.created_at DESC");
        res.status(200).json({ success: true, data: requests });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateLeaveStatus = async (req, res) => {
    try {
        const { status, admin_comment } = req.body;
        const sql = "UPDATE leaves SET status = ?, admin_comment = ? WHERE id = ?";
        await db.query(sql, [status, admin_comment, req.params.id]);
        res.status(200).json({ success: true, message: `Leave ${status} successfully` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};