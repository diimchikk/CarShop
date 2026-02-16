import { IsEmail, IsString, MinLength, MaxLength,  } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto{
    @ApiProperty({ example: 'user@example.com' })
    @IsEmail({},{message: 'Invalid email address'})
    email:string


    @ApiProperty({ example: 'password123', minLength: 6, maxLength: 32 })
    @IsString({message: 'Password must be a string'})
    @MinLength(6,{message: 'Password must be at least 6 characters long'})
    @MaxLength(32,{message: 'Password must be less than 32 characters long'})
    password:string
    

    @ApiProperty({ example: 'John Doe', minLength: 2, maxLength: 32 })
    @IsString({message: 'Name must be a string'})
    @MinLength(2,{message: 'Name must be at least 2 characters long'})
    @MaxLength(32,{message: 'Name must be less than 32 characters long'})
    name:string
}