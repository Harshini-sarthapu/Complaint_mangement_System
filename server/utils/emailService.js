const nodemailer = require('nodemailer');

// ═══════════════════════════════════════════════════════════════════════════
// PRODUCTION EMAIL SERVICE - Real Gmail SMTP
// ═══════════════════════════════════════════════════════════════════════════

let transporter = null;
let emailConfigured = false;

// Initialize transporter on module load
const initializeTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('⚠️  EMAIL SYSTEM: Credentials not configured. Set EMAIL_USER and EMAIL_PASS in .env');
    console.log('   📧 Emails will NOT be sent until configured.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
    tls: {
      rejectUnauthorized: false // Allow self-signed certificates
    }
  });

  emailConfigured = true;
  console.log('✅ EMAIL SYSTEM: Configured with Gmail SMTP');
  console.log(`   📧 Sender: ${process.env.EMAIL_USER}`);

  return transporter;
};

// Verify email connection (call on server startup)
const verifyEmailConnection = async () => {
  if (!transporter) {
    initializeTransporter();
  }

  if (!transporter) {
    return { success: false, message: 'Email not configured' };
  }

  try {
    await transporter.verify();
    console.log('✅ EMAIL SYSTEM: Connection verified - Ready to send emails');
    return { success: true, message: 'Email connection verified' };
  } catch (error) {
    console.error('❌ EMAIL SYSTEM: Connection failed -', error.message);
    return { success: false, message: error.message };
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// REUSABLE SEND EMAIL FUNCTION
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Send an email using Gmail SMTP
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} html - HTML content
 * @throws {Error} If email sending fails
 */
const sendEmail = async (to, subject, html) => {
  if (!transporter) {
    initializeTransporter();
  }

  if (!transporter) {
    console.log(`⚠️  Email not sent (not configured): ${subject} → ${to}`);
    return { success: false, message: 'Email not configured' };
  }

  const mailOptions = {
    from: `"${process.env.EMAIL_FROM || 'Complaint Management System'}" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 EMAIL SENT: ${subject}`);
    console.log(`   To: ${to}`);
    console.log(`   Message ID: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`❌ EMAIL FAILED: ${subject}`);
    console.error(`   To: ${to}`);
    console.error(`   Error: ${error.message}`);
    throw error; // Re-throw for caller to handle
  }
};

// Export for external use
exports.sendEmail = sendEmail;
exports.verifyEmailConnection = verifyEmailConnection;

// ═══════════════════════════════════════════════════════════════════════════
// HTML EMAIL TEMPLATE
// ═══════════════════════════════════════════════════════════════════════════

const createEmailTemplate = (title, content, footerText = '') => {
  const dashboardUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f7fa; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { margin: 0; font-size: 24px; }
        .header p { margin: 5px 0 0 0; opacity: 0.9; font-size: 14px; }
        .content { background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .info-box { background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
        .info-box p { margin: 8px 0; }
        .status-badge { display: inline-block; padding: 6px 12px; border-radius: 20px; font-weight: bold; font-size: 14px; }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-progress { background: #dbeafe; color: #1e40af; }
        .status-resolved { background: #d1fae5; color: #065f46; }
        .status-rejected { background: #fee2e2; color: #991b1b; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        .footer a { color: #667eea; text-decoration: none; }
        .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white !important; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin: 10px 0; }
        .priority-high { color: #dc2626; font-weight: bold; }
        .priority-medium { color: #d97706; font-weight: bold; }
        .priority-low { color: #059669; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📋 Complaint Management System</h1>
          <p>Automated Notification</p>
        </div>
        <div class="content">
          ${content}
        </div>
        <div class="footer">
          ${footerText || `
            <p>This is an automated message from the Complaint Management System.</p>
            <p><a href="${dashboardUrl}">Login to Dashboard</a> | Do not reply to this email</p>
          `}
        </div>
      </div>
    </body>
    </html>
  `;
};

// Get status class for styling
const getStatusClass = (status) => {
  switch (status) {
    case 'Pending': return 'status-pending';
    case 'In Progress': return 'status-progress';
    case 'Resolved': return 'status-resolved';
    case 'Rejected': return 'status-rejected';
    default: return 'status-pending';
  }
};

// Get priority class
const getPriorityClass = (priority) => {
  switch (priority) {
    case 'High': return 'priority-high';
    case 'Medium': return 'priority-medium';
    case 'Low': return 'priority-low';
    default: return 'priority-medium';
  }
};

// Format date nicely
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// ═══════════════════════════════════════════════════════════════════════════
// EMAIL FUNCTIONS - STUDENT NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════

// 1. Complaint Registered - Send to Student
exports.sendComplaintRegisteredEmail = async (complaint) => {
  const dashboardUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  const content = `
    <h2>Your Complaint Has Been Registered! ✅</h2>
    <p>Dear <strong>${complaint.name}</strong>,</p>
    <p>Thank you for submitting your complaint. We have received your request and it is now being processed.</p>
    
    <div class="info-box">
      <p><strong>Complaint ID:</strong> ${complaint.complaintId}</p>
      <p><strong>Category:</strong> ${complaint.category}</p>
      <p><strong>Priority:</strong> <span class="${getPriorityClass(complaint.priority)}">${complaint.priority}</span></p>
      <p><strong>Status:</strong> <span class="status-badge status-pending">Pending</span></p>
      <p><strong>Submitted On:</strong> ${formatDate(complaint.createdAt)}</p>
    </div>
    
    <p><strong>Description:</strong></p>
    <p style="background: #f9fafb; padding: 15px; border-radius: 6px;">${complaint.description}</p>
    
    <p>You can track the status of your complaint by logging into your account.</p>
    <p style="text-align: center;">
      <a href="${dashboardUrl}/complaints/${complaint._id}" class="button">Track Your Complaint</a>
    </p>
    <p>We will notify you when there are updates to your complaint.</p>
  `;

  await sendEmail(
    complaint.email,
    `✅ Complaint Registered - ${complaint.complaintId}`,
    createEmailTemplate('Complaint Registered', content)
  );
};

// 2. Status Update - Send to Student
exports.sendStatusUpdateEmail = async (complaint, previousStatus) => {
  const dashboardUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  const content = `
    <h2>Complaint Status Updated 🔄</h2>
    <p>Dear <strong>${complaint.name}</strong>,</p>
    <p>The status of your complaint has been updated.</p>
    
    <div class="info-box">
      <p><strong>Complaint ID:</strong> ${complaint.complaintId}</p>
      <p><strong>Category:</strong> ${complaint.category}</p>
      <p><strong>Previous Status:</strong> <span class="status-badge ${getStatusClass(previousStatus)}">${previousStatus}</span></p>
      <p><strong>New Status:</strong> <span class="status-badge ${getStatusClass(complaint.status)}">${complaint.status}</span></p>
      ${complaint.department !== 'Unassigned' ? `<p><strong>Assigned Department:</strong> ${complaint.department}</p>` : ''}
      ${complaint.assignedTo?.name ? `<p><strong>Assigned Officer:</strong> ${complaint.assignedTo.name}</p>` : ''}
    </div>
    
    ${complaint.remarks && complaint.remarks.length > 0 ? `
      <p><strong>Admin Remarks:</strong></p>
      <p style="background: #f9fafb; padding: 15px; border-radius: 6px;">${complaint.remarks[complaint.remarks.length - 1].text}</p>
    ` : ''}
    
    <p style="text-align: center;">
      <a href="${dashboardUrl}/complaints/${complaint._id}" class="button">View Full Details</a>
    </p>
  `;

  await sendEmail(
    complaint.email,
    `🔄 Status Update - ${complaint.complaintId} [${previousStatus} → ${complaint.status}]`,
    createEmailTemplate('Status Update', content)
  );
};

// 3. Complaint Resolved - Send to Student
exports.sendComplaintResolvedEmail = async (complaint) => {
  const dashboardUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  const content = `
    <h2>Complaint Resolved! 🎉</h2>
    <p>Dear <strong>${complaint.name}</strong>,</p>
    <p>Great news! Your complaint has been resolved.</p>
    
    <div class="info-box">
      <p><strong>Complaint ID:</strong> ${complaint.complaintId}</p>
      <p><strong>Category:</strong> ${complaint.category}</p>
      <p><strong>Status:</strong> <span class="status-badge status-resolved">Resolved</span></p>
      <p><strong>Resolved On:</strong> ${formatDate(new Date())}</p>
      ${complaint.department !== 'Unassigned' ? `<p><strong>Handled By:</strong> ${complaint.department}</p>` : ''}
      ${complaint.assignedTo?.name ? `<p><strong>Resolution Officer:</strong> ${complaint.assignedTo.name}</p>` : ''}
    </div>
    
    ${complaint.remarks && complaint.remarks.length > 0 ? `
      <p><strong>Resolution Details:</strong></p>
      <p style="background: #d1fae5; padding: 15px; border-radius: 6px; border-left: 4px solid #065f46;">${complaint.remarks[complaint.remarks.length - 1].text}</p>
    ` : ''}
    
    <p>Thank you for using our Complaint Management System. Your feedback helps us improve our services.</p>
    <p>If you have any further concerns, please don't hesitate to submit a new complaint.</p>
    
    <p style="text-align: center;">
      <a href="${dashboardUrl}/new-complaint" class="button">Submit New Complaint</a>
    </p>
  `;

  await sendEmail(
    complaint.email,
    `🎉 Complaint Resolved - ${complaint.complaintId}`,
    createEmailTemplate('Complaint Resolved', content)
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// EMAIL FUNCTIONS - ADMIN NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════

// 4. New Complaint Alert - Send to Admin
exports.sendNewComplaintToAdminEmail = async (complaint, adminEmail) => {
  const dashboardUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  const content = `
    <h2>🆕 New Complaint Submitted</h2>
    <p>Dear <strong>Administrator</strong>,</p>
    <p>A new complaint has been submitted and requires your attention.</p>
    
    <div class="info-box">
      <p><strong>Complaint ID:</strong> ${complaint.complaintId}</p>
      <p><strong>Submitted By:</strong> ${complaint.name} (${complaint.email})</p>
      <p><strong>Category:</strong> ${complaint.category}</p>
      <p><strong>Priority:</strong> <span class="${getPriorityClass(complaint.priority)}">${complaint.priority}</span></p>
      <p><strong>Status:</strong> <span class="status-badge status-pending">Pending</span></p>
      <p><strong>Submitted On:</strong> ${formatDate(complaint.createdAt)}</p>
    </div>
    
    <p><strong>Description:</strong></p>
    <p style="background: #f9fafb; padding: 15px; border-radius: 6px;">${complaint.description}</p>
    
    <p style="text-align: center;">
      <a href="${dashboardUrl}/admin/complaints/${complaint._id}" class="button">Review & Assign</a>
    </p>
    
    <p style="margin-top: 20px; color: #6b7280; font-size: 14px;">
      Please review and assign this complaint to an appropriate handler.
    </p>
  `;

  await sendEmail(
    adminEmail,
    `📋 New Complaint - ${complaint.complaintId} [${complaint.priority} Priority]`,
    createEmailTemplate('New Complaint', content)
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// EMAIL FUNCTIONS - ASSIGNED OFFICER NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════

// 5. Assignment Notification - Send to Assigned Officer
exports.sendAssignmentEmail = async (complaint) => {
  const dashboardUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  const content = `
    <h2>New Complaint Assigned to You 📋</h2>
    <p>Dear <strong>${complaint.assignedTo.name}</strong>,</p>
    <p>A complaint has been assigned to you for resolution. Please review and take necessary action.</p>
    
    <div class="info-box">
      <p><strong>Complaint ID:</strong> ${complaint.complaintId}</p>
      <p><strong>Category:</strong> ${complaint.category}</p>
      <p><strong>Priority:</strong> <span class="${getPriorityClass(complaint.priority)}">${complaint.priority}</span></p>
      <p><strong>Status:</strong> <span class="status-badge ${getStatusClass(complaint.status)}">${complaint.status}</span></p>
      <p><strong>Submitted By:</strong> ${complaint.name} (${complaint.email})</p>
      <p><strong>Submitted On:</strong> ${formatDate(complaint.createdAt)}</p>
    </div>
    
    <p><strong>Description:</strong></p>
    <p style="background: #f9fafb; padding: 15px; border-radius: 6px;">${complaint.description}</p>
    
    <p style="text-align: center;">
      <a href="${dashboardUrl}/admin/complaints/${complaint._id}" class="button">View & Resolve</a>
    </p>
    
    <p style="margin-top: 20px; color: #6b7280; font-size: 14px;">
      ⚠️ Please resolve this complaint as soon as possible. You will receive daily reminders until this complaint is resolved.
    </p>
  `;

  await sendEmail(
    complaint.assignedTo.email,
    `🔔 Complaint Assigned - ${complaint.complaintId} [${complaint.priority} Priority]`,
    createEmailTemplate('Complaint Assigned', content)
  );
};

// 6. Resolution Notification - Send to Assigned Officer
exports.sendResolutionConfirmationToOfficer = async (complaint) => {
  if (!complaint.assignedTo?.email) return;

  const content = `
    <h2>Complaint Resolution Confirmed ✅</h2>
    <p>Dear <strong>${complaint.assignedTo.name}</strong>,</p>
    <p>The following complaint has been marked as resolved. Thank you for your prompt action.</p>
    
    <div class="info-box">
      <p><strong>Complaint ID:</strong> ${complaint.complaintId}</p>
      <p><strong>Category:</strong> ${complaint.category}</p>
      <p><strong>Status:</strong> <span class="status-badge status-resolved">Resolved</span></p>
      <p><strong>Resolved On:</strong> ${formatDate(new Date())}</p>
      <p><strong>Originally Submitted By:</strong> ${complaint.name}</p>
    </div>
    
    ${complaint.remarks && complaint.remarks.length > 0 ? `
      <p><strong>Resolution Remarks:</strong></p>
      <p style="background: #d1fae5; padding: 15px; border-radius: 6px; border-left: 4px solid #065f46;">${complaint.remarks[complaint.remarks.length - 1].text}</p>
    ` : ''}
    
    <p>Thank you for your service. Daily reminders for this complaint have been stopped.</p>
  `;

  await sendEmail(
    complaint.assignedTo.email,
    `✅ Resolution Confirmed - ${complaint.complaintId}`,
    createEmailTemplate('Resolution Confirmed', content)
  );
};

// 7. Reminder Email - Send to Assigned Officer (for overdue complaints)
exports.sendReminderEmail = async (complaint, daysPending) => {
  const dashboardUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const urgencyColor = daysPending > 7 ? '#dc2626' : daysPending > 3 ? '#d97706' : '#3b82f6';

  const content = `
    <h2>⏰ Reminder: Pending Complaint</h2>
    <p>Dear <strong>${complaint.assignedTo.name}</strong>,</p>
    <p>This is a reminder that the following complaint is still pending and requires your attention.</p>
    
    <div style="background: #fef3c7; border-left: 4px solid ${urgencyColor}; padding: 15px; border-radius: 8px; margin: 20px 0;">
      <p style="margin: 0; font-size: 18px; font-weight: bold; color: ${urgencyColor};">
        📅 Pending for ${daysPending} day${daysPending > 1 ? 's' : ''}
      </p>
    </div>
    
    <div class="info-box">
      <p><strong>Complaint ID:</strong> ${complaint.complaintId}</p>
      <p><strong>Category:</strong> ${complaint.category}</p>
      <p><strong>Priority:</strong> <span class="${getPriorityClass(complaint.priority)}">${complaint.priority}</span></p>
      <p><strong>Current Status:</strong> <span class="status-badge ${getStatusClass(complaint.status)}">${complaint.status}</span></p>
      <p><strong>Submitted By:</strong> ${complaint.name}</p>
    </div>
    
    <p><strong>Description:</strong></p>
    <p style="background: #f9fafb; padding: 15px; border-radius: 6px;">${complaint.description}</p>
    
    <p style="text-align: center;">
      <a href="${dashboardUrl}/admin/complaints/${complaint._id}" class="button">Take Action Now</a>
    </p>
    
    <p style="margin-top: 20px; color: #6b7280; font-size: 14px;">
      This reminder will be sent daily until the complaint is resolved or rejected.
    </p>
  `;

  await sendEmail(
    complaint.assignedTo.email,
    `⏰ Reminder: Complaint ${complaint.complaintId} - Pending ${daysPending} days [${complaint.priority}]`,
    createEmailTemplate('Complaint Reminder', content)
  );
};

// Initialize on module load
initializeTransporter();
