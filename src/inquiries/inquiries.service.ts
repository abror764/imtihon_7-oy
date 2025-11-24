import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { Inquiry } from './inquiry.entity';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { UpdateInquiryDto } from './dto/update-inquiry.dto';
import { subDays } from 'date-fns';
@Injectable()
export class InquiriesService {
  constructor(@InjectRepository(Inquiry) private repo: Repository<Inquiry>) { }
  async create(dto: CreateInquiryDto) {
    const i = this.repo.create(dto as any);
    return this.repo.save(i);
  }
  async findAll(page = 1, limit = 10, filter?: 'today' | 'last10') {
    const skip = (page - 1) * limit;
    let where: any = {};
    if (filter === 'today') {
      const today = new Date().toISOString().slice(0, 10);
      where = { createdAt: MoreThanOrEqual(today) };
    } else if (filter === 'last10') {
      const date = subDays(new Date(), 10).toISOString();
      where = { createdAt: MoreThanOrEqual(date) };
    }
    const [data, total] = await this.repo.findAndCount({ where, skip, take: limit, order: { createdAt: 'DESC' } });
    return { data, total, page, limit };
  }
  async findOne(id: string) {
    const i = await this.repo.findOne({ where: { id } });
    if (!i) throw new NotFoundException();
    return i;
  }
  async update(id: string, dto: UpdateInquiryDto) {
    const i = await this.repo.findOne({ where: { id } });
    if (!i) throw new NotFoundException();
    Object.assign(i, dto);
    return this.repo.save(i);
  }
  async remove(id: string) {
    const i = await this.repo.findOne({ where: { id } });
    if (!i) throw new NotFoundException();
    await this.repo.remove(i);
    return { success: true };
  }
}