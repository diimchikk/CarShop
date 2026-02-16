import { ApiProperty } from '@nestjs/swagger';
import {IsEmail, IsString} from 'class-validator';

export class LoginDto{
    @ApiProperty({ example: 'user@example.com' })
    @IsEmail({},{message: 'Invalid email address'})
    email:string
    
    
    @ApiProperty({ example: 'password123', minLength: 6, maxLength: 32 })
    @IsString({message: 'Password must be a string'})
    password:string
}