import {IsEmail, IsNumber, IsOptional, IsPhoneNumber, IsString, Matches, Min} from "class-validator";

export class UpdateStudentDto {
    @IsOptional()
    @IsNumber()
    @Min(1)
    institute_id?: number;

    @IsOptional()
    @IsString()
    first_name?: string

    @IsOptional()
    @IsString()
    last_name?: string

    @IsString()
    @IsOptional()
    middle_name?: string

    @IsOptional()
    @IsString()
    @Matches(/^[А-ЯЁ]{1,5}-\d{2}(?:-\d)?$/)
    direction?: string

    @IsOptional()
    @IsEmail()
    email?: string

    @IsOptional()
    @IsPhoneNumber()
    phone?: string
}