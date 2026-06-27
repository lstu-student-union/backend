import {QueryDto} from "../../../shared/dto/query.dto";
import {instituteOrderByWithRelationInput} from "../../../generated/prisma/models/institute";
import {IsArray, IsIn, IsInt, IsOptional, Min} from "class-validator";

type InstituteSortableFields = keyof instituteOrderByWithRelationInput

const ALLOWED_SORT_FIELDS: InstituteSortableFields[] = [
    'institute_id',
    'institute_full_name',
    'institute_short_name'
]

export class GetInstitutesQueryDTO extends QueryDto {
    @IsOptional()
    @IsIn(ALLOWED_SORT_FIELDS, {
        message: `Сортировка возможна только по полям: ${ALLOWED_SORT_FIELDS.join(', ')}`
    })
    sortBy: InstituteSortableFields = 'institute_id';

    @IsOptional()
    @IsArray()
    @Min(1, {each: true})
    @IsInt({each: true})
    institutes?: number[]
}