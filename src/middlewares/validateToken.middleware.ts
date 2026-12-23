import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload, VerifyErrors } from "jsonwebtoken";
import { UserType } from "../lib/data-types";

declare global {
  namespace Express {
    interface Request {
      user: UserType;
    }
  }
}

export const validateToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const token = await req.cookies["auth_token"];

  if (!token)
    return res
      .status(401)
      .json({ success: false, message: "Token is required!" });

  jwt.verify(
    token,
    process.env.JWT_SECRET_KEY as string,
    async (
      error: VerifyErrors | null,
      decoded: JwtPayload | string | undefined,
    ) => {
      if (error)
        return res
          .status(401)
          .json({ success: false, message: "Token expired!" });

      // set the user's info to the req for authorization
      const user = (await decoded) as UserType;

      req.user = user;
      next();
    },
  );
};
