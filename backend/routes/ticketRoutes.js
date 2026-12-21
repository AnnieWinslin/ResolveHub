const express = require('express');
const {
  getTicketStats,
  getTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
} = require('../controllers/ticketController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// All ticket routes require authentication
router.use(protect);

// Keep /stats before /:id so Express doesn't treat "stats" as an ID
router.get('/stats', getTicketStats);

router.route('/').get(getTickets).post(createTicket);

router
  .route('/:id')
  .get(getTicketById)
  .put(authorize('admin'), updateTicket)
  .delete(authorize('admin'), deleteTicket);

module.exports = router;
