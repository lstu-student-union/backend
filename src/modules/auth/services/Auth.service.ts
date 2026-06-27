import {profile, student_role} from "../../../generated/prisma/client";
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import {CreateStudentDto} from "../../student/dtos/create-student.dto";
import {prisma} from "../../../prisma";
import {LoginDto} from "../dtos/login.dto";
import {HttpError} from "../../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";

const ACCESS_TOKEN = process.env.ACCESS_TOKEN || '';
const REFRESH_TOKEN = process.env.REFRESH_TOKEN || '';

export class AuthService {
    private static generateToken(profile: Omit<profile, 'profile_hash_pass'>) {
        const payload = { sub: profile.profile_id, role: profile.profile_role };

        const access_token = jwt.sign(payload, ACCESS_TOKEN, { expiresIn: '15m' });
        const refresh_token = jwt.sign({ sub: profile.profile_id }, REFRESH_TOKEN, { expiresIn: '21d' });

        return { access_token, refresh_token };
    }

    static async register(dto: CreateStudentDto) {
        const salt = await bcrypt.genSalt(10);
        const hashPass = await bcrypt.hash(dto.password, salt);

        const existingEmail = await prisma.profile.findUnique({
            where: { profile_mail: dto.profile_mail }
        });

        if (existingEmail) {
            throw new HttpError(StatusCodes.CONFLICT, 'Пользователь с такой почтой уже зарегистрирован');
        }

        const existingPhone = await prisma.profile.findUnique({
            where: { profile_phone: dto.profile_phone }
        });

        if (existingPhone) {
            throw new HttpError(StatusCodes.CONFLICT, 'Пользователь с таким номером телефона уже зарегистрирован');
        }

        const newProfile = await prisma.profile.create({
            data: {
                student: {
                    create: {
                        student_first_name: dto.student_first_name,
                        student_last_name: dto.student_last_name,
                        student_middle_name: dto.student_middle_name || undefined,
                        student_direction: dto.student_direction,
                        institute: {
                            connect: {
                                institute_id: dto.institute_id
                            }
                        }
                    }
                },
                profile_mail: dto.profile_mail,
                profile_phone: dto.profile_phone,
                profile_hash_pass: hashPass,
                profile_role: dto.role || student_role.student,
            },
            include: {
                student: true
            },
        })

        return {
            tokens: this.generateToken(newProfile),
            user: newProfile,
        };
    }

    static async login(dto: LoginDto) {
        const profile = await prisma.profile.findUnique({
            where: { profile_mail: dto.login },
            include: { student: true },
            omit: { profile_hash_pass: false }
        });
        if (!profile) throw new HttpError(StatusCodes.UNAUTHORIZED, 'Профиль не найден');

        const isPassEquals = await bcrypt.compare(dto.password, profile.profile_hash_pass);
        if (!isPassEquals) throw new HttpError(StatusCodes.UNAUTHORIZED, 'Неверный пароль');

        return {
            tokens: this.generateToken(profile),
            user: profile
        }
    }

    static async refresh(token: string) {
        try {
            const { sub } = jwt.verify(token, REFRESH_TOKEN) as unknown as { sub: number };
            const profile = await prisma.profile.findUnique({
                where: { profile_id: sub  },
                include: { student: true },
                omit: { profile_hash_pass: false }
            });
            if (!profile) throw new HttpError(StatusCodes.UNAUTHORIZED, 'No profile found');

            return {
                tokens: this.generateToken(profile),
                user: profile
            };
        } catch (error) {
            throw new HttpError(StatusCodes.UNAUTHORIZED, 'Невалидный или просроченный refresh-токен');
        }
    }
}