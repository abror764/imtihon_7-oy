import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InquiriesController } from './inquiries.controller';
import { InquiriesService } from './inquiries.service';
import { Inquiry } from './inquiry.entity';
import { PassportModule } from '@nestjs/passport';
import { RolesGuard } from '../common/roles.guard';
@Module({
  imports: [TypeOrmModule.forFeature([Inquiry]), PassportModule],
  controllers: [InquiriesController],
  providers: [InquiriesService, RolesGuard],
  exports: [InquiriesService]
})
export class InquiriesModule { }