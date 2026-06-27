import {IsString} from "class-validator";

export class CreateOrganizerRoleAreaDto {
    @IsString()
    name!: string;
}