const express = require('express');
const router = express.Router();
const ticketController = require('../controller/ticketController');

router.post('/tickets', ticketController.createTicket);

module.exports = router;