import {IsEnum, IsNumber, Min} from "class-validator";
import {Type} from "class-transformer";
import {activity_type} from "../../../generated/prisma/enums";

export class CreateTariffDto {
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    prev_points!: number;

    @IsNumber()
    @Min(1)
    @Type(() => Number)
    report_points!: number;

    @IsEnum(activity_type)
    activity_type!: activity_type;
}

export class CreateOrganizerTariffDto extends CreateTariffDto {
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    role_level_id!: number;

    @IsNumber()
    @Min(1)
    @Type(() => Number)
    event_level_id!: number;
}

export class CreateEventAttendanceTariffDto extends CreateTariffDto {
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    event_level_id!: number;
}

export class CreatePositionHoldingTariffDto extends CreateTariffDto {
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    position_id!: number;
}