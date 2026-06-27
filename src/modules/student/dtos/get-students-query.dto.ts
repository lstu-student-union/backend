import {QueryDto} from "../../../shared/dto/query.dto";
import {studentOrderByWithRelationInput} from "../../../generated/prisma/models/student";
import {IsArray, IsIn, IsInt, IsOptional, IsString, Matches, Min} from "class-validator";
import {Transform, Type} from "class-transformer";

type StudentSortableFields = keyof studentOrderByWithRelationInput;

const ALLOWED_SORT_FIELDS: StudentSortableFields[] = [
    'profile_id',
    'institute_id',
    'student_direction',
]

export class GetStudentsQueryDto extends QueryDto {
    @IsOptional()
    @IsIn(ALLOWED_SORT_FIELDS, {
        message: `Сортировка возможна только по полям: ${ALLOWED_SORT_FIELDS.join(', ')}`
    })
    sortBy: StudentSortableFields = 'profile_id';

    @IsOptional()
    @Type(() => Number)
    @IsArray()
    @IsInt({each: true})
    @Min(1, {each: true})
    @Transform(({value}) => {
        return Array.isArray(value)? value.map(Number) : [Number(value)];
    })
    institute_ids?: number[];

    @IsOptional()
    @IsString()
    @Matches(/^[А-ЯЁ]{1,5}-\d{2}(?:-\d)?$/)
    direction?: string;
}