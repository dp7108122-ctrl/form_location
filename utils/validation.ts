export const validateEmail = (email: string): boolean => {
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(email);
};

export const validatePhone = (phone: string): boolean => {
  // Checks for exactly 10 digits
  return /^\d{10}$/.test(phone);
};

export const validateRequired = (value: string): boolean => {
  return value.trim().length > 0;
};
