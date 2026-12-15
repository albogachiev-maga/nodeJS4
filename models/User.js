import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Укажите имя пользователя!"],
    trim: true,
  },
  email: {
    type: String,
    required: [true, "Укажите email!"],
    trim: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    minlength: [6, "Пароль должен содержать минимум 6 символов!"],
    required: [true, "Укажите пароль!"],
    select: false,
  },
  avatar: {
    type: String,
    default: "",
  },
}, {
  timestamps: true,
});

export default mongoose.model("User", userSchema);
