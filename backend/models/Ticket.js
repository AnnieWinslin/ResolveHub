const { getPool } = require('../config/db');

const TICKET_CATEGORIES = [
  'IT Support',
  'Software',
  'Hardware',
  'Network',
  'HR',
  'Facilities',
  'Access & Security',
  'Other',
];

const TICKET_PRIORITIES = ['Low', 'Medium', 'High'];
const TICKET_STATUSES = ['Open', 'In Progress', 'Resolved'];

const BASE_SELECT = `
  SELECT
    t.id,
    t.ticket_id,
    t.title,
    t.description,
    t.category,
    t.priority,
    t.status,
    t.admin_note,
    t.created_by,
    t.created_at,
    t.updated_at,
    u.name AS user_name,
    u.email AS user_email,
    u.department AS user_department,
    u.role AS user_role
  FROM tickets t
  INNER JOIN users u ON u.id = t.created_by
`;

const formatTicket = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    _id: row.id,
    ticketId: row.ticket_id,
    title: row.title,
    description: row.description,
    category: row.category,
    priority: row.priority,
    status: row.status,
    adminNote: row.admin_note || '',
    createdBy: {
      id: row.created_by,
      _id: row.created_by,
      name: row.user_name,
      email: row.user_email,
      department: row.user_department,
      role: row.user_role,
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

// Generate sequential readable Ticket ID (e.g. RH-1001, RH-1002)
const generateNextTicketId = async (pool) => {
  const [rows] = await pool.query(
    "SELECT COALESCE(MAX(CAST(SUBSTRING(ticket_id, 4) AS UNSIGNED)), 1000) AS max_num FROM tickets WHERE ticket_id LIKE 'RH-%'"
  );
  const nextNumber = Math.max(1001, Number(rows[0]?.max_num || 1000) + 1);
  return `RH-${nextNumber}`;
};

const getStats = async ({ userId = null } = {}) => {
  const pool = getPool();
  const params = [];
  let whereClause = '';

  if (userId !== null) {
    whereClause = 'WHERE created_by = ?';
    params.push(userId);
  }

  const [rows] = await pool.execute(
    `SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'Open' THEN 1 ELSE 0 END) AS open_count,
      SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS in_progress_count,
      SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) AS resolved_count,
      SUM(CASE WHEN priority = 'High' AND status <> 'Resolved' THEN 1 ELSE 0 END) AS high_priority_count
    FROM tickets
    ${whereClause}`,
    params
  );

  const row = rows[0] || {};
  const open = Number(row.open_count || 0);
  const inProgress = Number(row.in_progress_count || 0);

  return {
    total: Number(row.total || 0),
    open,
    inProgress,
    pending: open + inProgress,
    resolved: Number(row.resolved_count || 0),
    highPriority: Number(row.high_priority_count || 0),
  };
};

const findAll = async ({ userId = null, isAdmin = false, status, priority, category, search }) => {
  const pool = getPool();
  const conditions = [];
  const params = [];

  if (!isAdmin && userId !== null) {
    conditions.push('t.created_by = ?');
    params.push(userId);
  }

  if (status === 'Pending') {
    conditions.push("t.status IN ('Open', 'In Progress')");
  } else if (status && TICKET_STATUSES.includes(status)) {
    conditions.push('t.status = ?');
    params.push(status);
  }

  if (priority && TICKET_PRIORITIES.includes(priority)) {
    conditions.push('t.priority = ?');
    params.push(priority);
  }

  if (category && TICKET_CATEGORIES.includes(category)) {
    conditions.push('t.category = ?');
    params.push(category);
  }

  if (search && search.trim()) {
    const pattern = `%${search.trim()}%`;
    if (isAdmin) {
      conditions.push(
        '(t.ticket_id LIKE ? OR t.title LIKE ? OR t.description LIKE ? OR t.category LIKE ? OR u.name LIKE ? OR u.email LIKE ?)'
      );
      params.push(pattern, pattern, pattern, pattern, pattern, pattern);
    } else {
      conditions.push(
        '(t.ticket_id LIKE ? OR t.title LIKE ? OR t.description LIKE ? OR t.category LIKE ?)'
      );
      params.push(pattern, pattern, pattern, pattern);
    }
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.execute(`${BASE_SELECT} ${whereClause} ORDER BY t.created_at DESC, t.id DESC`, params);

  return rows.map(formatTicket);
};

const findById = async (id) => {
  const pool = getPool();
  const [rows] = await pool.execute(`${BASE_SELECT} WHERE t.id = ? LIMIT 1`, [id]);
  return formatTicket(rows[0]);
};

const createTicket = async ({
  ticketId = null,
  title,
  description,
  category = 'IT Support',
  priority = 'Medium',
  status = 'Open',
  createdBy,
  adminNote = '',
  createdAt = null,
}) => {
  const pool = getPool();
  const finalTicketId = ticketId || (await generateNextTicketId(pool));

  let result;
  if (createdAt) {
    [result] = await pool.execute(
      `INSERT INTO tickets (ticket_id, title, description, category, priority, status, created_by, admin_note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [finalTicketId, title.trim(), description.trim(), category, priority, status, createdBy, adminNote.trim(), createdAt]
    );
  } else {
    [result] = await pool.execute(
      `INSERT INTO tickets (ticket_id, title, description, category, priority, status, created_by, admin_note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [finalTicketId, title.trim(), description.trim(), category, priority, status, createdBy, adminNote.trim()]
    );
  }

  return findById(result.insertId);
};

const updateTicket = async (id, { status, priority, adminNote }) => {
  const pool = getPool();
  const fields = [];
  const params = [];

  if (status !== undefined) {
    fields.push('status = ?');
    params.push(status);
  }
  if (priority !== undefined) {
    fields.push('priority = ?');
    params.push(priority);
  }
  if (adminNote !== undefined) {
    fields.push('admin_note = ?');
    params.push(adminNote.trim());
  }

  if (fields.length > 0) {
    params.push(id);
    await pool.execute(`UPDATE tickets SET ${fields.join(', ')} WHERE id = ?`, params);
  }

  return findById(id);
};

const deleteTicket = async (id) => {
  const pool = getPool();
  const [result] = await pool.execute('DELETE FROM tickets WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const countAll = async () => {
  const pool = getPool();
  const [rows] = await pool.query('SELECT COUNT(*) AS count FROM tickets');
  return Number(rows[0]?.count || 0);
};

module.exports = {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  getStats,
  findAll,
  findById,
  createTicket,
  updateTicket,
  deleteTicket,
  countAll,
};
