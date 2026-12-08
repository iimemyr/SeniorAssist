# SeniorAssist usability test with seniors

A short, friendly session to watch real older adults use SeniorAssist and learn where they hesitate. Plan for **3–5 seniors**, **about 30 minutes each**, one at a time. Five people usually find most of the big problems.

Also run the short **staff session** at the end with one or two office staff who will use the admin area.

## Before the sessions

- **Test accounts.** Create one senior test account per participant (for example `tester1@…`) with a made-up name. Do not use participants' real email addresses, IDs or phone numbers. Keep one administrator account for yourself.
- **Test data.** Make sure at least two services have "What this service offers" and "What to bring" filled in (admin → Services → Edit), and at least one published news item.
- **Device.** Use what they normally use (their own phone is best). If you lend a device, set screen brightness high and log out of everything personal. Have reading glasses nearby.
- **Place.** A quiet, well-lit table. One facilitator (talks) and, if possible, one note-taker (only writes).
- **Consent.** Explain the session, that it is the website being tested and not them, that they can stop at any time, and that notes will not include their name. Get their OK (written if your school requires it). Do not record video or audio unless they agree.
- **Print** one copy of the results sheet (at the end of this page) per participant.

## What to say at the start (read aloud)

> "Thank you for helping. We made a website for senior citizens, and we want to see if it is easy to use. We are testing the website, not you. If something is hard, that is the website's fault, and it helps us fix it.
>
> I will ask you to do a few small things. Please say out loud what you are thinking, for example 'I am looking for…'. I may not help you straight away, because I want to see what happens. If you want to stop at any time, just say so."

## Tasks for seniors

Read each task aloud and give it to them on a printed card in large type. Do not point at the screen or name buttons. If they are stuck for about 2 minutes, say "Let's move on" and mark the task "not completed".

| # | Task (read this aloud) | It went well if they… |
|---|---|---|
| 1 | "Open SeniorAssist. Tell me, in your own words, what this website is for." | Explain it roughly ("help for seniors", "ask the office") from the landing page. |
| 2 | "The words are a bit small for you. Make them bigger." | Open the **Accessibility** button (figure icon) and press **A+** or **A++**. Note whether they found the icon without help. |
| 3 | "Find out what you need to bring to apply for a senior citizen ID." | Go to Services, open the service, read **What to bring**. |
| 4 | "Keep this service so you can find it again later." | Press **Save**, and can find it again under **Saved**. |
| 5 | "Log in with this account." *(give them the test email and password on a card)* | Log in; if they make a mistake, understand the message. |
| 6 | "Ask the office for help with the social pension." | Complete all 4 steps and reach **Your request was sent**. Note whether they use **Change** or **Back**. |
| 7 | "Write down the number you would give the office if you called them about this." | Find the reference number (for example SA-4F2C1A). |
| 8 | "Later, you want to know how your request is going. Find that out." | Go to **My requests**, open the request, read the status and "What happens next". |
| 9 | "You are stuck and want to talk to a person. Where would you look?" | Find **Help** (or the help box) and the office or phone number. |
| 10 | *(optional)* "The screen looks too pale for you. Can you make it clearer?" | Open the **Accessibility** button again and turn on **High contrast**. |

While they work, note:
- **Completed?** Yes / with help / no.
- **Hesitations:** where they paused for more than about 5 seconds, scrolled back and forth, or tapped the wrong thing.
- **Their words:** short quotes, for example "Where is the button?", "Oh, that's easy".
- **Reading:** did they lean in, squint, or change text size on their own?

## Questions after the tasks

Ask aloud and let them answer in their own words. For the scale, show a printed row of five faces (😞 🙁 😐 🙂 😀) and let them point.

1. Overall, how easy was it to use? *(faces 1–5)*
2. Was the writing easy to read? *(faces 1–5)*
3. Were the buttons easy to see and press? *(faces 1–5)*
4. Was there anything confusing or worrying?
5. Is there anything you expected to find but did not?
6. Would you use this website yourself, or would you ask someone to help? Why?
7. Would you trust it with your request? Why or why not?

Thank them warmly.

## Short staff session (admin area)

With one or two office staff, on the admin account, using test requests only:

| # | Task | It went well if they… |
|---|---|---|
| A | "See which requests are waiting the longest." | Use the Overview **Needs attention** list or the Requests table. |
| B | "Move one request to 'In review'. Then change your mind." | Choose **In review**, **Save**, then press **Undo**. |
| C | "Add what seniors need to bring for one service." | Edit the service, fill in **What to bring**, check the preview, save. |
| D | "Write a draft announcement, then publish it." | Save a draft, then publish from the News list or the editor. |
| E | "Find a request by its reference number." | Use the search box with `SA-…`. |

Ask: What slowed you down? What would you want on the Overview page?

## Results sheet (one per participant)

Participant code: ______ (no names) · Age group: 60–69 / 70–79 / 80+ · Device: phone / tablet / computer · Uses the internet: daily / sometimes / rarely

| Task | Completed (yes / help / no) | Time (approx.) | Where they hesitated | Their words |
|---|---|---|---|---|
| 1 What is it for | | | | |
| 2 Bigger text | | | | |
| 3 What to bring | | | | |
| 4 Save a service | | | | |
| 5 Log in | | | | |
| 6 Ask for help | | | | |
| 7 Reference number | | | | |
| 8 Check progress | | | | |
| 9 Find help | | | | |
| 10 High contrast | | | | |

Faces (1–5): Overall ___ · Reading ___ · Buttons ___

Notes:

## Turning results into fixes

1. After all sessions, list every problem you saw, and how many participants hit it.
2. **Fix first:** anything that stopped 2 or more people, or anything that made someone worried about their information.
3. **Fix next:** places where people hesitated but managed.
4. Use the words participants used. If three people said "Where do I send it?", consider renaming the button.
5. After fixing, test the changed task again with one new person.

Record the findings and decisions in `docs/` (for example `docs/usability-results-2027-01.md`), and update [the senior-friendly-ui skill](../.claude/skills/senior-friendly-ui/SKILL.md) if a finding should become a rule for all future screens.
