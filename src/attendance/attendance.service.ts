import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from './attendance.entity';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { Student } from '../students/student.entity';
import { Group } from '../groups/group.entity';
@Injectable()
export class AttendanceService {
  constructor(@InjectRepository(Attendance) private repo: Repository<Attendance>, @InjectRepository(Student) private studentRepo: Repository<Student>, @InjectRepository(Group) private groupRepo: Repository<Group>) { }
  async submit(dto: CreateAttendanceDto) {
    const group = await this.groupRepo.findOne({ where: { id: dto.groupId }, relations: ['students'] });
    if (!group) throw new NotFoundException();
    const presentIds = new Set(dto.presentStudentIds || []);
    const students = group.students || [];
    const records = [];
    for (const s of students) {
      const present = presentIds.has(s.id);
      const rec = this.repo.create({ date: dto.date, group, student: s, present } as any);
      const records: Attendance[] = [];
    }
    await this.repo.save(records);
    const absent = students.filter(s => !presentIds.has(s.id));
    return { total: students.length, present: students.length - absent.length, absent };
  }
  async find(groupId?: string, date?: string) {
    const where: any = {};
    if (groupId) where.group = { id: groupId };
    if (date) where.date = date;
    return this.repo.find({ where });
  }
}