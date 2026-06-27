import {Request, RequestHandler} from "express";
import {StatusCodes} from "http-status-codes";
import jwt from "jsonwebtoken";
import {AuthService} from "../services/Auth.service";
import {student_role} from "../../../generated/prisma/enums";

const ACCESS_TOKEN = process.env.ACCESS_TOKEN || '';

export interface AuthenticatedRequest extends Request {
    user?: {
        profile_id: number;
        role: student_role;
    };
}

export const authGuard: RequestHandler = async (
    req: AuthenticatedRequest,
    res,
    next
) => {
    try {
        const authHeader = req.headers.authorization;
        let token: string | undefined;

        if (authHeader && authHeader.startsWith("Bearer ")) {
            token = authHeader.split(" ")[1];
        }

        if (!token) {
            const { refresh_token } = req.cookies;

            if (!refresh_token) {
                return res.status(StatusCodes.UNAUTHORIZED).json({
                    message: "Пользователь не авторизован (Токены отсутствуют)"
                });
            }

            try {
                const {tokens} = await AuthService.refresh(refresh_token);
                res.cookie("access_token", tokens.refresh_token, {
                    httpOnly: true,
                    secure: false,
                    sameSite: 'none'
                });

                res.setHeader('X-New-Access-Token', tokens.access_token);

                token = tokens.access_token;
            } catch (e) {
                return res.status(StatusCodes.UNAUTHORIZED).json({
                    message: "Сессия истекла, войдите заново"
                });
            }
        }

        const decoded = jwt.verify(token, ACCESS_TOKEN) as unknown as { sub: number, role: student_role};

        req.user = {
            profile_id: decoded.sub,
            role: decoded.role,
        }

        return next();
    } catch (error) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
            message: "Сессия истекла или токен невалиден"
        });
    }
}