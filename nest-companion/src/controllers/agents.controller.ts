import { Controller, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Agent } from '../data';

@Controller('admin/agents')
@UseGuards(JwtAuthGuard)
export class AgentsController {
  @Post(':id/suspend')
  async suspend(@Param('id') id: string) {
    const agent = await Agent.findByPk(id);
    if (!agent) return { error: 'Not found' };
    agent.active = false;
    await agent.save();
    return { ok: true, id: agent.id, active: agent.active };
  }
}
