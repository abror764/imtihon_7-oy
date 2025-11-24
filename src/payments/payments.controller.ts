import { Controller, Post, Body, Get, Query, DefaultValuePipe, ParseIntPipe, UsePipes, ValidationPipe, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
@Controller('payments')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class PaymentsController {
  constructor(private service: PaymentsService) { }
  @Post()
  @Roles('admin', 'staff')
  create(@Body() dto: CreatePaymentDto) {
    return this.service.create(dto);
  }
  @Get()
  @Roles('admin', 'staff')
  findAll(@Query('studentId') studentId?: string, @Query('groupId') groupId?: string, @Query('dateFrom') dateFrom?: string, @Query('dateTo') dateTo?: string, @Query('page', new DefaultValuePipe(1), ParseIntPipe) page = 1, @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit = 10) {
    return this.service.findAll({ studentId, groupId, dateFrom, dateTo, page, limit });
  }
}