import {QueryDto} from "../../../shared/dto/query.dto";
import {IsArray, IsDate, IsInt, IsOptional, Min} from "class-validator";
import {Type} from "class-transformer";

export class GetEventsQueryDto extends QueryDto {
    @IsOptional()
    @IsArray()
    @Min(1, { each: true })
    @IsInt({ each: true })
    level_ids?: number[]

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    start_date?: Date;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    end_date?: Date;

}