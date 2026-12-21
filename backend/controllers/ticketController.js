const Ticket = require('../models/Ticket');
const { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } = require('../models/Ticket');

const parseTicketId = (rawId) => {
  const numericId = Number(rawId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }
  return numericId;
};

// @desc    Get dashboard ticket statistics (role-aware)
// @route   GET /api/tickets/stats
// @access  Private
const getTicketStats = async (req, res, next) => {
  try {
    const userId = req.user.role === 'admin' ? null : req.user.id;
    const stats = await Ticket.getStats({ userId });

    return res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tickets list (Employee: own tickets, Admin: all tickets)
// @route   GET /api/tickets
// @access  Private
const getTickets = async (req, res, next) => {
  try {
    const { status, priority, category, search } = req.query;
    const tickets = await Ticket.findAll({
      userId: req.user.id,
      isAdmin: req.user.role === 'admin',
      status,
      priority,
      category,
      search,
    });

    return res.status(200).json({
      success: true,
      count: tickets.length,
      tickets,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single ticket details by ID
// @route   GET /api/tickets/:id
// @access  Private (Owner or Admin)
const getTicketById = async (req, res, next) => {
  try {
    const ticketId = parseTicketId(req.params.id);
    if (!ticketId) {
      return res.status(400).json({ success: false, message: 'Invalid ticket ID.' });
    }

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    // Ensure employees can only view their own tickets
    if (req.user.role !== 'admin' && ticket.createdBy.id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own tickets.',
      });
    }

    return res.status(200).json({
      success: true,
      ticket,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new support ticket
// @route   POST /api/tickets
// @access  Private
const createTicket = async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title || title.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Ticket title must be at least 3 characters long.',
      });
    }
    if (!description || description.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Ticket description must be at least 10 characters long.',
      });
    }
    if (title.trim().length > 120) {
      return res.status(400).json({
        success: false,
        message: 'Title cannot exceed 120 characters.',
      });
    }
    if (description.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Description cannot exceed 2000 characters.',
      });
    }
    if (category && !TICKET_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid category.',
      });
    }
    if (priority && !TICKET_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: 'Priority must be Low, Medium, or High.',
      });
    }

    const ticket = await Ticket.createTicket({
      title: title.trim(),
      description: description.trim(),
      category: category || 'IT Support',
      priority: priority || 'Medium',
      status: 'Open',
      createdBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: `Ticket ${ticket.ticketId} created successfully.`,
      ticket,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update ticket status, priority, or admin note (Admin only)
// @route   PUT /api/tickets/:id
// @access  Private/Admin
const updateTicket = async (req, res, next) => {
  try {
    const ticketId = parseTicketId(req.params.id);
    if (!ticketId) {
      return res.status(400).json({ success: false, message: 'Invalid ticket ID.' });
    }

    const existing = await Ticket.findById(ticketId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    const { status, priority, adminNote } = req.body;
    const updates = {};

    if (status !== undefined) {
      if (!TICKET_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be Open, In Progress, or Resolved.',
        });
      }
      updates.status = status;
    }

    if (priority !== undefined) {
      if (!TICKET_PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: 'Priority must be Low, Medium, or High.',
        });
      }
      updates.priority = priority;
    }

    if (adminNote !== undefined) {
      if (typeof adminNote !== 'string' || adminNote.length > 1000) {
        return res.status(400).json({
          success: false,
          message: 'Admin note must be a string up to 1000 characters.',
        });
      }
      updates.adminNote = adminNote;
    }

    const updatedTicket = await Ticket.updateTicket(ticketId, updates);

    return res.status(200).json({
      success: true,
      message: `Ticket ${updatedTicket.ticketId} updated successfully.`,
      ticket: updatedTicket,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a ticket (Admin only)
// @route   DELETE /api/tickets/:id
// @access  Private/Admin
const deleteTicket = async (req, res, next) => {
  try {
    const ticketId = parseTicketId(req.params.id);
    if (!ticketId) {
      return res.status(400).json({ success: false, message: 'Invalid ticket ID.' });
    }

    const existing = await Ticket.findById(ticketId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    await Ticket.deleteTicket(ticketId);

    return res.status(200).json({
      success: true,
      message: `Ticket ${existing.ticketId} deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTicketStats,
  getTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
};
