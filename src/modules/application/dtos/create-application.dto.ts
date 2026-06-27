import {IsArray, IsDate, IsEnum, IsInt, IsNumber, IsOptional, IsString, Min} from "class-validator";
import {Type} from "class-transformer";
import {application_type} from "../../../generated/prisma/enums";

export class CreateApplicationDto {
    @IsEnum(application_type)
    type!: application_type
}

export class CreateEventHoldingApplicationDto extends CreateApplicationDto {
    @IsString()
    name!: string;

    @IsOptional()
    description?: string;

    @IsDate()
    @Type(() => Date)
    start_date!: Date;

    @IsDate()
    @Type(() => Date)
    end_date!: Date;

    @IsString()
    location!: string;

    @IsNumber()
    @Min(1)
    @Type(() => Number)
    level_id!: number;

    @IsArray()
    @IsInt({each: true})
    @Min(1, {each: true})
    requested_role_ids: number[] = [ 1 ];

    type = application_type.event_holding
}

export class CreateEventOrganizerApplicationDto extends CreateApplicationDto {
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    event_id!: number;

    @IsNumber()
    @Min(1)
    @Type(() => Number)
    organizer_role_id!: number;
}

export class CreateEventAttendanceApplicationDto extends CreateApplicationDto {
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    event_id!: number;

    type = application_type.event_attendance
}