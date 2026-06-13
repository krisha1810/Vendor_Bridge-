export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone) => {
  // Allows optional +, numbers, spaces, hyphens, parentheses, length between 7 and 15
  const phoneRegex = /^\+?[0-9\s\-()]{7,15}$/;
  return phoneRegex.test(phone);
};

export const checkPasswordStrength = (pass) => {
  const checks = {
    length: pass.length >= 8,
    upper: /[A-Z]/.test(pass),
    lower: /[a-z]/.test(pass),
    digit: /[0-9]/.test(pass),
    special: /[^A-Za-z0-9]/.test(pass)
  };
  const score = Object.values(checks).filter(Boolean).length;
  return { score, checks };
};

export const getStrengthBarClass = (checks, idx) => {
  const score = Object.values(checks).filter(Boolean).length;
  if (score <= 2) return idx < score ? 'strength-weak' : '';
  if (score <= 4) return idx < score ? 'strength-medium' : '';
  return idx < score ? 'strength-strong' : '';
};
