import User from "../models/User.js";
import passwordService from "../services/passwordService.js";
import tokenService from "../services/tokenService.js";
import fileService from "../services/fileService.js";

class UserController {
    async register(req, res) {
        try {
            const { firstName, lastName, email, password } = req.body;
            
            const user = await User.findOne({ email });
            if (user) {
                return res.status(400).json({ message: "Пользователь с такой почтой уже существует" });
            }

            const hash = await passwordService.hashPassword(password);
            const newUser = await User.create({ firstName, lastName, email, password: hash });

            const token = tokenService.generateToken(newUser._id);

            return res.status(201).json({
                token, 
                user: {
                    id: newUser._id,
                    firstName: newUser.firstName,
                    lastName: newUser.lastName,
                    email: newUser.email,
                    avatar: newUser.avatar
                }
            });
        } catch (err) {
            return res.status(500).json({ message: "Ошибка при регистрации", err: err.message });
        }
    }

    async login(req, res) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ message: "Email и пароль обязательны для заполнения!" });
            }

            const user = await User.findOne({ email }).select("+password");
            if (!user) {
                return res.status(400).json({ message: "Неверные данные" });
            }

            const isPassword = await passwordService.comparePassword(password, user.password);
            if (!isPassword) {
                return res.status(400).json({ message: "Неверные данные" });
            }

            const token = tokenService.generateToken(user._id);

            return res.status(200).json({
                token, 
                user: {
                    id: user._id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    avatar: user.avatar
                }
            });
        } catch (err) {
            return res.status(500).json({ message: "Ошибка при авторизации", err: err.message });
        }
    }

    async getMe(req, res) {
        try {
            const { _id, firstName, lastName, email, avatar } = req.user;
            return res.status(200).json({ id: _id, firstName, lastName, email, avatar });
        } catch (err) {
            return res.status(500).json({ message: "Ошибка при получении профиля", err: err.message });
        }
    }

    async changeMe(req, res) {
        try {
            const { _id } = req.user;
            const { firstName, lastName, email, avatar } = req.body;

            const isUserExist = await User.findById(_id);
            if (!isUserExist) {
                return res.status(404).json({ message: "Такого пользователя не существует!" });
            }

            const updatedUserData = {};

            if (firstName) updatedUserData.firstName = firstName;
            if (lastName) updatedUserData.lastName = lastName;
            if (req.files && req.files.avatar) {
                const avatarPath = await fileService.saveFile(req.files.avatar);
                if (avatarPath) {
                    updatedUserData.avatar = avatarPath;
                }
            } else if (avatar) {
                updatedUserData.avatar = avatar;
            }

            if (email) {
                const isEmailTaken = await User.findOne({ email, _id: { $ne: _id } });
                if (isEmailTaken) {
                    return res.status(400).json({ message: "Пользователь с такой почтой уже существует" });
                }
                updatedUserData.email = email;
            }

            const updatedUser = await User.findByIdAndUpdate(_id, updatedUserData, { new: true });

            return res.status(200).json({
                id: updatedUser._id,
                firstName: updatedUser.firstName,
                lastName: updatedUser.lastName,
                email: updatedUser.email,
                avatar: updatedUser.avatar
            });
        } catch (err) {
            return res.status(500).json({ message: "Ошибка при обновлении профиля", err: err.message });
        }
    }
}

export default new UserController();
