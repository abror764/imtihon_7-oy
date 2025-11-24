import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from '../students/student.entity';
import { Group } from '../groups/group.entity';
import { Payment } from '../payments/payment.entity';
import { subMonths, startOfMonth, endOfMonth } from 'date-fns';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Student) private studentRepo: Repository<Student>,
    @InjectRepository(Group) private groupRepo: Repository<Group>,
    @InjectRepository(Payment) private paymentRepo: Repository<Payment>,
  ) { }

  async summary(year?: number, month?: number) {
    const totalStudents = await this.studentRepo.count();
    const totalGroups = await this.groupRepo.count();
    const totalPayments = await this.paymentRepo
      .createQueryBuilder('p')
      .select('SUM(p.amount)', 'sum')
      .getRawOne();

    const paymentTotal = Number(totalPayments?.sum || 0);

    const monthly: any[] = [];

    if (year && month) {
      const start = startOfMonth(new Date(year, month - 1));
      const end = endOfMonth(start);
      const stats = await this.paymentRepo
        .createQueryBuilder('p')
        .select("TO_CHAR(p.date, 'YYYY-MM-DD')", 'day')
        .addSelect('SUM(p.amount)', 'sum')
        .where('p.date BETWEEN :start AND :end', {
          start: start.toISOString().slice(0, 10),
          end: end.toISOString().slice(0, 10),
        })
        .groupBy('day')
        .orderBy('day')
        .getRawMany();

      for (const s of stats)
        monthly.push({ day: s.day, amount: Number(s.sum) });
    } else if (year) {
      for (let m = 0; m < 12; m++) {
        const start = startOfMonth(new Date(year, m));
        const end = endOfMonth(start);
        const res = await this.paymentRepo
          .createQueryBuilder('p')
          .select('SUM(p.amount)', 'sum')
          .where('p.date BETWEEN :start AND :end', {
            start: start.toISOString().slice(0, 10),
            end: end.toISOString().slice(0, 10),
          })
          .getRawOne();

        monthly.push({ month: m + 1, amount: Number(res?.sum || 0) });
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const d = subMonths(new Date(), i);
        const start = startOfMonth(d);
        const end = endOfMonth(d);
        const res = await this.paymentRepo
          .createQueryBuilder('p')
          .select('SUM(p.amount)', 'sum')
          .where('p.date BETWEEN :start AND :end', {
            start: start.toISOString().slice(0, 10),
            end: end.toISOString().slice(0, 10),
          })
          .getRawOne();

        monthly.push({
          month: start.getMonth() + 1,
          year: start.getFullYear(),
          amount: Number(res?.sum || 0),
        });
      }
    }

    return { totalStudents, totalGroups, totalPayments: paymentTotal, monthly };
  }
}
