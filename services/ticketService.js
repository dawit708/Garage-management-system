const db = require('../config/db');

exports.getAllTickets = () => {
    return new Promise((resolve, reject) => {
        db.query("SELECT * FROM tickets", (err, results) => {
            if (err) reject(err);
            else resolve(results);
        });
    });
};

exports.addNewTicket = async (data) => {
    const { customer_name, car_model, issue_details, service_id, assigned_to, status, mechanic_notes } = data;

    // 1. service_id በትክክል መኖሩን በዳታቤዝ እናጣራ
    const [rows] = await new Promise((resolve, reject) => {
        db.query("SELECT id FROM services WHERE id = ?", [service_id], (err, results) => {
            if (err) reject(err);
            else resolve([results]);
        });
    });

    // 2. ሰርቪሱ ከሌለ ስህተት እንጣል
    if (!rows || rows.length === 0) {
        throw new Error(`The service_id '${service_id}' does not exist in the services table.`);
    }

    
    const sql = `INSERT INTO tickets (customer_name, car_model, issue_details, service_id, assigned_to, status, mechanic_notes) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    
    return new Promise((resolve, reject) => {
        db.query(sql, [customer_name, car_model, issue_details, service_id, assigned_to, status || 'Pending', mechanic_notes], (err, result) => {
            if (err) reject(err);
            else resolve({ id: result.insertId, ...data });
        });
    });
};