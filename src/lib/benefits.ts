/**
 * Benefits of senior citizens under national law, written in plain words.
 * Every line comes from an official text listed in `benefitSources`; nothing here is local to one city.
 * Checked on 10 December 2026. Local offices (OSCA) may add their own programs and their own document checklists.
 */

export type Source = { id: string; label: string; href: string };

export const benefitSources: Source[] = [
  { id: "ra9994", label: "Republic Act 9994, the Expanded Senior Citizens Act of 2010, and its Implementing Rules", href: "https://lawphil.net/statutes/repacts/ra2010/ra_9994_2010.html" },
  { id: "ra11916", label: "Republic Act 11916 (2022), social pension of at least ₱1,000 a month", href: "https://lawphil.net/statutes/repacts/ra2022/ra_11916_2022.html" },
  { id: "ra11982", label: "Republic Act 11982 (2024), the Expanded Centenarians Act", href: "https://lawphil.net/statutes/repacts/ra2024/ra_11982_2024.html" },
  { id: "ra10645", label: "Republic Act 10645 (2014), PhilHealth coverage for all senior citizens", href: "https://lawphil.net/statutes/repacts/ra2014/ra_10645_2014.html" },
  { id: "dswd", label: "DSWD Social Pension Program", href: "https://fo1.dswd.gov.ph/programs/social-pension-program/" },
  { id: "ncsc", label: "National Commission of Senior Citizens (NCSC), offices and contacts", href: "https://www.ncsc.gov.ph/regional-offices" },
];

export const discountGroups: { title: string; items: string[] }[] = [
  {
    title: "Health and medicine",
    items: [
      "Medicines, including flu and pneumonia vaccines",
      "Doctors' fees in private hospitals and clinics, and home health care",
      "Medical and dental services, laboratory tests and X-rays in private clinics",
      "Eyeglasses, hearing aids, dentures, walkers, wheelchairs and adult diapers",
    ],
  },
  {
    title: "Getting around",
    items: [
      "Buses, jeepneys, taxis and shuttle services",
      "LRT, MRT and PNR trains",
      "Domestic flights and boat trips",
    ],
  },
  {
    title: "Food, stays and leisure",
    items: [
      "Restaurants, for your own meal",
      "Hotels and other places to stay",
      "Cinemas, theaters, concerts and other places of leisure",
    ],
  },
  {
    title: "Funeral and burial",
    items: ["Funeral and burial services for a senior citizen who has died"],
  },
];

export const cashGifts: { age: string; amount: string }[] = [
  { age: "80 years old", amount: "₱10,000" },
  { age: "85 years old", amount: "₱10,000" },
  { age: "90 years old", amount: "₱10,000" },
  { age: "95 years old", amount: "₱10,000" },
  { age: "100 years old", amount: "₱100,000 and a letter from the President" },
];

/** Central office contact details as listed on ncsc.gov.ph/regional-offices. */
export const ncscContact = {
  email: "contact@ncsc.gov.ph",
  phones: ["(02) 8567-5646", "0962-274-3622"],
  address: "20th floor, The Upper Class Tower, Quezon Avenue corner Scout Reyes, Quezon City",
};
