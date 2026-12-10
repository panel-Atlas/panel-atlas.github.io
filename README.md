# Panel Atlas

A mobile-friendly website for browsing and reading Manga, Manhwa, Manhua and Comics. It is built with plain HTML, CSS and JavaScript, so it needs no installation and no server.

![Home, Filter, Details and Reader pages](screenshots/preview.jpg)

## Features

- **Browse and filter:** search by name, order by Addition Date or Update Date, and filter by status, length (one-shot, short, long), AI label, chapters, rating, review count and genre. Genres can be included or excluded.
- **Details page:** cover, status, length, AI label, genres, description, ratings, reviews and a chapter list.
- **Reader:** read by scrolling. Chapters load one after another (infinite scroll). The site remembers where you stopped.
- **Accounts:** sign up and log in. Your library, reading position, history and reading stats are saved to your account and follow you between devices.
- **Reviews and ratings:** 1 to 5 stars, comments, likes and replies, with level, creator and DEV badges beside the name.
- **Profiles:** a reading profile with level, XP, badges and a review profile (stats, star breakdown, filters). Other people can open it from a name. Email is never shown.
- **Levels:** reader level from reading time and pages read (every 10 pages count as 1 chapter, each page once per chapter). Creator level from uploads.
- **Creators:** upload series and chapters, bulk upload by ZIP, edit genres and status, and replace chapter pages (needs admin approval). Reasons for rejections are sent as notifications.
- **Admin:** tabs for Review, Series, Reports and Stats. Approve or reject series and chapters, approve changed chapters, edit genres, handle reports and see site numbers.
- **Library, Settings, Notifications, Genres, About, Contact, Privacy and FAQ pages.**

## Pages

`index.html`, `filter.html`, `details.html`, `reader.html`, `library.html`, `profile.html`, `user.html` (public profile), `notifications.html`, `settings.html`, `faq.html`, `about.html`, `contact.html`, `privacy.html`, `terms.html`, `legal.html`, `404.html`, plus the admin page.

## How it works

The site is plain HTML, CSS and JavaScript on GitHub Pages. Data and logins use Supabase (database, login and image storage). Only the public key is in the code. Row-level security rules in the database decide who can read or change what. The setup SQL files are in `supabase/`; they are run once, in order, in the Supabase SQL editor.

Settings and some reading data are also kept in the browser (`localStorage`). Clearing browser data removes the local copy, not the account copy.

## Files

- `style.css`: all styles.
- `script.js`: all site logic.
- `boot.js`, `supabase.js`, `theme.js`: startup, database connection and theme.
- `titles.js`: backup data used if the server cannot be reached.
- `supabase/`: SQL setup files.
- `screenshots/`: the preview image above.

## Not finished yet

- No email confirmation or password reset until a domain and email service are set up.
- Google sign-in and ads are planned for later.
- The Contact form is not connected.
- The Privacy Policy is a draft.

## License

Copyright (c) 2026 Ray. All rights reserved. You may not copy, reuse or redistribute this site or its code without written permission. See the `LICENSE` file. Comics added by creators keep their own licenses.
