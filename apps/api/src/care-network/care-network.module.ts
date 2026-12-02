import { Module } from '@nestjs/common';
import { CareNetworkController } from './care-network.controller';

@Module({
  controllers: [CareNetworkController],
})
export class CareNetworkModule {}
