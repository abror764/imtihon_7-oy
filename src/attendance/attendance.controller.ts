import { Controller, Post, Body, Get, Query, UsePipes, ValidationPipe, UseGuards } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
@Controller('attendance')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class AttendanceController {
  constructor(private service: AttendanceService) { }
  @Post()
  @Roles('admin', 'staff')
  submit(@Body() dto: CreateAttendanceDto) {
    return this.service.submit(dto);
  }
  @Get()
  @Roles('admin', 'staff')
  find(@Query('groupId') groupId?: string, @Query('date') date?: string) {
    return this.service.find(groupId, date);
  }
}