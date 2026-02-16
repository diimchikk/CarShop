import { IsString, IsNotEmpty } from "class-validator";
import { ApiProperty } from '@nestjs/swagger';
export class RefreshTokenDto{
    @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIs...' })
    @IsString({message: 'Refresh token must be a string'})
    @IsNotEmpty({message: 'Refresh token is required'})
    refreshToken:string
}