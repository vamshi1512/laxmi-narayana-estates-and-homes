export const business = {
  name: "Laxmi Narayana Estates and Homes",
  phone: "+91 96698 89777",
  secondaryPhone: "+91 98859 97666",
  tel: "tel:+919669889777",
  email: "krvlaxminarayanaestatesandhome@gmail.com",
  address:
    "Villa No. 169, 1st Floor, Hirise Meadows, Mallampet, K.V. Rangareddy, Telangana 500090, India",
};
export function internationalNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length === 10 ? "91" + digits : digits;
}
export function whatsapp(project?: string, number = business.phone) {
  return (
    "https://wa.me/" +
    internationalNumber(number) +
    "?text=" +
    encodeURIComponent(
      project
        ? `Hi, I'm interested in ${project}. Please share the latest price and availability.`
        : "Hi, I found your website and would like help finding a property.",
    )
  );
}
export const directions =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(business.address);

export function contactFromSettings(s: import("./types").Settings) {
  const phone = s.primaryPhone || business.phone;
  return {
    name: s.businessName || business.name,
    phone,
    secondaryPhone: s.secondaryPhone ?? business.secondaryPhone,
    secondaryTel:
      "tel:+" +
      internationalNumber(s.secondaryPhone ?? business.secondaryPhone),
    tel: "tel:+" + internationalNumber(phone),
    email: s.email || business.email,
    address: s.officeAddress || business.address,
    contactPerson: s.contactPerson || "Rajeev",
  };
}
