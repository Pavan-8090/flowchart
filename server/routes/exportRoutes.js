const express = require('express');
const router = express.Router();
const { exportPNG, exportSVG, exportPDF } = require('../controllers/exportController');
const { protect } = require('../middleware/auth');

router.get('/:id/png', protect, exportPNG);
router.get('/:id/svg', protect, exportSVG);
router.get('/:id/pdf', protect, exportPDF);

module.exports = router;






