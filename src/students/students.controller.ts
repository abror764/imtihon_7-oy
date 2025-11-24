import { Controller, Post, Get, Put, Delete, Param, Query, Body, UploadedFile, UseInterceptors, ParseIntPipe, DefaultValuePipe, UsePipes, ValidationPipe, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { Express } from 'express';
import { File } from 'multer';


@Controller('students')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class StudentsController {
  constructor(private service: StudentsService) { }

  @Post()
  @Roles('admin', 'staff')
  @UseInterceptors(FileInterceptor('photo', {
    storage: diskStorage({
      destination: './uploads/students',
      filename: (_, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`)
    })
  }))
  create(@Body() dto: CreateStudentDto, @UploadedFile() photo: File) {
    const path = photo?.path;
    return this.service.create(dto, path);
  }


  @Get()
  @Roles('admin', 'staff')
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string
  ) {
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
      destination: './uploads/students',
      filename: (_, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`)
    })
  }))
  update(@Param('id') id: string, @Body() dto: UpdateStudentDto, @UploadedFile() photo: File) {
    const path = photo?.path;
    return this.service.update(id, dto, path);
  }


  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
