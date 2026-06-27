import {IsEnum, IsString} from "class-validator";
import {osn_type} from "../../../generated/prisma/enums";

export class CreateOsnDto {
    @IsString()
    osn_name!: string;

    @IsEnum(osn_type)
    osn_type!: osn_type;
}