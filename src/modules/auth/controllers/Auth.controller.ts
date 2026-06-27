import {RequestHandler} from "express";
import {AuthService} from "../services/Auth.service";
import {CreateStudentDto} from "../../student/dtos/create-student.dto";
import {StatusCodes} from "http-status-codes";
import {LoginDto} from "../dtos/login.dto";

export class AuthController {
    static register: RequestHandler<{}, any, CreateStudentDto> = async (
        {body},
        res,
        next
    ) => {
        const {tokens, user} = await AuthService.register(body)

        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,
            maxAge: 21 * 24 * 60 * 60 * 1000,
            secure: false,
            sameSite: 'lax' as const
        })

        return res.status(StatusCodes.CREATED).json({
            ...tokens,
            user
        })
    }

    static login: RequestHandler<{}, any, LoginDto> = async (
        { body },
        res,
        next
    ) => {
        const { tokens, user: { profile_hash_pass, ...user }} = await AuthService.login(body)

        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,
            maxAge: 21 * 24 * 60 * 60 * 1000,
            secure: false,
            sameSite: 'lax' as const
        })

        return res.status(StatusCodes.OK).json({
            ...tokens,
            user
        })
    }

    static logout: RequestHandler = async (
        req,
        res,
        next
    ) => {
        res.clearCookie('refresh_token', {
            httpOnly: true,
            secure: false,
            sameSite: 'lax' as const
        });

        return res.status(StatusCodes.OK).json({
            message: "Успешный выход из системы"
        });
    }

    static refresh: RequestHandler<{}, any, { refresh_token: string }> = async (
        { cookies: { refresh_token } },
        res,
        next
    ) => {
        try {
            const { tokens, user } = await AuthService.refresh(refresh_token)

            res.cookie('refresh_token', tokens.refresh_token, {
                httpOnly: true,
                maxAge: 21 * 24 * 60 * 60 * 1000,
                secure: true,
                sameSite: 'none'
            })

            return res.status(StatusCodes.CREATED).json({
                ...tokens,
                user
            })
        } catch (error) {
            res.clearCookie('refresh_token', {
                httpOnly: true,
                secure: false,
                sameSite: 'lax' as const
            });
            next(error);
        }
    }
}