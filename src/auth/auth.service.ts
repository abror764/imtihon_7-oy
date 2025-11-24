import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private repo: Repository<User>,
    private jwtService: JwtService
  ) { }

  async register(username: string, password: string, email: string, role = 'user') {
    const hashed = await bcrypt.hash(password, 10);
    const user = this.repo.create({ username, email, password: hashed, role } as any);
    return this.repo.save(user);
  }

  async validate(usernameOrEmail: string, password: string) {
    const user = await this.repo.findOne({ where: [{ username: usernameOrEmail }, { email: usernameOrEmail }] });
    if (!user) return null;

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return null;

    return user;
  }

  async login(user: User) {
    const payload = { sub: user.id, username: user.username, role: user.role };
    return { access_token: this.jwtService.sign(payload) };
  }
}
