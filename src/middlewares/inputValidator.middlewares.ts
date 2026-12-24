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
  check("nidImageUrl")
    .trim()
    .notEmpty()
    .withMessage("NID Image Url number is required")
    .isURL()
    .withMessage("Invalid NID image Url"),

  check("certificateUrl")
    .trim()
    .optional({ values: "null" })
    .isURL()
    .withMessage("Invalid NID image Url"),
];
