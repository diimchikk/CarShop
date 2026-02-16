import { 
    Injectable,
    NotFoundException,
    ForbiddenException,
    ConflictException,
} from '@nestjs/common';
import {PrismaService} from 'src/prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Injectable()
export class VehiclesService {
    constructor(private readonly prisma: PrismaService){}


    async createVehicle(
        userId: string,
        createVehicleDto:CreateVehicleDto,
        imagePaths: string[]
    ){
        const existingVehicle = await this.prisma.vehicle.findUnique({
            where: { vin: createVehicleDto.vin },
          });
        
          if (existingVehicle) {
            throw new ConflictException('Vehicle with this VIN already exists');
          }
          
        const vehicle = await this.prisma.vehicle.create({
            data: {
                ...createVehicleDto,
                userId,
                images: imagePaths
            },
            include:{
                user:{
                    select:{
                        id:true,
                        name:true,
                        email:true,
                    },
                },
            },
        });
        return vehicle;
    }

    async findAllVehicles(
        page:number = 1,
        limit:number = 10
    ){
        const skip = (page - 1) * limit;

        const [vehicles, total] = await Promise.all([
            this.prisma.vehicle.findMany({
                skip,
                take:limit,
                orderBy:{
                    publishDate: "desc",  
                },
                select:{
                    id: true,
                    carManufacturer: true,
                    carModel: true,
                    year: true,
                    price: true,
                    images: true,
                    description: true,
                    publishDate: true,
                    user:{
                        select:{
                            id: true,
                            name: true,
                        },
                    },
                },
            }),
            this.prisma.vehicle.count(),
        ]);

        const processedVehicles = vehicles.map((vehicle)=>({
            id: vehicle.id,
            author: vehicle.user.name,
            carManufacturer: vehicle.carManufacturer,
            carModel: vehicle.carModel,
            year: vehicle.year,
            price: vehicle.price,
            image: vehicle.images[0] || null,
            description: vehicle.description.length > 100 ? vehicle.description.substring(0, 100) + '...' : vehicle.description,
            publishDate: vehicle.publishDate,
        }));

        return{
            data: processedVehicles,
            meta:{
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }


    async findVehicleOne(
        id: string,
        currentUserId?: string,
    ){
        const vehicle = await this.prisma.vehicle.findUnique({
            where:{ id },
            include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
            },
        });

        if(!vehicle){
            throw new NotFoundException('Vehicle not found');
        }

        const isOwner = currentUserId && currentUserId === vehicle.userId;
        const maskedVin = isOwner ? vehicle.vin : this.maskVin(vehicle.vin);

        return {
            id: vehicle.id,
            author: {
              id: vehicle.user.id,
              name: vehicle.user.name,
            },
            carManufacturer: vehicle.carManufacturer,
            carModel: vehicle.carModel,
            year: vehicle.year,
            vin: maskedVin,
            price: vehicle.price,
            description: vehicle.description,
            images: vehicle.images,
            publishDate: vehicle.publishDate,
            createdAt: vehicle.createdAt,
            updatedAt: vehicle.updatedAt,
        };
    }

    async updateVehicle(
        id: string,
        userId: string,
        updateVehicleDto: UpdateVehicleDto,
    ){
        const vehicle = await this.prisma.vehicle.findUnique({
            where:{id},
        });

        if(!vehicle){
            throw new NotFoundException('Vehicle not found');
        }

        if(vehicle.userId !== userId){
            throw new ForbiddenException('You can only edit your own vehicles');
        }

        const updatedVehicle = await this.prisma.vehicle.updateManyAndReturn({
            where:{id},
            data: updateVehicleDto,
            include:{
                user:{
                    select:{
                        id:true,
                        name:true,
                        email:true,
                    },
                },
            },
        });

        return updatedVehicle;
    }

    async deleteVehicle(
        id: string,
        userId: string,
    ){
        const vehicle = await this.prisma.vehicle.findUnique({
            where:{id},
        });

        if(!vehicle){
            throw new NotFoundException('Vehicle not found');
        }

        if(vehicle.userId !== userId){
            throw new ForbiddenException('You can only delete your own vehicles');
        }

        await this.prisma.vehicle.delete({
            where:{id},
        });
        return { message: 'Vehicle deleted successfully' };
    }

    private truncateDescription(
        description: string,
        maxLength: number = 240
    ): string {
        if(description.length <= maxLength){
            return description;
        }
        return description.substring(0, maxLength) + '...';
    }

    private maskVin(vin: string): string{
        if(vin.length < 17){
            return vin;
        }
        const firstPart = vin.substring(0, 3);
        const lastPart = vin.substring(13);
        const masked = '*'.repeat(9);
        return `${firstPart}${masked}${lastPart}`;
    }
}
