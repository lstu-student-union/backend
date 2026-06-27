import {IsNumber, IsOptional, IsString, Min} from "class-validator";
import {Type} from "class-transformer";

export class CreateProfBureauDto {
    @IsString()
    name!: string;

    @IsOptional()
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    institute_id?: number;
}