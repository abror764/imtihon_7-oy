import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Student } from './student.entity';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { Group } from '../groups/group.entity';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student) private repo: Repository<Student>,
    @InjectRepository(Group) private groupRepo: Repository<Group>
  ) { }

  async create(dto: CreateStudentDto, photoPath?: string) {
    const student = this.repo.create(dto as any);
    if (dto.groupId) {
      const group = await this.groupRepo.findOne({ where: { id: dto.groupId } });
      if (group) student.group = group; 
    }
    if (photoPath) student.photoPath = photoPath;
    return this.repo.save(student);
  }

  async findAll(page = 1, limit = 10, search?: string) {
    const skip = (page - 1) * limit;
    const where = search
      ? [
        { firstName: Like(`%${search}%`) },
        { lastName: Like(`%${search}%`) },
        { email: Like(`%${search}%`) },
      ]
      : {};
    const [data, total] = await this.repo.findAndCount({
      where,
      relations: ['group'],
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const student = await this.repo.findOne({
      where: { id },
      relations: ['group', 'payments', 'attendanceRecords'],
    });
    if (!student) throw new NotFoundException();
    return student;
  }

  async update(id: string, dto: UpdateStudentDto, photoPath?: string) {
    const student = await this.repo.findOne({ where: { id }, relations: ['group'] });
    if (!student) throw new NotFoundException();

    if (dto.groupId) {
      const group = await this.groupRepo.findOne({ where: { id: dto.groupId } });
      if (group) student.group = group;
    }

    Object.assign(student, dto);
    if (photoPath) student.photoPath = photoPath;

    return this.repo.save(student);
  }

  async remove(id: string) {
    const student = await this.repo.findOne({ where: { id } });
    if (!student) throw new NotFoundException();
    await this.repo.remove(student);
    return { success: true };
  }
}
