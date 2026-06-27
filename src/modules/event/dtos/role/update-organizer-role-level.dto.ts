import {IsNumber, IsOptional, IsString} from "class-validator";
import {Type} from "class-transformer";

export class UpdateOrganizerRoleLevelDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    weight?: number;
}