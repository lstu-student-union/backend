import {IsBoolean, IsOptional, IsString} from "class-validator";

export class UpdateEventLevelDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsBoolean()
    is_estimated?: boolean;
}