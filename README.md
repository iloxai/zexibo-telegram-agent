# ZEXIBO Telegram Agent

মুমিতের ব্যক্তিগত Telegram সহকারী। বাংলায় বা English এ লিখলেই উত্তর দেয়।
PC লাগবে না, সব অনলাইনে চলবে। Cloudflare নেই।

## কীভাবে চলে

Code থাকে GitHub repo তে। GitHub থেকে Vercel এ publish হয় ফ্রি।
Telegram এ মেসেজ এলে Vercel এর `api/webhook.js` উত্তর দেয় সাথে সাথে।
GitHub একা bot চালায় না, GitHub শুধু code রাখে, চালায় Vercel।

## Live করার ধাপ

১. Bot তৈরি হয়ে গেছে। নাম `ZEXIBO`, username `@ZEXIBO_BOT` (bot তৈরি হয়ে গেছে)।
   BotFather একটা token দেবে। Token কাউকে দেবে না, chat এও না।

২. এই repo টা GitHub এ push করো।

৩. Vercel এ repo টা import করে Deploy করো।

৪. Vercel এর Settings, Environment Variables এ এই ৪টা বসাও:
   - `TELEGRAM_BOT_TOKEN` BotFather এর token
   - `GEMINI_API_KEY` তোমার ফ্রি Gemini key
   - `WEBHOOK_SECRET` নিজের বানানো গোপন লেখা, যেমন লম্বা এলোমেলো অক্ষর
   - `OWNER_ID` আপাতত `0`

   এইগুলো শুধু Vercel এ বসবে। GitHub code এ কখনো না, chat এ কখনো না।

৫. আবার Deploy করো, তারপর browser এ এই ঠিকানা খুলে webhook বসাও।
   নিজের আসল মান বসিয়ে নাও, এই লেখা কোথাও share কোরো না:

   `https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<তোমার-vercel-domain>/api/webhook&secret_token=<WEBHOOK_SECRET>`

   `ok true` দেখালে হয়ে গেছে।

৬. Telegram এ bot কে `/start` লেখো। bot তোমার id নম্বর দেখাবে।
   ওই নম্বর Vercel এ `OWNER_ID` তে বসিয়ে আবার Deploy করো।

শেষ। এরপর শুধু তোমার id থেকেই উত্তর দেবে, অন্য কেউ লিখলে চুপ থাকবে।

## BotFather সাজানো

- `/setdescription` আসসালামু আলাইকুম! আমি ZEXIBO, মুমিতের ব্যক্তিগত সহকারী। বাংলায় বা English এ লিখলেই উত্তর দেবো। শুরু করতে /start চাপো।
- `/setabouttext` ZEXIBO - ব্যক্তিগত সহকারী। ZEXIBO.
- `/setcommands`
  ```
  start - শুরু করো
  help - সাহায্য দেখো
  ```
- `/setuserpic` ZEXIBO লোগোর ছবি বসাও।

## নিরাপত্তা

Token আর key শুধু Vercel এর Environment Variables এ থাকবে।
Error এর লেখায় token বা key কখনো দেখানো হয় না।
