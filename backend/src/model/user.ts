import mongoose from "mongoose";
import bcrypt from "bcrypt";


const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    resetPasswordToken: String,
    resetPasswordExpiresAt: Date,
    verificationToken: String,
    verificationTokenExpiresAt: Date
})


userSchema.pre("save", async function () {
    if (this.isModified("password")) {
        this.password = await bcrypt.hash(this.password, 12);
        
    }
    
})

userSchema.methods.checkPassword = async function(password :string){
	const currentDocument = this;
	console.log(currentDocument)
	const isMatch = await bcrypt.compare(password,currentDocument.password);
	return isMatch;
}

export const User = mongoose.model("User", userSchema); 