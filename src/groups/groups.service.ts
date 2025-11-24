import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Group } from './group.entity';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { Teacher } from '../teachers/teacher.entity';
import { Student } from '../students/student.entity';
import { Payment } from '../payments/payment.entity';

@Injectable()
export class GroupsService {
  constructor(
    @InjectRepository(Group) private repo: Repository<Group>,
    @InjectRepository(Teacher) private teacherRepo: Repository<Teacher>,
    @InjectRepository(Student) private studentRepo: Repository<Student>,
    @InjectRepository(Payment) private paymentRepo: Repository<Payment>
  ) { }

  async create(dto: CreateGroupDto) {
    const g = this.repo.create(dto as any);

    if (dto.teacherId) {
      const t = await this.teacherRepo.findOne({ where: { id: dto.teacherId } });
      if (t) (g as any).teacher = t;
    }

    return this.repo.save(g);
  }

  async findAll(page = 1, limit = 10, search?: string) {
    const skip = (page - 1) * limit;
    const where = search ? [{ title: Like(`%${search}%`) }] : {};

    const [data, total] = await this.repo.findAndCount({
      where,
      relations: ['teacher', 'students'],
      skip,
      take: limit,
      order: { createdAt: 'DESC' }
    });

    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const g = await this.repo.findOne({
      where: { id },
      relations: ['teacher', 'students', 'payments']
    });

    if (!g) throw new NotFoundException();
    return g;
  }

  async update(id: string, dto: UpdateGroupDto) {
    const g = await this.repo.findOne({ where: { id } });
    if (!g) throw new NotFoundException();

    if (dto.teacherId) {
      const t = await this.teacherRepo.findOne({ where: { id: dto.teacherId } });
      if (t) (g as any).teacher = t;   // ✔ TO‘G‘IRLANGAN JOY
    }

    Object.assign(g, dto);
    return this.repo.save(g);
  }

  async remove(id: string) {
    const g = await this.repo.findOne({ where: { id } });
    if (!g) throw new NotFoundException();
    await this.repo.remove(g);
    return { success: true };
  }

  async summary(id: string) {
    const g = await this.repo.findOne({
      where: { id },
      relations: ['teacher', 'students']
    });

    if (!g) throw new NotFoundException();

    const totalStudents = g.students?.length || 0;

    const payments = await this.paymentRepo
      .createQueryBuilder('p')
      .select('p.studentId', 'studentId')
      .addSelect('SUM(p.amount)', 'paid')
      .where('p.groupId = :id', { id })
      .groupBy('p.studentId')
      .getRawMany();

    const paidMap = new Map(
      payments.map((p: any) => [p.studentId, Number(p.paid)])
    );

    const unpaidStudents = (g.students || []).filter(
      s => (paidMap.get(s.id) || 0) < Number(g.fee || 0)
    );

    const paidCount = totalStudents - unpaidStudents.length;

    return {
      teacher: g.teacher || null,
      totalStudents,
      paidCount,
      unpaidCount: unpaidStudents.length,
      unpaidStudents
    };
  }
}
