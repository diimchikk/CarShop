import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
    constructor(private readonly prisma: PrismaService) {}

    async createUser(createUserDto: CreateUserDto) {
          const existingUser = await this.prisma.user.findUnique({
            where: { email: createUserDto.email },
          });

          if (existingUser) {
            throw new ConflictException('User already exists');
          }

          const user = await this.prisma.user.create({
            data: createUserDto,
          });

          const {password, refreshToken, ...result} = user;
          return result;
        }
    
    async findAllUsers() {
        const users = await this.prisma.user.findMany({
            select:{
                id: true,
                email: true,
                name: true,
                createdAt: true,
                updatedAt: true,
            }
        });

        return users;
    }

    async findOneUser(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select:{
                id: true,
                email: true,
                name: true,
                createdAt: true,
                updatedAt: true,
            }
        })

        if (!user) {
            throw new NotFoundException('User not found');
        }
        return user;
    }

    async findUserByEmail(email: string) {
        return this.prisma.user.findUnique({
            where: { email },
        })
    }

    async findUserWithRefreshToken(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                name: true,
                refreshToken: true,
                createdAt: true,
                updatedAt: true,
            }
        });
    
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return user;
    }

    async updateUser(id: string, updateUserDto: UpdateUserDto ) {
        await this.findOneUser(id);

        if (updateUserDto.email) {
            const existingUser = await this.prisma.user.findUnique({
                where: { email: updateUserDto.email },
            });
            
            if (existingUser && existingUser.id !== id){
                throw new ConflictException('Email already in use');
            }
    }
    const user = await this.prisma.user.update({
        where:{id},
        data:updateUserDto,
    });

    const {password, ...result} = user;
    return result;
    }

    async updateRefreshToken(id: string, refreshToken: string | null) {
    return this.prisma.user.update({
        where: { id },
        data: { refreshToken },
        select: {
            id: true,
            email: true,
            name: true,
            createdAt: true,
            updatedAt: true,
        }
    });
}



}
