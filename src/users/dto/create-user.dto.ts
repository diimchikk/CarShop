import { IsEmail, IsString, MinLength, MaxLength } from "class-validator";

export class CreateUserDto {
    @IsEmail({}, { message: "Invalid email address" })
    email: string;

    @IsString({ message: "Password must be a string" })
    @MinLength(6, { message: "Password must be at least 6 characters long" })
    @MaxLength(32, { message: "Password must be less than 32 characters long" })
    password: string

    @IsString({ message: "Name must be a string" })
    @MinLength(2, { message: "Name must be at least 2 characters long" })
    @MaxLength(32, { message: "Name must be less than 32 characters long" })
    name: string
}

