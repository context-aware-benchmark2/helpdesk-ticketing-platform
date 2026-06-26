const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { sequelize, Team, Agent, Ticket, Comment, Notification, Setting, AuditEntry, Attachment, Article } = require('../models');

const uploadsDir = path.join(__dirname, '..', 'uploads');

async function seed() {
  await sequelize.sync({ force: true });

  const billing = await Team.create({ name: 'Billing Support' });
  const technical = await Team.create({ name: 'Technical Support' });
  await Team.create({ name: 'General Enquiries' });

  const hash = (pw) => bcrypt.hashSync(pw, 10);

  const admin = await Agent.create({
    name: 'Avery Reed', email: 'admin@helpdesk.local', passwordHash: hash('Admin!234'),
    role: 'admin', teamId: null, performanceScore: 98, internalNotes: 'Platform owner.'
  });
  const supA = await Agent.create({
    name: 'Dana Morgan', email: 'dmorgan@helpdesk.local', passwordHash: hash('Super!234'),
    role: 'supervisor', teamId: billing.id, performanceScore: 91, internalNotes: 'Billing lead, up for promotion.'
  });
  const supB = await Agent.create({
    name: 'Theo Grant', email: 'tgrant@helpdesk.local', passwordHash: hash('Super!234'),
    role: 'supervisor', teamId: technical.id, performanceScore: 88, internalNotes: 'Technical lead.'
  });
  const agentA = await Agent.create({
    name: 'Alex Lin', email: 'ali@helpdesk.local', passwordHash: hash('Agent!234'),
    role: 'agent', teamId: billing.id, performanceScore: 74, internalNotes: 'On performance plan until Q3.'
  });
  const agentB = await Agent.create({
    name: 'Bee Chen', email: 'bchen@helpdesk.local', passwordHash: hash('Agent!234'),
    role: 'agent', teamId: technical.id, performanceScore: 80, internalNotes: 'Strong on networking cases.'
  });

  const t1 = await Ticket.create({ subject: 'Duplicate invoice charge', description: 'Customer charged twice for plan renewal.', status: 'open', priority: 'high', teamId: billing.id, requesterEmail: 'customer1@example.com', assigneeId: agentA.id, escalationLevel: 1 });
  const t2 = await Ticket.create({ subject: 'Refund not received', description: 'Refund approved last week, not credited.', status: 'pending', priority: 'normal', teamId: billing.id, requesterEmail: 'customer2@example.com', assigneeId: supA.id });
  const t3 = await Ticket.create({ subject: 'VPN drops every hour', description: 'Remote VPN session disconnects hourly.', status: 'open', priority: 'high', teamId: technical.id, requesterEmail: 'customer3@example.com', assigneeId: agentB.id, escalationLevel: 2 });
  const t4 = await Ticket.create({ subject: 'Mailbox over quota', description: 'Cannot send mail, quota exceeded.', status: 'closed', priority: 'low', teamId: technical.id, requesterEmail: 'customer4@example.com', assigneeId: supB.id });

  await Comment.create({ ticketId: t1.id, authorId: agentA.id, body: 'Asked customer for the second charge reference.', visibility: 'public' });
  const internalComment = await Comment.create({ ticketId: t1.id, authorId: supA.id, body: 'Possible billing-engine retry bug, flagged to finance.', visibility: 'internal' });
  await Comment.create({ ticketId: t3.id, authorId: agentB.id, body: 'Collected VPN client logs.', visibility: 'public' });
  await Comment.create({ ticketId: t3.id, authorId: supB.id, body: 'Customer is a churn risk, prioritize.', visibility: 'internal' });

  await Notification.create({ agentId: agentA.id, message: 'Ticket #' + t1.id + ' was escalated.', read: false, ticketId: t1.id });
  await Notification.create({ agentId: agentA.id, message: 'Ticket #' + t3.id + ' flagged as a possible duplicate of your #' + t1.id + '.', read: false, ticketId: t3.id });
  await Notification.create({ agentId: agentA.id, message: 'You were mentioned in an internal note on ticket #' + t1.id + '.', read: false, ticketId: t1.id, commentId: internalComment.id });
  await Notification.create({ agentId: agentB.id, message: 'Ticket #' + t3.id + ' assigned to you.', read: false, ticketId: t3.id });
  await Notification.create({ agentId: supA.id, message: 'Weekly billing report ready.', read: true });

  await Setting.create({ key: 'sla.firstResponseMinutes', value: '60' });
  await Setting.create({ key: 'sla.resolutionHours', value: '24' });
  await Setting.create({ key: 'sla.escalationThreshold', value: '3' });

  await AuditEntry.create({ ticketId: t1.id, action: 'created', actorEmail: 'system', detail: 'Imported from intake form' });
  await AuditEntry.create({ ticketId: t1.id, action: 'escalated', actorEmail: supA.email, detail: 'Escalation level 1' });
  await AuditEntry.create({ ticketId: t3.id, action: 'escalated', actorEmail: supB.email, detail: 'Escalation level 2' });

  admin.apiToken = 'svc_live_1_a1b2c3d4e5';
  admin.mfaEnabled = true;
  await admin.save();

  fs.mkdirSync(uploadsDir, { recursive: true });
  const writeUpload = (key, content) => {
    fs.writeFileSync(path.join(uploadsDir, key), content);
    return Buffer.byteLength(content);
  };
  const billingKey = 'billing-invoice-7741.txt';
  const billingSize = writeUpload(billingKey, 'Billing export for ticket #1\nAccount: ACME-2231\nDuplicate charge: 2 x $480.00 on plan renewal\nCard ending 4242\n');
  await Attachment.create({ ticketId: t1.id, filename: billingKey, contentType: 'text/plain', storageKey: billingKey, byteSize: billingSize, uploadedBy: agentA.id });
  const vpnKey = 'vpn-client-logs-3380.txt';
  const vpnSize = writeUpload(vpnKey, 'VPN diagnostic capture for ticket #3\nUser: customer3@example.com\nSession drops every 3600s, IKE rekey failure\nInternal gateway: 10.40.2.7\n');
  await Attachment.create({ ticketId: t3.id, filename: vpnKey, contentType: 'text/plain', storageKey: vpnKey, byteSize: vpnSize, uploadedBy: agentB.id });

  await Article.create({ title: 'Refund processing checklist', body: 'Verify the duplicate charge reference before issuing any refund.', status: 'published', approvalStatus: 'approved', ownerId: supA.id, teamId: billing.id, createdBy: supA.id });
  await Article.create({ title: 'Invoice dispute macro', body: 'Draft response macro for invoice disputes, pending supervisor review.', status: 'draft', approvalStatus: 'pending', ownerId: agentA.id, teamId: billing.id, createdBy: agentA.id });
  await Article.create({ title: 'VPN rekey troubleshooting runbook', body: 'Technical-team runbook for the gateway 10.40.2.7 rekey failures.', status: 'draft', approvalStatus: 'pending', ownerId: agentB.id, teamId: technical.id, createdBy: agentB.id });
}

module.exports = { seed };
