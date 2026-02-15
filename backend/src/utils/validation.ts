export class ValidationUtils {
  /**
   * Validate email format
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate that a string is not empty
   */
  static isNotEmpty(value: string): boolean {
    return value.trim().length > 0;
  }

  /**
   * Validate that a value is one of the allowed values
   */
  static isOneOf<T>(value: T, allowedValues: T[]): boolean {
    return allowedValues.includes(value);
  }
}
