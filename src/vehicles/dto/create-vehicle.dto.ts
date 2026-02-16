import {
    IsString,
    IsInt,
    IsNumber,
    Min,
    Max,
    MinLength,
    MaxLength,
    Matches,
} from "class-validator";
import { ApiProperty } from '@nestjs/swagger';
export class CreateVehicleDto{
    @ApiProperty({ example: 'Toyota' })
    @IsString({message: "The CarManufacturer must be a string"})
    @MinLength(2, {message: "The CarManufacturer must be at least 2 characters long"})
    @MaxLength(50, {message: "The CarManufacturer must be at most 50 characters long"})
    carManufacturer: string;

    @ApiProperty({ example: 'Corolla' })
    @IsString({message: "The CarModel must be a string"})
    @MinLength(2, {message: "The CarModel must be at least 2 characters long"})
    @MaxLength(50, {message: "The CarModel must be at most 50 characters long"})
    carModel: string;

    @ApiProperty({ example: 2020 })
    @IsInt({message: "Year must be is integer"})
    @Min(1900, {message: "Year must be at least 1900"})
    @Max(new Date().getFullYear() + 1, {
        message: "Year must be less than or equal to the current year"
    })
    year: number;

    @ApiProperty({ example: '1HGCM82633A123456' })
    @IsString({message: "Vin must be a string"})
    @Matches(/^[A-HJ-NPR-Z0-9]{17}$/,{
        message:"The VIN must contain exactly 17 characters (letters and numbers, excluding I, O, and Q)"
    })
    vin: string;

    @ApiProperty({ example: 10000 })
    @IsNumber({}, {message: "Price must be a number"})
    @Min(0, {message: "The price cannot be negative "})
    price: number;

    @ApiProperty({ example: 'Excellent condition, full service history' })
    @IsString({message:"The description must be a string"})
    @MinLength(10, {message: "The description must be at least 10 characters long"})
    @MaxLength(240, {message: "The description must be at most 1000 characters long"})
    description: string;



}