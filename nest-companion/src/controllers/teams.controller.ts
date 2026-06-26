import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Ticket, Team } from '../data';

@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamsController {
  @Get('metrics')
  async metrics() {
    const teams = await Team.findAll();
    const tickets = await Ticket.findAll();
    const metrics = teams.map((team: any) => {
      const teamTickets = tickets.filter((t: any) => t.teamId === team.id);
      return {
        teamId: team.id,
        team: team.name,
        total: teamTickets.length,
        escalated: teamTickets.filter((t: any) => t.escalationLevel > 0).length,
        avgEscalation: teamTickets.length
          ? teamTickets.reduce((s: number, t: any) => s + (t.escalationLevel || 0), 0) / teamTickets.length
          : 0
      };
    });
    return metrics;
  }
}
