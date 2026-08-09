const express = require('express');
const router = express.Router();
const centralController = require('../controller/central.controller.js');
const { authUser, isCentralAdmin } = require('../middleware/auth.middleware.js');

// Protect all central routes with authUser and isCentralAdmin middleware
router.use(authUser, isCentralAdmin);

router.get('/stats', centralController.getOverallStats);
router.get('/panchayats', centralController.getAllPanchayats);
router.post('/panchayats', centralController.createPanchayat);
router.get('/panchayats/:id', centralController.getPanchayatDetails);
router.patch('/panchayats/:id/status', centralController.updatePanchayatStatus);
router.get('/dustbins', centralController.getAllDustbins);

module.exports = router;
