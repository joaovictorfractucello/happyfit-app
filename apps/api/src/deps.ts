import type { EmailService } from "./lib/email/email-service";
import type { GoogleIdentityVerifier } from "./lib/google-identity";
import type { MealEstimator } from "./lib/meal-estimator";
import type { CommonPasswordChecker } from "./lib/pwned-passwords";

export type Deps = {
  email: EmailService;
  googleIdentity: GoogleIdentityVerifier;
  mealEstimator: MealEstimator;
  checkCommonPassword: CommonPasswordChecker;
};
