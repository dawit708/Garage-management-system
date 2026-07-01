const staffService = require('../services/staffService');

exports.getStaffList = async (req, res) => {
    try {
        const records = await staffService.getAllStaff();
        return res.status(200).json({ success: true, data: records });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

exports.addNewStaff = async (req, res) => {
    try {
        const { email, password, role } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }
        const newRecord = await staffService.createStaff({ email, password, role });
        return res.status(201).json({ success: true, data: newRecord });
    } catch (error) {
        return res.status(400).json({ success: false, message: error.message });
    }
};

exports.modifyStaff = async (req, res) => {
    try {
        const updatedRecord = await staffService.updateStaff(req.params.id, req.body);
        return res.status(200).json({ success: true, data: updatedRecord });
    } catch (error) {
        return res.status(400).json({ success: false, message: error.message });
    }
};

exports.removeStaff = async (req, res) => {
    try {
        await staffService.deleteStaff(req.params.id);
        return res.status(200).json({ success: true, message: 'Staff member removed successfully' });
    } catch (error) {
        return res.status(404).json({ success: false, message: error.message });
    }
};