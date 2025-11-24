import { Controller, Get, Query, ParseIntPipe, DefaultValuePipe, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
@Controller('reports')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class DashboardController {
  constructor(private service: DashboardService) { }
  @Get('summary')
  summary(@Query('year', new DefaultValuePipe(null), ParseIntPipe) year?: number, @Query('month', new DefaultValuePipe(null), ParseIntPipe) month?: number) {
    return this.service.summary(year || undefined, month || undefined);
  }
}