import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Student } from '../students/student.entity';
import { Group } from '../groups/group.entity';
import { Payment } from '../payments/payment.entity';
import { PassportModule } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
@Module({
  imports: [TypeOrmModule.forFeature([Student, Group, Payment]), PassportModule],
  controllers: [DashboardController],
  providers: [DashboardService, RolesGuard],
  exports: [DashboardService]
})
export class DashboardModule { }