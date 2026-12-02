import { Module } from '@nestjs/common';
import { CareNetworkController } from './care-network.controller';
import { CareNetworkService } from './care-network.service';

@Module({
  controllers: [CareNetworkController],
  providers: [CareNetworkService],
  exports: [CareNetworkService],
})
export class CareNetworkModule {}
