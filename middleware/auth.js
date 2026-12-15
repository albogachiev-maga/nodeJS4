import User from "../models/User.js";
import tokenService from "../services/tokenService.js";

class Auth {
    async authUser(req, res, next) {
        try {
            const token = tokenService.extractToken(req);

            if (!token) {
                return res.status(401).json({ message: "Токен отсутствует" })
            }

            const payload = tokenService.verifyToken(token);

            const user = await User.findById(payload.id);

            if (!user) {
                return res.status(401).json({ message: "Пользователь не найден" })
            }

            req.user = user;
            next()
        } catch (err) {
            return res.status(401).json({ message: "Невалидный токен" })
        }
    }
}

export default new Auth();