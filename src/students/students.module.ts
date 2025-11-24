import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { Student } from './student.entity';
import { Group } from '../groups/group.entity';
import { PassportModule } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
@Module({
  imports: [TypeOrmModule.forFeature([Student, Group]), PassportModule],
  controllers: [StudentsController],
  providers: [StudentsService, RolesGuard],
  exports: [StudentsService]
})
export class StudentsModule { }