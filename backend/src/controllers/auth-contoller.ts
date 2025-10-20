import { NextFunction, Request, Response } from "express"
import { User } from "../model/user";
import { generateVerificationToken } from "../utils/generateVerificationToken";
import { generateJWTToken } from "../utils/generateToken";
import { sendPasswordResetEmail, sendResetSuccessEmail, sendVerificationEmail, sendWelcomeEmail } from "../resend/email";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { AppError } from "../utils/AppError";




export const getAllusers = async (req: Request, res: Response) => {

    const users = await User.find({});
    res.send(users);
}
export const getSingleUsaer = async (req: Request, res: Response, next: NextFunction) => {
    const { id } = await req.params
    console.log(id)
    const user = await User.findOne({ id: id });
    if (!user) return next(new AppError('user not found', 404))
    res.send(user);
}

export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;
        const verificationToken = generateVerificationToken();
        const userCreated = await User.create({
            name,
            email,
            password,
            verificationToken,
            verificationTokenExpiresAt: Date.now() + 24 * 60 * 60 * 1000,
        });
        generateJWTToken(res, userCreated.id);
        await sendVerificationEmail(userCreated.email, verificationToken);
        res.status(201).json({
            success: true,
            message: "User created successfully",
            user: {
                ...userCreated.toObject(),
                password: undefined,
            },
        });
    } catch (error) {
        console.log("error registering user", error);

        if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
            console.log("ERoor : " + error)
            return res.status(404).json({
                success: false,
                message: "هذا البريد الإلكتروني مستخدم بالفعل. يرجى تسجيل الدخول أو استخدام بريد آخر.",
            });
        }


    }
}

export const login = async (req: Request, res: Response) => {
    const { email, password } = await req.body

    try {
        const isExistUser = await User.findOne({ email })

        if (!isExistUser) {
            return res.status(404).json({
                success: false,
                message: "Invalid credentials"
            })
        }

        const isPasswordValid = await bcrypt.compare(password, isExistUser.password);

        if (!isPasswordValid) {
            return res.status(200).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const isVerified = isExistUser.isVerified;
        if (!isVerified) {
            return res
                .status(400)
                .json({ success: false, message: "Email not verified" });
        }
        generateJWTToken(res, isExistUser.id);
        res.status(200).json({
            success: true,
            message: "Login successful",
            user: isExistUser
        });
    } catch (error) {
        if (error instanceof Error) {
            console.log("error logging in", error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

}
export const logout = async (req: Request, res: Response) => {
    res.clearCookie("token");
    res.status(200).json({ success: true, message: "Logged out successfully" });
}
export const verifyEmail = async (req: Request, res: Response) => {


    try {
        const { code } = await req.body

        const user = await User.findOne({
            verificationToken: code,
            verificationTokenExpiresAt: { $gt: Date.now() }
        })

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired verification code",
            });
        }

        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpiresAt = undefined;
        await user.save();

        await sendWelcomeEmail(user.email, user.name);

        res.status(200).json({
            success: true,
            message: "Email verified successfully",
        });

    } catch (error) {
        if (error instanceof Error) {
            console.log("error verifying email", error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

}

export const forgotPassword = async (req: Request, res: Response) => {
    try {
        const { email } = await req.body
        const user = await User.findOne({ email })
        if (!user) {
            return res
                .status(400)
                .json({ success: false, message: "User not found" });
        }
        const resetPasswordToken = crypto.randomBytes(32).toString("hex");
        const resetPasswordExpiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

        user.resetPasswordToken = resetPasswordToken;
        user.resetPasswordExpiresAt = resetPasswordExpiresAt;

        await user.save();

        await sendPasswordResetEmail(
            user.email,
            `${process.env.CLIENT_URL}/reset-password/${resetPasswordToken}`
        );

        res.status(200).json({
            success: true,
            message: "Password reset email sent successfully!",
        });



    } catch (error) {
        console.log("error sending password reset email", error);
        if (error instanceof Error) {
            console.log("error sending password reset email", error);
            res.status(400).json({ success: false, message: error.message });
        }
    }
}



export const resetPassword = async (req: Request, res: Response) => {
    try {
        const { token } = req.params;
        const { password } = req.body;
        console.log(token)
        console.log(password)
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpiresAt: { $gt: Date.now() },
        });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset password token",
            });
        }
        // const hashedPassword = await bcrypt.hash(password, 10);
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpiresAt = undefined;
        await user.save();

        await sendResetSuccessEmail(user.email);


        res.status(200).json({
            success: true,
            message: "Password reset successfully",
        });
    } catch (error) {



    }
}

