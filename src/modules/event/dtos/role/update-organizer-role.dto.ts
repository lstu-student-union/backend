import {IsNumber, IsOptional, IsString, Min} from "class-validator";
import {Type} from "class-transformer";

export class UpdateOrganizerRoleDto {
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    level_id?: number;

    @IsOptional()
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    area_id?: number;

    @IsOptional()
    @IsString()
    name?: string;
}