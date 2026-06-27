import {IsArray, IsDate, IsInt, IsNumber, IsOptional, IsString, Min} from "class-validator";
import {Type} from "class-transformer";

export class CreateEventDto {
    @IsString()
    event_name!: string;

    @IsOptional()
    event_description?: string;

    @IsDate()
    @Type(() => Date)
    event_start_date!: Date;

    @IsDate()
    @Type(() => Date)
    event_end_date!: Date;

    @IsString()
    event_location!: string;

    @IsNumber()
    @Min(1)
    @Type(() => Number)
    event_level_id!: number;

    @IsArray()
    @IsInt({each: true})
    @Min(1, {each: true})
    approved_role_ids: number[] = [1];
}