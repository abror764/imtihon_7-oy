import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Teacher } from './teacher.entity';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';

@Injectable()
export class TeachersService {
  constructor(@InjectRepository(Teacher) private repo: Repository<Teacher>) { }

  async create(dto: CreateTeacherDto, photoPath?: string) {
    const t = this.repo.create(dto as any);
    if (photoPath) (t as unknown as Teacher).photoPath = photoPath;
    return this.repo.save(t);
  }

  async findAll(page = 1, limit = 10, search?: string) {
    const skip = (page - 1) * limit;
    const where = search ? [{ name: Like(`%${search}%`) }, { email: Like(`%${search}%`) }] : {};
    const [data, total] = await this.repo.findAndCount({ where, skip, take: limit, order: { createdAt: 'DESC' } });
    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const t = await this.repo.findOne({ where: { id } });
    if (!t) throw new NotFoundException();
    return t;
  }

  async update(id: string, dto: UpdateTeacherDto, photoPath?: string) {
    const t = await this.repo.findOne({ where: { id } });
    if (!t) throw new NotFoundException();
    Object.assign(t, dto);
    if (photoPath) (t as unknown as Teacher).photoPath = photoPath;  
    return this.repo.save(t);
  }

  async remove(id: string) {
    const t = await this.repo.findOne({ where: { id } });
    if (!t) throw new NotFoundException();
    await this.repo.remove(t);
    return { success: true };
  }
}
