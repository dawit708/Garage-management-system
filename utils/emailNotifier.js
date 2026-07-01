const nodemailer = require('nodemailer');
const pool = require('../config/db');

async function getSmtpConfig() {
    const [rows] = await pool.query("SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN ('smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass')");
    const config = {};
    rows.forEach(row => {
        if (row.setting_key === 'smtp_host') config.host = row.setting_value;
        if (row.setting_key === 'smtp_port') config.port = parseInt(row.setting_value);
        if (row.setting_key === 'smtp_user') config.auth = { user: row.setting_value, pass: '' };
        if (row.setting_key === 'smtp_pass') config.auth.pass = row.setting_value;
    });
    return config;
}

async function sendEmail(to, subject, text) {
    try {
        const config = await getSmtpConfig();
        if (!config.host) {
            console.log('SMTP not configured, email would be sent:', { to, subject, text });
            return;
        }
        const transporter = nodemailer.createTransporter(config);
        await transporter.sendMail({ from: config.auth.user, to, subject, text });
        console.log(`Email sent to ${to}`);
    } catch (error) {
        console.error('Email error:', error);
    }
}

module.exports = { sendEmail };