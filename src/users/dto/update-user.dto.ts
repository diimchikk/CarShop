import {PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class UpdateUserDto extends PartialType(CreateUserDto) {
    
    @ApiProperty({ example: 'updated name' })
    @IsOptional()
    name?: string;

    @ApiProperty({ example: 'updatedEmail@example.com' })
    @IsOptional()
    email?: string;

    @ApiProperty({ example: 'updatedPassword123' })
    @IsOptional()
    password?: string;

}