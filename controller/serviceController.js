// controller/serviceController.js
const workshopService = require('../services/workshopService');

// GET all service rows
exports.getServices = async (req, res, next) => {
    try {
        const services = await workshopService.getAllServices();
        return res.status(200).json({
            success: true,
            count: services.length,
            data: services
        });
    } catch (error) {
        next(error);
    }
};

// POST a new service profile
exports.createNewService = async (req, res, next) => {
    try {
        const { name, price, is_active } = req.body;

        if (!name || price === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Validation error. Service name and price fields are required.'
            });
        }

        const newService = await workshopService.createService({ name, price, is_active });
        return res.status(201).json({
            success: true,
            message: 'Service catalog item registered successfully.',
            data: newService
        });
    } catch (error) {
        next(error);
    }
};

// PUT updates to a service package 
exports.editService = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, price, is_active } = req.body;

        if (!name || price === undefined || is_active === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Validation error. Please provide name, price, and active status.'
            });
        }

        const updatedService = await workshopService.updateService(id, { name, price, is_active });
        return res.status(200).json({
            success: true,
            message: 'Service package data updated successfully.',
            data: updatedService
        });
    } catch (error) {
        next(error);
    }
};

// DELETE a service out of the catalog entirely
exports.removeService = async (req, res, next) => {
    try {
        const { id } = req.params;
        const isDeleted = await workshopService.deleteService(id);

        if (!isDeleted) {
            return res.status(404).json({
                success: false,
                message: 'The targeted service item could not be located.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Service item cleanly deleted from records.'
        });
    } catch (error) {
        next(error);
    }
};