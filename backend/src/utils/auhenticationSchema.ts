import { Request, Response, NextFunction } from "express";
import joi from "joi";
import { AppError } from "./AppError";

const loginSchema = joi.object({
    email: joi.string().email().required(),
    password: joi.string().min(3).max(20).required()
})

const signSchema = joi.object({
    name: joi.string().min(3).max(20),
    email: joi.string().email().required(),
    password: joi.string().min(3).max(20).required()
})

export const signupValidation = (req: Request, res: Response, next: NextFunction) => {
    const { error } = signSchema.validate(req.body);
    if (error) return next(new AppError(error.message, 400, error.details))
    next()
}
export const loginValidation = (req: Request, res: Response, next: NextFunction) => {
    const { error } = loginSchema.validate(req.body);
    if (error) return next(new AppError(error.message, 400, error.details))
    next()
}
