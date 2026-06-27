import {AnyZodObject} from "zod/v3";
import {RequestHandler} from "express";
import {ZodError} from "zod";

interface RequestSchema {
    body?: AnyZodObject;
    query?: AnyZodObject;
    params?: AnyZodObject;
    cookies?: AnyZodObject;
}

export const validateRequestSchema = (
    schemas: RequestSchema
): RequestHandler => {
    return async (
        req,
        res,
        next
    ) => {
        try {
            if (schemas.params) {
                req.params = await schemas.params.parseAsync(req.params);
            }
            if (schemas.query) {
                req.query = await schemas.query.parseAsync(req.query);
            }
            if (schemas.body) {
                req.body = await schemas.body.parseAsync(req.body);
            }
            if (schemas.cookies) {
                req.cookies = await schemas.cookies.parseAsync(req.cookies);
            }
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                res.status(400).json({
                    status: 'error',
                    message: 'Validation failed',
                    errors: error.issues.map((err) => ({
                        field: err.path.slice(1).join('.'),
                        message: err.message,
                    })),
                });
                return;
            }
            next(error);
        }
    }
}