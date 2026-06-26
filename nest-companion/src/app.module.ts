import { Module } from '@nestjs/common';
import { AgentsController } from './controllers/agents.controller';
import { TicketsController } from './controllers/tickets.controller';
import { TeamsController } from './controllers/teams.controller';

@Module({
  controllers: [AgentsController, TicketsController, TeamsController]
})
export class AppModule {}
