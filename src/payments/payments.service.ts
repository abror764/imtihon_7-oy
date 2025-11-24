import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Payment } from './payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { Student } from '../students/student.entity';
import { Group } from '../groups/group.entity';
@Injectable()
export class PaymentsService {
  constructor(@InjectRepository(Payment) private repo: Repository<Payment>, @InjectRepository(Student) private studentRepo: Repository<Student>, @InjectRepository(Group) private groupRepo: Repository<Group>) { }
  async create(dto: CreatePaymentDto) {
    const student = await this.studentRepo.findOne({ where: { id: dto.studentId } });
    const group = await this.groupRepo.findOne({ where: { id: dto.groupId } });
    if (!student || !group) throw new NotFoundException();
    const p = this.repo.create({ amount: dto.amount, date: dto.date, student, group } as any);
    return this.repo.save(p);
  }
  async findAll(filter: { studentId?: string; groupId?: string; dateFrom?: string; dateTo?: string; page?: number; limit?: number }) {
    const page = filter.page || 1;
    const limit = filter.limit || 10;
    const skip = (page - 1) * limit;
    const where: any = {};
    if (filter.studentId) where.student = { id: filter.studentId };
    if (filter.groupId) where.group = { id: filter.groupId };
    if (filter.dateFrom && filter.dateTo) {
      where.date = Between(filter.dateFrom, filter.dateTo);
    } else if (filter.dateFrom) {
      where.date = Between(filter.dateFrom, new Date().toISOString().slice(0, 10));
    }
    const [data, total] = await this.repo.findAndCount({ where, skip, take: limit, order: { createdAt: 'DESC' } });
    return { data, total, page, limit };
  }
}