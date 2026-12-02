import { Module } from '@nestjs/common';
import { RolesGuard } from '../rbac/roles';
import { SchemesController } from './schemes.controller';
import { SchemesService } from './schemes.service';

@Module({
  controllers: [SchemesController],
  providers: [SchemesService, RolesGuard],
  exports: [SchemesService],
})
export class SchemesModule {}
