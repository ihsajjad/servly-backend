import { check } from "express-validator";

export const userDataValidator = [
  check("name").notEmpty().withMessage("Name is required"),
  check("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email"),
  check("password")
    .notEmpty()
    .withMessage("Password is required!")
    .isLength({ min: 6 })
    .withMessage("Password has to be minimum 6 characters"),
];

export const loginDataValidator = [
  check("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email"),
  check("password")
    .notEmpty()
    .withMessage("Password is required!")
    .isLength({ min: 6 })
    .withMessage("Password has to be minimum 6 characters"),
];

export const providerInputValidator = [
  check("userId")
    .optional()
    .notEmpty()
    .withMessage("UserId is required")
    .isMongoId()
    .withMessage("Invalid UserId"),

  check("bio")
    .optional()
    .isString()
    .withMessage("Bio must be a string")
    .isLength({ max: 1000 })
    .withMessage("Bio must be under 1000 characters"),

  check("skills")
    .notEmpty()
    .withMessage("Skills are required")
    .custom((value) => {
      let skills = value;
      if (typeof value === "string") {
        try {
          skills = JSON.parse(value);
        } catch {
          skills = value.split(",").map((s: string) => s.trim());
        }
      }
      if (!Array.isArray(skills) || skills.length === 0) {
        throw new Error("Skills must be a non-empty array");
      }
      if (skills.some((s: unknown) => typeof s !== "string" || !s.trim())) {
        throw new Error("Each skill must be a non-empty string");
      }
      return true;
    }),

  check("experienceYears")
    .notEmpty()
    .withMessage("Experience years is required")
    .isNumeric()
    .withMessage("Experience years must be a number")
    .custom((value) => {
      const n = Number(value);
      if (n < 0 || n > 80)
        throw new Error("Experience must be between 0 and 80");
      return true;
    }),

  check("hourlyRate")
    .optional({ values: "falsy" })
    .isNumeric()
    .withMessage("Hourly rate must be a number")
    .custom((value) => {
      if (Number(value) < 0) throw new Error("Hourly rate cannot be negative");
      return true;
    }),

  check("city")
    .notEmpty()
    .withMessage("City is required")
    .isString()
    .withMessage("City must be a string")
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("City must be between 2 and 80 characters"),

  check("address")
    .optional()
    .isString()
    .withMessage("Address must be a string")
    .isLength({ max: 300 })
    .withMessage("Address must be under 300 characters"),

  check("nidNumber")
    .notEmpty()
    .withMessage("NID number is required")
    .isString()
    .withMessage("NID number must be a string")
    .trim()
    .isLength({ min: 5, max: 30 })
    .withMessage("NID number must be between 5 and 30 characters"),

  // Files are on req.files, not req.body — check them here
  check("nidImage").custom((_value, { req }) => {
    const files = req.files as
      | { [field: string]: Express.Multer.File[] }
      | undefined;
    const nid = files?.nidImage?.[0];
    if (!nid) throw new Error("NID image is required");
    if (!nid.mimetype.startsWith("image/")) {
      throw new Error("NID image must be an image file");
    }
    if (nid.size > 5 * 1024 * 1024) {
      throw new Error("NID image must be under 5MB");
    }
    return true;
  }),

  check("certificate").custom((_value, { req }) => {
    const files = req.files as
      | { [field: string]: Express.Multer.File[] }
      | undefined;
    const cert = files?.certificate?.[0];
    if (!cert) return true; // optional
    if (
      !cert.mimetype.startsWith("image/") &&
      cert.mimetype !== "application/pdf"
    ) {
      throw new Error("Certificate must be an image or PDF");
    }
    if (cert.size > 10 * 1024 * 1024) {
      throw new Error("Certificate must be under 10MB");
    }
    return true;
  }),
];
