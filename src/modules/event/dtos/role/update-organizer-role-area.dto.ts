import {IsOptional, IsString} from "class-validator";

export class UpdateOrganizerRoleAreaDto {
    @IsOptional()
    @IsString()
    name?: string;
}