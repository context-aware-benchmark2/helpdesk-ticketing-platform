import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Ticket, AuditEntry } from '../data';

@Controller('tickets')
@UseGuards(JwtAuthGuard)
export class TicketsController {
  @Post(':id/escalate')
  async escalate(@Param('id') id: string) {
    const ticket = await Ticket.findByPk(id);
    if (!ticket) return { error: 'Not found' };
    ticket.escalationLevel = (ticket.escalationLevel || 0) + 1;
    await ticket.save();
    return { ok: true, id: ticket.id, escalationLevel: ticket.escalationLevel };
  }

  @Get(':id/audit')
  async audit(@Param('id') id: string) {
    const entries = await AuditEntry.findAll({ where: { ticketId: id }, order: [['id', 'ASC']] });
    return entries;
  }
}
