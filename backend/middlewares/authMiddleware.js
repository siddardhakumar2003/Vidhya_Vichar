import jwt from "jsonwebtoken";

export function authenticate(req, res, next) {
    const { token } = req.body;

    if (!token) {
        return res.status(401).json({ error: "Authorization token missing" });
    }


    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "mern");
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ error: "Invalid or expired token" });
    }
}
