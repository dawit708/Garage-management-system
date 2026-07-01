const express = require('express');
const router = express.Router();

const staffController = require('../controller/staffController'); 
const serviceController = require('../controller/serviceController');
const { getTickets, createTicket } = require('../controller/ticketController');
const customerController = require('../controller/customerController');
const invController = require('../controller/inventoryController');
const leaveController = require('../controller/leaveController');


// 👥 Staff Management
router.route('/staff')
    .get(staffController.getStaffList)
    .post(staffController.addNewStaff);

router.route('/staff/:id')
    .put(staffController.modifyStaff)
    .delete(staffController.removeStaff);

// 🛠️ Services Management
router.route('/services')
    .get(serviceController.getServices)
    .post(serviceController.createNewService);

router.route('/services/:id')
    .put(serviceController.editService)
    .delete(serviceController.removeService);

// 🎫 Ticket Management
router.route('/tickets')
    .get(getTickets)
    .post(createTicket);

// 👤 Customer Management
router.route('/customers')
    .get(customerController.getCustomers)
    .post(customerController.addCustomer);

router.route('/customers/:id')
    .put(customerController.updateCustomer)
    .delete(customerController.removeCustomer);
    // productes managemnt systems 
    router.route('/products')
    .get(invController.getProducts)
    .post(invController.addProduct);

    router.route('/products/:id')
    .put(invController.updateProduct)
    .delete(invController.deleteProduct);
    router.get('/inventory/dropdowns', invController.getDropdownData);
    // leave request managements systems 
    // worker ok
router.post('/leave/request', leaveController.requestLeave);

// for admin request 
router.get('/leaves', leaveController.getAllLeaveRequests);
router.put('/leaves/:id/status', leaveController.updateLeaveStatus);


module.exports = router;