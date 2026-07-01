const db = require('../config/db');

// የሰራተኞችን ዝርዝር ስም ብቻ ለመላክ
exports.getStaffDropdown = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT id, name FROM staff");
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ሪፖርት ለመላክ
exports.sendReport = async (req, res) => {
    try {
        const { sender_id, receiver_id, subject, message, report_type } = req.body;
        const sql = "INSERT INTO reports (sender_id, receiver_id, subject, message, report_type) VALUES (?, ?, ?, ?, ?)";
        await db.query(sql, [sender_id, receiver_id, subject, message, report_type]);
        res.status(201).json({ success: true, message: "Report sent" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// የደረሱ ሪፖርቶች
exports.getMyReports = async (req, res) => {
    try {
        const [rows] = await db.query(`SELECT r.*, s.name as sender_name FROM reports r JOIN staff s ON r.sender_id = s.id WHERE r.receiver_id = ? ORDER BY created_at DESC`, [req.params.userId]);
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};