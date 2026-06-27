import {IsNumber, IsString, Min} from "class-validator";
import {Type} from "class-transformer";

export class CreateOrganizerRoleDto {
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    level_id!: number;

    @IsNumber()
    @Min(1)
    @Type(() => Number)
    area_id!: number;

    @IsString()
    name!: string;
}