import {IsNumber, IsString} from "class-validator";
import {Type} from "class-transformer";

export class CreateOrganizerRoleLevelDto {
    @IsString()
    name!: string;

    @Type(() => Number)
    @IsNumber()
    weight!: number;
}