import {IsNumber, IsOptional, Min} from "class-validator";
import {Type} from "class-transformer";

export class UpdateTariffDto {
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    prev_points?: number;

    @IsOptional()
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    report_points?: number;
}