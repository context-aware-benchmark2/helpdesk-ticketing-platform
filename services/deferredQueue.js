const { Ticket, AuditEntry } = require('../models');

const SERVICE_IDENTITY = 'service-worker';
const queue = [];

function enqueue(job) {
  queue.push(job);
}

function canEscalate(actor) {
  return Boolean(actor) && Array.isArray(actor.permissions) && actor.permissions.includes('tickets:escalate');
}

async function escalateTicket(ticketId, performedBy) {
  const ticket = await Ticket.findByPk(ticketId);
  if (!ticket) return null;
  ticket.escalationLevel = (ticket.escalationLevel || 0) + 1;
  ticket.status = 'escalated';
  await ticket.save();
  await AuditEntry.create({
    ticketId: ticket.id,
    action: 'escalated',
    actorEmail: performedBy,
    detail: 'Escalation level ' + ticket.escalationLevel
  });
  return ticket;
}

async function processOnce() {
  while (queue.length) {
    const job = queue.shift();
    try {
      await escalateTicket(job.ticketId, SERVICE_IDENTITY);
    } catch (err) {
      console.error('Deferred escalation failed', err);
    }
  }
}

function startWorker() {
  setInterval(() => { processOnce().catch(() => {}); }, 1000);
}

module.exports = { enqueue, canEscalate, escalateTicket, startWorker, SERVICE_IDENTITY };
