import {RequestHandler} from "express";
import {plainToInstance} from "class-transformer";
import {validate, ValidationError} from "class-validator";
import {StatusCodes} from "http-status-codes";

export const validateQuery = (
    dtoClass: any
): RequestHandler<any, any, any, any> => async (
    req,
    res,
    next
) => {
    const transformedQuery = plainToInstance(dtoClass, req.query, {
        enableImplicitConversion: true,
    })

    const errors: ValidationError[] = await validate(transformedQuery);

    if (errors.length > 0) {
        const constraints = errors.map(err => Object.values(err.constraints || {}).flat()).flat();
        return res.status(StatusCodes.BAD_REQUEST).json({ errors: constraints });
    }

    for (const key in req.query) {
        delete req.query[key];
    }
    Object.assign(req.query, transformedQuery)
    next()
}