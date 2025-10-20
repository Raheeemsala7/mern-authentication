import { resend } from "./config";
import { verificationTokenEmailTemplate, WELCOME_EMAIL_TEMPLATE } from "./email-templates";

export const sendVerificationEmail = async (email: string, verificationToken: string) => {
    try {
        await resend.emails.send({
            from: "Acme <onboarding@resend.dev>",
            to: [email],
            subject: "Verify Your Email Address Now",
            html: verificationTokenEmailTemplate.replace(
                "{verificationToken}",
                verificationToken
            ),
        });
    } catch (error) {
        console.log("error sending verification email", error);
        throw new Error("Error sending verification email");
    }
};
export const sendWelcomeEmail = async (email: string, name: string) => {
    try {
        await resend.emails.send({
            from: "Acme <onboarding@resend.dev>",
            to: [email],
            subject: "Welcome to our company",
            html: WELCOME_EMAIL_TEMPLATE.replace(
                "{name}",
                name
            ),
        });
    } catch (error) {
        console.log("error sending verification email", error);
        throw new Error("Error sending verification email");
    }
};



export const sendPasswordResetEmail = async (email: string, resetURL: string) => {
    try {
        await resend.emails.send({
            from: "Acme <onboarding@resend.dev>",
            to: [email],
            subject: "Reset Your Password",
            html: `Click <a href="${resetURL}">here</a> to reset your password`,
        });
    } catch (error) {
        console.log("error sending password reset email", error);
    }
};

export const sendResetSuccessEmail = async (email: string) => {
    try {
        await resend.emails.send({
            from: "Acme <onboarding@resend.dev>",
            to: [email],
            subject: "Password Reset Was Successful",
            html: `Your password was reset successfully`,
        });
    } catch (error) {
        console.log("error sending password reset successful email", error);
    }
}