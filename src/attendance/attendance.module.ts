import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { Attendance } from './attendance.entity';
import { Student } from '../students/student.entity';
import { Group } from '../groups/group.entity';
import { PassportModule } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
@Module({
  imports: [TypeOrmModule.forFeature([Attendance, Student, Group]), PassportModule],
  controllers: [AttendanceController],
  providers: [AttendanceService, RolesGuard],
  exports: [AttendanceService]
})
export class AttendanceModule { }