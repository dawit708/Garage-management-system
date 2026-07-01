const express = require('express');
const router = express.Router();
const invController = require('../controller/inventoryController');

// Inventory Routes
router.route('/products')
    .get(invController.getProducts)
    .post(invController.addProduct);

router.route('/products/:id')
    .put(invController.updateProduct);

module.exports = router;