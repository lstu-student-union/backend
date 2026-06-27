import {student_role} from "../../../generated/prisma/enums";
import {IsEmail, IsEnum, IsNumber, IsOptional, IsPhoneNumber, IsString, Matches, Min} from "class-validator";

export class CreateStudentDto {
    @IsNumber()
    @Min(1)
    institute_id!: number;

    @IsString()
    student_first_name!: string

    @IsString()
    student_last_name!: string

    @IsString()
    @IsOptional()
    student_middle_name?: string

    @IsString()
    @Matches(/^[А-ЯЁ]{1,5}-\d{2}(?:-\d)?$/, {
        message: 'Группа должна быть в формате АИ-22-1'
    })
    student_direction!: string

    @IsEmail()
    profile_mail!: string

    @IsPhoneNumber('RU')
    profile_phone!: string

    @IsEnum(student_role)
    @IsOptional()
    role: student_role = student_role.user

    @IsString()
    password!: string
}