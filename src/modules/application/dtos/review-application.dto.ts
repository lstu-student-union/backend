import {IsArray, IsEnum, IsInt, IsOptional, IsString, Min} from "class-validator";
import {application_status, application_type} from "../../../generated/prisma/enums";

export class ReviewApplicationDto {
    @IsOptional()
    @IsString()
    comment?: string;
}

export class RejectApplicationDto extends ReviewApplicationDto {
    @IsEnum(application_status)
    status: application_status = application_status.rejected;
}

export class ApproveApplicationDto extends ReviewApplicationDto {
    @IsEnum(application_status)
    status: application_status = application_status.approved;

    @IsEnum(application_type)
    application_type!: string;
}

export class ApproveEventHoldingApplicationDto extends ApproveApplicationDto {
    @IsArray()
    @IsInt({each: true})
    @Min(1, {each: true})
    approved_role_ids: number[] = []

    application_type = application_type.event_holding
}