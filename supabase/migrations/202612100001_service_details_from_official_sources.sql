-- Fills in "What it offers" and "What to bring" for the six starting services,
-- using national law only (checked 10 December 2026):
--   RA 9994  Expanded Senior Citizens Act and its IRR  https://lawphil.net/statutes/repacts/ra2010/ra_9994_2010.html
--   RA 11916 Social pension of at least P1,000 a month  https://lawphil.net/statutes/repacts/ra2022/ra_11916_2022.html
--   RA 10645 PhilHealth coverage of all senior citizens https://lawphil.net/statutes/repacts/ra2014/ra_10645_2014.html
--   DSWD Social Pension Program                         https://fo1.dswd.gov.ph/programs/social-pension-program/
-- Local document checklists differ by city or municipality, so "What to bring" says to confirm with the office.
-- Rows are matched by title; services renamed by staff are left alone. Run once in the Supabase SQL editor.

update public.services set
  description = 'A monthly stipend of at least ₱1,000 for senior citizens who are poor (indigent).',
  details = array[
    'At least ₱1,000 every month (Republic Act 11916).',
    'For senior citizens who are frail, sickly or have a disability.',
    'For those with no pension, no permanent income and no regular support from family or relatives.',
    'The OSCA and the social welfare office announce when the money is given out.'
  ],
  requirements = array[
    'Your senior citizen (OSCA) ID, or another government ID that shows your age.',
    'Ask your OSCA or social welfare office for the current application form and checklist.'
  ],
  updated_at = now()
where title = 'Social Pension';

update public.services set
  description = 'A free ID from the OSCA of your city or municipality that proves you are 60 or older.',
  details = array[
    'Free of charge, and honored everywhere in the Philippines.',
    'Lets you use the 20% discount, VAT exemption and express lanes.',
    'The OSCA also gives a free purchase booklet for your medicines.'
  ],
  requirements = array[
    'Proof that you are 60 or older and a Filipino citizen.',
    'Ask your OSCA for its exact list of documents; it can differ from place to place.'
  ],
  updated_at = now()
where title = 'Senior Citizen ID';

update public.services set
  description = 'Free care in government health facilities, discounts in private ones, and PhilHealth coverage.',
  details = array[
    'Free medical and dental services, laboratory tests and X-rays in government hospitals and health centers.',
    '20% discount and no VAT on doctors'' fees, medical and dental services and tests in private clinics and hospitals.',
    'Free flu and pneumonia vaccines from the Department of Health for indigent senior citizens.',
    'Every senior citizen is covered by PhilHealth (Republic Act 10645).'
  ],
  requirements = array[
    'Your senior citizen (OSCA) ID, or another government ID that shows your age.'
  ],
  updated_at = now()
where title = 'Health Services';

update public.services set
  description = '20% off and no VAT on your medicines and on aids such as eyeglasses and hearing aids.',
  details = array[
    '20% discount and no VAT on medicines, including flu and pneumonia vaccines.',
    'The same discount on eyeglasses, hearing aids, dentures, walkers, wheelchairs and adult diapers.',
    'A family member can buy for you if they bring the items listed below.'
  ],
  requirements = array[
    'Your senior citizen (OSCA) ID.',
    'Your purchase booklet from the OSCA.',
    'The doctor''s prescription, when the medicine needs one.',
    'If someone buys for you: a letter from you saying they may buy for you.'
  ],
  updated_at = now()
where title = 'Medicine Assistance';

update public.services set
  description = 'Programs, learning and skills training for senior citizens, through the OSCA and your barangay.',
  details = array[
    'The OSCA plans programs for senior citizens in your city or municipality every year.',
    'Scholarships and financial help for college, vocational and technical courses.',
    'No training fees for government livelihood and skills programs.'
  ],
  requirements = array[
    'Your senior citizen (OSCA) ID.',
    'Ask your OSCA or barangay which activities are open now.'
  ],
  updated_at = now()
where title = 'Community Programs';

update public.services set
  description = 'Which papers prove you can use senior citizen benefits.',
  details = array[
    'Best: your senior citizen ID from the OSCA, honored everywhere in the country.',
    'Also accepted: your passport.',
    'Also accepted: a government ID that shows your age and citizenship, such as a driver''s license, voter''s ID, SSS or GSIS ID, PRC card or postal ID.',
    'Each service may ask for more; the office in charge has the current checklist.'
  ],
  requirements = array[
    'Bring the original ID, not only a photocopy.'
  ],
  updated_at = now()
where title = 'Requirements Guide';
