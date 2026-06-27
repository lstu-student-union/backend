import {IsBoolean, IsString} from "class-validator";

export class CreateEventLevelDto {
    @IsString()
    name!: string;

    @IsBoolean()
    is_estimated: boolean = false;
}