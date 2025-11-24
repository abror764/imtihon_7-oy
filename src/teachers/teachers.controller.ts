import { Controller, Post, UseInterceptors, UploadedFile, Body, Get, Query, DefaultValuePipe, ParseIntPipe, Param, Put, Delete, UsePipes, ValidationPipe, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { TeachersService } from './teachers.service';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
@Controller('teachers')
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class TeachersController {
  constructor(private service: TeachersService) { }
  @Post()
  @Roles('admin', 'staff')
  @UseInterceptors(FileInterceptor('photo', {
    storage: diskStorage({
      destination: './uploads/teachers',
      filename: (_, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`)
    })
  }))
  create(@Body() dto: CreateTeacherDto, @UploadedFile() photo: Express.Multer.File) {
    const path = photo?.path;
    return this.service.create(dto, path);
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
  @Roles('admin', 'staff')
  @UseInterceptors(FileInterceptor('photo', {
    storage: diskStorage({
      destination: './uploads/teachers',
      filename: (_, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`)
    })
  }))
  update(@Param('id') id: string, @Body() dto: UpdateTeacherDto, @UploadedFile() photo: Express.Multer.File) {
    const path = photo?.path;
    return this.service.update(id, dto, path);
  }
  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}