const ticketService = require('../services/ticketService');

exports.createTicket = async (req, res) => {
    try {
        // req.body ካልመጣ Error ይወረውራል
        if (!req.body.customer_name) throw new Error("Customer name is required");
        
        const newTicket = await ticketService.addNewTicket(req.body);
        res.status(201).json({ success: true, data: newTicket });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

exports.getTickets = async (req, res) => {
    try {
        const tickets = await ticketService.getAllTickets();
        res.status(200).json({ success: true, data: tickets });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};