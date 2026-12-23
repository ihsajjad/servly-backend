import { Request, Response } from "express";
import { validationResult } from "express-validator";

export function inputValidator(req: Request, res: Response): boolean {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: errors
        .array()
        .map((itm: any) => itm.msg)
        .toString(),
    });
  }

  return errors.isEmpty();
}
