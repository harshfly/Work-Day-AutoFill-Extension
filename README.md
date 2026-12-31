# WorkdayAutoFill

Chrome extension that autofills Workday and Greenhouse job applications. Your answers stay in your browser.

Based on [job_app_filler](https://github.com/berellevy/job_app_filler) by Berel Levy; see `LICENSE.md`.

## Setup

```bash
npm install
npm test
npm run build
```

Open `chrome://extensions`, enable Developer mode, click **Load unpacked** and choose `dist`.

## Behaviour

- Only exact question matches are filled. Similar ones are suggestions.
- Sensitive questions (work authorization, sponsorship, gender, disability, salary and so on) are filled only when you click **Fill**.
- Passwords are never saved or filled.
- Export and import your answers from the extension popup.

## Known limits

- Not yet verified against live application pages.
- Page scripts on supported sites can still reach saved answers through the page-to-extension event channel.
- No Zoho Recruit support or resume parsing yet.
