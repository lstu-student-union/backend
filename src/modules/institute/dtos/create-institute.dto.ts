import {IsBoolean, IsString} from "class-validator";

export class CreateInstituteDto {
    @IsString()
    full_name!: string;

    @IsString()
    short_name!: string;

    @IsBoolean()
    create_prof_bureau: boolean = true;
}