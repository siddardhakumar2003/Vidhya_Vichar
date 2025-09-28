import { Instructor } from "../models/Instructor.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function createInstructor(req, res) {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: "name, email and password is required" });
        }
        const existing = await Instructor.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: "Email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const instructor = new Instructor({
            name,
            email,
            password: hashedPassword
        });

        await instructor.save();

        res.status(201).json({ message: "Instructor created Succesfully" });
    } catch (error) {
        console.error("Error creating instructor:", error);
        res.status(500).json({ error: "Failed to create Instructor" });
    }
}

export async function loginInstructor(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        const instructor = await Instructor.findOne({ email });
        if (!instructor) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, instructor.password);
        if (!isMatch) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: instructor._id, email: instructor.email },
            process.env.JWT_SECRET || "mern",
            { expiresIn: "1d" }
        );

        res.status(200).json({ token, instructor: { id: instructor._id, name: instructor.name, email: instructor.email } });
    } catch (error) {
        console.error("Error logging in instructor:", error);
        res.status(500).json({ error: "Failed to login" });
    }
}

