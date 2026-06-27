import { IsDate, IsNumber, IsOptional, IsString, Min, IsArray } from "class-validator";
import { Type } from "class-transformer";

export class UpdateEventDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    start_date?: Date;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    end_date?: Date;

    @IsOptional()
    @IsString()
    location?: string;

    @IsOptional()
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    level_id?: number;

    // Добавляем массив ролей
    @IsOptional()
    @IsArray()
    @IsNumber({}, { each: true })
    @Type(() => Number)
    approved_role_ids?: number[];
}