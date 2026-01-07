const express = require('express');
const router = express.Router();
const {
  getFlowcharts,
  getFlowchart,
  createFlowchart,
  updateFlowchart,
  deleteFlowchart,
  addCollaborator,
} = require('../controllers/flowchartController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getFlowcharts).post(protect, createFlowchart);
router
  .route('/:id')
  .get(protect, getFlowchart)
  .put(protect, updateFlowchart)
  .delete(protect, deleteFlowchart);
router.post('/:id/collaborators', protect, addCollaborator);

module.exports = router;






