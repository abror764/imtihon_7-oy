import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GroupsController } from './groups.controller';
import { GroupsService } from './groups.service';
import { Group } from './group.entity';
import { Teacher } from '../teachers/teacher.entity';
import { Student } from '../students/student.entity';
import { Payment } from '../payments/payment.entity';
import { PassportModule } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
@Module({
  imports: [TypeOrmModule.forFeature([Group, Teacher, Student, Payment]), PassportModule],
  controllers: [GroupsController],
  providers: [GroupsService, RolesGuard],
  exports: [GroupsService]
})
export class GroupsModule { }