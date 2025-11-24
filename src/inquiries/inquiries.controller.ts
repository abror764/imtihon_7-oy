import { Controller, Post, Body, Get, Query, DefaultValuePipe, ParseIntPipe, Param, Put, Delete, UsePipes, ValidationPipe, UseGuards } from '@nestjs/common';
import { InquiriesService } from './inquiries.service';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { UpdateInquiryDto } from './dto/update-inquiry.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
@Controller('inquiries')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class InquiriesController {
  constructor(private service: InquiriesService) { }
  @Post()
  @Roles('admin', 'staff')
  create(@Body() dto: CreateInquiryDto) {
    return this.service.create(dto);
  }
  @Get()
  @Roles('admin', 'staff')
  findAll(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number, @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number, @Query('filter') filter?: 'today' | 'last10') {
    return this.service.findAll(page, limit, filter);
  }
  @Get(':id')
  @Roles('admin', 'staff')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
  @Put(':id')
  @Roles('admin', 'staff')
  update(@Param('id') id: string, @Body() dto: UpdateInquiryDto) {
    return this.service.update(id, dto);
  }
  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}