const dotenv = require('dotenv');
const { connectDB, closeDB } = require('./config/db');
const User = require('./models/User');
const Ticket = require('./models/Ticket');

dotenv.config();

const seedUsers = [
  {
    name: 'Ananya Sharma',
    email: 'admin@resolvehub.com',
    password: 'Admin@123',
    role: 'admin',
    department: 'IT Administration',
  },
  {
    name: 'Rahul Verma',
    email: 'rahul@resolvehub.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Software Engineering',
  },
  {
    name: 'Priya Nair',
    email: 'priya@resolvehub.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Human Resources',
  },
];

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Checking existing demo users...');
    const userMap = {};

    for (const userData of seedUsers) {
      let user = await User.findByEmail(userData.email);
      if (!user) {
        user = await User.createUser(userData);
        console.log(`Created ${user.role}: ${user.email}`);
      } else {
        console.log(`Skipped existing user: ${user.email}`);
      }
      userMap[userData.email] = user;
    }

    const existingTicketsCount = await Ticket.countAll();
    if (existingTicketsCount > 0) {
      console.log(`Database already has ${existingTicketsCount} ticket(s). Skipping ticket seed.`);
    } else {
      const rahul = userMap['rahul@resolvehub.com'];
      const priya = userMap['priya@resolvehub.com'];

      const sampleTickets = [
        {
          ticketId: 'RH-1001',
          title: 'Laptop battery draining rapidly',
          description:
            'My work laptop loses charge within 45 minutes even on battery saver mode. Requesting battery diagnostic or replacement.',
          category: 'Hardware',
          priority: 'High',
          status: 'Open',
          createdBy: rahul.id,
          adminNote: '',
          createdAt: daysAgo(1),
        },
        {
          ticketId: 'RH-1002',
          title: 'Unable to connect to company VPN',
          description:
            'Since yesterday morning the VPN client gets stuck at "Authenticating" while working from home. Restarting the laptop did not help.',
          category: 'Network',
          priority: 'High',
          status: 'In Progress',
          createdBy: rahul.id,
          adminNote: 'Network team is resetting your VPN certificate and checking gateway logs.',
          createdAt: daysAgo(3),
        },
        {
          ticketId: 'RH-1003',
          title: 'Request Visual Studio Enterprise license',
          description:
            'I need access to Visual Studio Enterprise for debugging the upcoming .NET integration module for Q1.',
          category: 'Software',
          priority: 'Medium',
          status: 'Resolved',
          createdBy: rahul.id,
          adminNote: 'License key assigned to your corporate email account. Please sign in to activate.',
          createdAt: daysAgo(7),
        },
        {
          ticketId: 'RH-1004',
          title: 'Payroll portal password reset',
          description:
            'I am locked out of the HR payroll portal after three unsuccessful login attempts. Please unlock my account.',
          category: 'Access & Security',
          priority: 'Medium',
          status: 'Open',
          createdBy: priya.id,
          adminNote: '',
          createdAt: daysAgo(2),
        },
        {
          ticketId: 'RH-1005',
          title: 'Conference room projector flickering',
          description:
            'The projector in Meeting Room B (3rd floor) flickers green intermittently during HDMI presentations.',
          category: 'Facilities',
          priority: 'Low',
          status: 'In Progress',
          createdBy: priya.id,
          adminNote: 'Replacement HDMI cable ordered; technician scheduled for tomorrow morning.',
          createdAt: daysAgo(4),
        },
        {
          ticketId: 'RH-1006',
          title: 'Update emergency contact details in HRMS',
          description:
            'Need assistance updating my emergency contact phone number because the self-service form shows a validation error.',
          category: 'HR',
          priority: 'Low',
          status: 'Resolved',
          createdBy: priya.id,
          adminNote: 'Updated manually in HRMS and bug reported to portal vendor.',
          createdAt: daysAgo(9),
        },
        {
          ticketId: 'RH-1007',
          title: 'Outlook email sync failing on mobile',
          description:
            'New emails stopped syncing on my company-approved mobile device after changing my Windows password.',
          category: 'IT Support',
          priority: 'Medium',
          status: 'Open',
          createdBy: rahul.id,
          adminNote: '',
          createdAt: daysAgo(0),
        },
        {
          ticketId: 'RH-1008',
          title: 'Shared drive permission request for Q1 audits',
          description:
            'Please grant read-only access to the \\\\fileserver\\HR-Audits-2026 folder for my employee account.',
          category: 'Access & Security',
          priority: 'High',
          status: 'Resolved',
          createdBy: priya.id,
          adminNote: 'Read-only access granted and confirmed by department manager.',
          createdAt: daysAgo(12),
        },
      ];

      for (const sample of sampleTickets) {
        await Ticket.createTicket(sample);
      }
      console.log(`Seeded ${sampleTickets.length} sample tickets into MySQL.`);
    }

    console.log('\n--- ResolveHub Demo Credentials ---');
    console.log('Admin    : admin@resolvehub.com / Admin@123');
    console.log('Employee : rahul@resolvehub.com / Employee@123');
    console.log('Employee : priya@resolvehub.com / Employee@123');
    console.log('-----------------------------------\n');

    await closeDB();
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error.message);
    await closeDB();
    process.exit(1);
  }
};

seedDatabase();
