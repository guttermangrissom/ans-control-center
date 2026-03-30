# A-N-S Control Center

This is a deployable mobile-friendly control center for A-N-S Handyman Service.

## What it does
- Creates leads
- Auto-runs pricing rules
- Adds an auto-text to the activity feed
- Keeps invoices manual until approved
- Marks deposits paid
- Moves leads into scheduled jobs
- Works well on iPhone and can be added to the home screen

## Pricing rules included
- Gutter cleaning: $175 for basic single-story
- Service call: $75 or $150 minimum depending on job detail keywords
- Flooring: calculated by flooring type and square footage in the details field

## Run it locally
```bash
npm install
npm start
```

Then open:
http://localhost:3000

## Deploy it
Deploy to any Node host that supports `npm install` and `npm start`.

Common flow:
1. Upload this folder to your host.
2. Set the start command to `npm start`.
3. Set the Node version your host prefers.
4. Deploy.
5. Open the live URL on your iPhone in Safari.
6. Tap Share > Add to Home Screen.

## Notes
- Data is stored in `data/store.json` for a simple starter setup.
- Real Twilio, Square, login, and database connections are not wired yet.
- `.env.example` is included for the next integration step.
