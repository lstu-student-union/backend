import {QueryDto} from "../../../shared/dto/query.dto";
import {IsArray, IsEnum, IsOptional} from "class-validator";
import {application_status, application_type} from "../../../generated/prisma/enums";

export class GetApplicationQueryDto extends QueryDto {
    @IsOptional()
    @IsArray()
    @IsEnum(application_status, {each: true})
    statuses?: application_status[];

    @IsOptional()
    @IsArray()
    @IsEnum(application_type, {each: true})
    types?: application_type[];
}