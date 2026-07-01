const twilio = require('twilio');
const pool = require('../config/db');

async function getTwilioConfig() {
    const [rows] = await pool.query("SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN ('twilio_sid', 'twilio_token', 'twilio_phone')");
    const config = {};
    rows.forEach(row => {
        if (row.setting_key === 'twilio_sid') config.accountSid = row.setting_value;
        if (row.setting_key === 'twilio_token') config.authToken = row.setting_value;
        if (row.setting_key === 'twilio_phone') config.from = row.setting_value;
    });
    return config;
}

async function sendSMS(to, message) {
    try {
        const config = await getTwilioConfig();
        if (!config.accountSid) {
            console.log('Twilio not configured, SMS would be sent:', { to, message });
            return;
        }
        const client = twilio(config.accountSid, config.authToken);
        await client.messages.create({ body: message, to, from: config.from });
        console.log(`SMS sent to ${to}`);
    } catch (error) {
        console.error('SMS error:', error);
    }
}

module.exports = { sendSMS };