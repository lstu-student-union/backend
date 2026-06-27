import {IsEnum, IsInt, IsOptional, IsString, Max, Min} from "class-validator";
import {Type} from "class-transformer";

export enum SortOrder {
    ASC = 'asc',
    DESC = 'desc'
}

export class QueryDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(50)
    limit: number = 10;

    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsEnum(SortOrder)
    sortOrder: SortOrder = SortOrder.ASC;
}