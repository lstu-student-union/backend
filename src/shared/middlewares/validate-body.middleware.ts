import {RequestHandler} from "express";
import {plainToInstance} from "class-transformer";
import {validate, ValidationError} from "class-validator";
import {StatusCodes} from "http-status-codes";


export const validateBody = (
    dtoClass: any,
): RequestHandler<any, any, any, any> =>
    async (
        req,
        res,
        next
    ) => {
        const dtoInstance = plainToInstance(dtoClass, req.body || {});

        validate(dtoInstance).then((errors: ValidationError[]) => {
            if (errors.length > 0) {
                const constraints = errors.map(err => Object.values(err.constraints || {}).flat());
                return res.status(StatusCodes.BAD_REQUEST).send({message: constraints});
            }

            req.body = dtoInstance;
            next()
        }).catch(err => next(err));


    }