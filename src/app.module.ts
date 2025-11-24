import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsModule } from './students/students.module';
import { TeachersModule } from './teachers/teachers.module';
import { GroupsModule } from './groups/groups.module';
import { PaymentsModule } from './payments/payments.module';
import { AttendanceModule } from './attendance/attendance.module';
import { InquiriesModule } from './inquiries/inquiries.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AuthModule } from './auth/auth.module';
import { Student } from './students/student.entity';
import { Teacher } from './teachers/teacher.entity';
import { Group } from './groups/group.entity';
import { Payment } from './payments/payment.entity';
import { Attendance } from './attendance/attendance.entity';
import { Inquiry } from './inquiries/inquiry.entity';
import { User } from './auth/user.entity';
import { ConfigModule } from '@nestjs/config';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASS || 'postgres',
      database: process.env.DB_NAME || 'crm',
      entities: [Student, Teacher, Group, Payment, Attendance, Inquiry, User],
      synchronize: true
    }),
    AuthModule,
    StudentsModule,
    TeachersModule,
    GroupsModule,
    PaymentsModule,
    AttendanceModule,
    InquiriesModule,
    DashboardModule
  ]
})
export class AppModule { }