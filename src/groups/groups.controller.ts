import { Controller, Post, Body, Get, Query, DefaultValuePipe, ParseIntPipe, Param, Put, Delete, UsePipes, ValidationPipe, UseGuards } from '@nestjs/common';
import { GroupsService } from './groups.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
@Controller('groups')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class GroupsController {
  constructor(private service: GroupsService) { }
  @Post()
  @Roles('admin', 'staff')
  create(@Body() dto: CreateGroupDto) {
    return this.service.create(dto);
  }
  @Get()
  @Roles('admin', 'staff')
  findAll(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number, @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number, @Query('search') search?: string) {
    return this.service.findAll(page, limit, search);
  }
  @Get(':id')
  @Roles('admin', 'staff')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
  @Put(':id')
  @Roles('admin')
  update(@Param('id') id: string, @Body() dto: UpdateGroupDto) {
    return this.service.update(id, dto);
  }
  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
  @Get(':id/summary')
  @Roles('admin', 'staff')
  summary(@Param('id') id: string) {
    return this.service.summary(id);
  }
}