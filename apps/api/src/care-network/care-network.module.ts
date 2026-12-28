import { Module } from '@nestjs/common';
import { CareNetworkController } from './care-network.controller';
import { CareNetworkService } from './care-network.service';
import { LiveWorkflowsController } from './live-workflows.controller';
import { LiveWorkflowsService } from './live-workflows.service';

@Module({
  controllers: [CareNetworkController, LiveWorkflowsController],
  providers: [CareNetworkService, LiveWorkflowsService],
  exports: [CareNetworkService, LiveWorkflowsService],
})
export class CareNetworkModule {}
