generate_screenshots.js — Node 22, standard library only.
Run: node generate_screenshots.js
Produces screenshots/1-start.jpg, 2-play.jpg, 3-end.jpg at 1280x480, each under 256 KiB.
Uses a hidden browser via Playwright's Chromium to render the game at each ?shot and save JPEG.
Install Playwright once: npx playwright install chromium  (only needed the first time on a machine).
{
  "name": "generate_screenshots",
  "version": "1.0.0",
  "private": true
}