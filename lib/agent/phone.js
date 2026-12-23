// Shared by the browser (file preview) and the server (the check that counts).

export const latinDigits = (value) =>
  String(value ?? '')
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660)
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x06f0);

/** Any common spelling of a Saudi mobile number → +9665XXXXXXXX, else null. */
export function saudiMobile(value) {
  const digits = latinDigits(value).replace(/\D/g, '').replace(/^00/, '');
  const local = digits.replace(/^966/, '').replace(/^0/, '');
  return /^5\d{8}$/.test(local) ? `+966${local}` : null;
}

export const localPhone = (e164) => String(e164 || '').replace(/^\+966/, '0');
