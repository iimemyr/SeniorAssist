-- Adds five services that most Offices for Senior Citizens Affairs (OSCA) offer, based on
-- national law and on what city OSCA pages have in common (checked 10 December 2026):
--   RA 9994 and its IRR (purchase booklet, death benefit, complaints)  https://lawphil.net/statutes/repacts/ra2010/ra_9994_2010.html
--   RA 11982 Expanded Centenarians Act                                https://lawphil.net/statutes/repacts/ra2024/ra_11982_2024.html
--   Mandaluyong OSCA (lost ID, mortuary assistance, complaints)       https://mandaluyong.gov.ph/office-for-senior-citizens-affairs/
--   Naga City OSCA (lost or replaced ID)                              https://www2.naga.gov.ph/ccgovernment-service/get-a-senior-citizens-id/
--   Davao City OSCA (booklets, complaints, burial assistance)         https://davaocity.gov.ph/departments/social-services/office-for-senior-citizens-affairs/
-- No city's fees, ordinances or contact details are used: every service tells people to confirm with their own OSCA.
-- Safe to run more than once: a service is only added when no service has that title yet.

insert into public.services (title, category, icon, description, details, requirements, office)
select v.title, v.category, v.icon, v.description, v.details, v.requirements, v.office
from (values
  (
    'Senior Citizen ID Replacement',
    'Documents',
    '🪪',
    'Get a new senior citizen ID if yours was lost or damaged, or if you moved to another city or municipality.',
    array[
      'Ask the OSCA of the city or municipality where you live now.',
      'A first ID is free. Some cities charge a small fee to replace a lost ID, and may waive it for indigent seniors.'
    ],
    array[
      'If your ID was lost: an affidavit of loss (some OSCAs help you fill it in).',
      'If your ID was damaged or you moved: your old ID.',
      'Recent ID photos; ask your OSCA for the size and number.',
      'Proof of where you live, such as a barangay certificate of residency.'
    ],
    'Local OSCA'
  ),
  (
    'Purchase Booklet for Medicines',
    'Health',
    '📒',
    'A free booklet from the OSCA where your discounted medicine purchases are written down.',
    array[
      'Free of charge from your OSCA (Republic Act 9994).',
      'Bring it with your senior citizen ID whenever you buy medicine with the 20% discount.',
      'Some cities also give a booklet for groceries and basic needs.'
    ],
    array[
      'Your senior citizen ID.',
      'Some OSCAs ask for an ID photo for the booklet; ask yours first.'
    ],
    'Local OSCA'
  ),
  (
    'Burial Assistance',
    'Financial',
    '🕊️',
    'Help for the family when a senior citizen dies.',
    array[
      'By law, the nearest relative of an indigent senior citizen who has died can receive at least ₱2,000 (Republic Act 9994).',
      'Many cities and municipalities also give their own burial or mortuary assistance; the amount differs by place.',
      'A family member applies; ask your OSCA where to go in your city or municipality.'
    ],
    array[
      'The senior citizen ID of the person who died.',
      'A copy of the death certificate.',
      'Proof that you are a relative, such as a birth or marriage certificate.',
      'Ask your OSCA for its full list before you go.'
    ],
    'OSCA or local social welfare office'
  ),
  (
    'Milestone Birthday Cash Gift',
    'Financial',
    '🎂',
    'A cash gift from the government for Filipinos who reach 80, 85, 90, 95 and 100 years old.',
    array[
      '₱10,000 at ages 80, 85, 90 and 95 (Republic Act 11982).',
      '₱100,000 and a letter from the President at age 100.',
      'Given within one year of reaching the age, to Filipinos in the Philippines or abroad.',
      'Some cities add their own birthday gift for senior citizens.'
    ],
    array[
      'Your senior citizen ID, or another ID that shows your birth date.',
      'Ask your OSCA whether you are already on the list and what else to bring.'
    ],
    'Local OSCA, with the National Commission of Senior Citizens'
  ),
  (
    'Report a Refused Discount',
    'Your rights',
    '⚖️',
    'Tell the office when a store, restaurant or transport refused your senior citizen discount.',
    array[
      'Refusing a valid senior citizen discount is against the law (Republic Act 9994).',
      'The OSCA keeps track of businesses that do not follow the law and helps you file a complaint.',
      'You can send this report here, and staff will follow it up with you.'
    ],
    array[
      'The name and address of the business.',
      'The date, and what happened.',
      'Your receipt, if you have one.',
      'Your senior citizen ID.'
    ],
    'Local OSCA'
  )
) as v(title, category, icon, description, details, requirements, office)
where not exists (select 1 from public.services s where s.title = v.title);
