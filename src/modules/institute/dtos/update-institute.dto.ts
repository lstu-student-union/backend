import {IsOptional} from "class-validator";

export class UpdateInstituteDto {
    @IsOptional()
    full_name?: string;

    @IsOptional()
    short_name?: string;
}