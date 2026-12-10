-- "Who can get this" for each service, shown first on the service page.
-- Also moves "ask your OSCA…" lines out of "What to bring" (they are steps, not things to bring)
-- and replaces the words "stipend" and "indigent" in the Social Pension summary with plain words.
-- Same official sources as 202612100001 and 202612100002. Run after those two, once, in the Supabase SQL editor.
-- Rows are matched by title; services renamed by staff are left alone.

alter table public.services add column if not exists eligibility text[] not null default '{}';

update public.services set
  description = 'A monthly cash allowance of at least ₱1,000 for senior citizens who are poor.',
  eligibility = array[
    'Senior citizens who are frail, sickly or have a disability.',
    'No pension from the government or a private company.',
    'No permanent income, and no regular support from family or relatives.'
  ],
  details = array[
    'At least ₱1,000 every month (Republic Act 11916).',
    'Ask your OSCA or social welfare office for the application form. They check whether you qualify.',
    'The OSCA and the social welfare office announce when the money is given out.'
  ],
  requirements = array[
    'Your senior citizen (OSCA) ID, or another government ID that shows your age.'
  ],
  updated_at = now()
where title = 'Social Pension';

update public.services set
  eligibility = array[
    'Filipino citizens aged 60 or older.',
    'You apply at the OSCA of the city or municipality where you live.'
  ],
  details = array[
    'Free of charge, and honored everywhere in the Philippines.',
    'Lets you use the 20% discount, VAT exemption and express lanes.',
    'The OSCA also gives a free purchase booklet for your medicines.',
    'Each OSCA has its own list of documents, so ask yours before you go.'
  ],
  requirements = array[
    'Proof that you are 60 or older and a Filipino citizen, such as a birth certificate or passport.'
  ],
  updated_at = now()
where title = 'Senior Citizen ID';

update public.services set
  eligibility = array['Senior citizens aged 60 or older.'],
  updated_at = now()
where title = 'Health Services';

update public.services set
  eligibility = array['Senior citizens aged 60 or older, for their own medicines and aids.'],
  updated_at = now()
where title = 'Medicine Assistance';

update public.services set
  eligibility = array['Senior citizens aged 60 or older.'],
  details = array[
    'The OSCA plans programs for senior citizens in your city or municipality every year.',
    'Scholarships and financial help for college, vocational and technical courses.',
    'No training fees for government livelihood and skills programs.',
    'Ask your OSCA or barangay which activities are open now.'
  ],
  requirements = array['Your senior citizen (OSCA) ID.'],
  updated_at = now()
where title = 'Community Programs';

update public.services set
  eligibility = array[
    'Senior citizens whose ID was lost or damaged.',
    'Senior citizens who moved to another city or municipality.'
  ],
  updated_at = now()
where title = 'Senior Citizen ID Replacement';

update public.services set
  eligibility = array['Senior citizens who have a senior citizen ID.'],
  details = array[
    'Free of charge from your OSCA (Republic Act 9994).',
    'Bring it with your senior citizen ID whenever you buy medicine with the 20% discount.',
    'Some cities also give a booklet for groceries and basic needs.',
    'Some OSCAs ask for an ID photo for the booklet, so ask yours first.'
  ],
  requirements = array['Your senior citizen ID.'],
  updated_at = now()
where title = 'Purchase Booklet for Medicines';

update public.services set
  eligibility = array['The nearest relative of a senior citizen who has died.'],
  details = array[
    'By law, the nearest relative of an indigent senior citizen who has died can receive at least ₱2,000 (Republic Act 9994).',
    'Many cities and municipalities also give their own burial or mortuary assistance; the amount differs by place.',
    'A family member applies. Ask your OSCA where to go in your city or municipality, and for its full list of documents.'
  ],
  requirements = array[
    'The senior citizen ID of the person who died.',
    'A copy of the death certificate.',
    'Proof that you are a relative, such as a birth or marriage certificate.'
  ],
  updated_at = now()
where title = 'Burial Assistance';

update public.services set
  eligibility = array['Filipinos who reach 80, 85, 90, 95 or 100 years old, living in the Philippines or abroad.'],
  details = array[
    '₱10,000 at ages 80, 85, 90 and 95 (Republic Act 11982).',
    '₱100,000 and a letter from the President at age 100.',
    'Given within one year of reaching the age.',
    'Some cities add their own birthday gift for senior citizens.',
    'Ask your OSCA whether you are already on the list.'
  ],
  requirements = array['Your senior citizen ID, or another ID that shows your birth date.'],
  updated_at = now()
where title = 'Milestone Birthday Cash Gift';

update public.services set
  eligibility = array['Any senior citizen who was refused the discount, or a family member helping them.'],
  updated_at = now()
where title = 'Report a Refused Discount';
