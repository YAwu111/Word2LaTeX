import { Injectable, ConflictException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import * as bcrypt from 'bcrypt';



import { generateShortId } from '../../common/utils/id.util';

import { User } from './entities/user.entity';



export interface CreateUserInput {

  username: string;

  email?: string | null;

  phone?: string | null;

  password: string;

}



@Injectable()

export class UsersService {

  private readonly saltRounds = 10;

  private readonly maxIdAttempts = 8;



  constructor(

    @InjectRepository(User)

    private readonly usersRepository: Repository<User>,

  ) {}



  async create(input: CreateUserInput): Promise<User> {

    await this.assertUniqueFields(input);



    const username = input.username.trim();

    const id = await this.generateUniqueUserId(username);



    const user = this.usersRepository.create({

      id,

      username,

      email: input.email?.trim() || null,

      phone: input.phone?.trim() || null,

      passwordHash: await bcrypt.hash(input.password, this.saltRounds),

    });



    return this.usersRepository.save(user);

  }



  findByCredentials(id: string, username: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id, username },
    });
  }

  findById(id: string): Promise<User | null> {

    return this.usersRepository.findOne({ where: { id } });

  }



  findByUsername(username: string): Promise<User | null> {

    return this.usersRepository.findOne({

      where: { username: username.trim() },

    });

  }



  findByEmail(email: string): Promise<User | null> {

    return this.usersRepository.findOne({

      where: { email: email.trim() },

    });

  }



  findByPhone(phone: string): Promise<User | null> {

    return this.usersRepository.findOne({

      where: { phone: phone.trim() },

    });

  }



  toPublicProfile(user: User) {

    return {

      id: user.id,

      username: user.username,

      email: user.email,

      phone: user.phone,

      registeredAt: user.registeredAt,

    };

  }



  private async generateUniqueUserId(username: string): Promise<string> {

    for (let attempt = 0; attempt < this.maxIdAttempts; attempt += 1) {

      const id = generateShortId(12);

      const existingPair = await this.usersRepository.findOne({

        where: { id, username },

      });



      if (!existingPair) {

        return id;

      }

    }



    throw new ConflictException('用户 ID 生成失败，请稍后重试');

  }



  private async assertUniqueFields(input: CreateUserInput): Promise<void> {

    const existingUsername = await this.findByUsername(input.username);

    if (existingUsername) {

      throw new ConflictException('用户名已被注册');

    }



    if (input.email) {

      const existingEmail = await this.findByEmail(input.email);

      if (existingEmail) {

        throw new ConflictException('邮箱已被注册');

      }

    }



    if (input.phone) {

      const existingPhone = await this.findByPhone(input.phone);

      if (existingPhone) {

        throw new ConflictException('手机号已被注册');

      }

    }

  }

}


