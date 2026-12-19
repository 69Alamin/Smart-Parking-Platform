# ParkFlow Guest গাইড ও অ্যাপ চালানোর নিয়ম

এই গাইড Guest হিসেবে public website ব্যবহার এবং স্থানীয় কম্পিউটারে ParkFlow frontend চালু করার পদ্ধতি দেখায়।

## Guest হিসেবে ব্যবহার

Guest লগইন ছাড়াই public পেজগুলো দেখতে পারেন:

- `/` — ParkFlow-এর পরিচিতি, পার্কিং খোঁজা ও সাধারণ তথ্য।
- `/find-parking` — লোকেশন, উপলভ্য স্পেস, rate এবং সুবিধা খুঁজুন।
- `/find-parking/:id` — নির্দিষ্ট লোকেশনের ঠিকানা, সুবিধা, মূল্য ও availability দেখুন।
- `/pricing` — ঘণ্টাপ্রতি মূল্যের তথ্য ও pricing FAQ।
- `/support` — যোগাযোগ ও সহায়তার তথ্য; contact link আপনার email app খুলতে পারে।

Guest reservation করতে চাইলে **Log in** বা **Create account** দিয়ে Driver flow-তে যান। নতুন Driver account Admin অনুমোদনের পর ব্যবহারযোগ্য হয়।

### Guest-এর জন্য ডেটা সীমাবদ্ধতা

Public listing-এ দেখা availability ও rate ডেমো ডেটা; এটি বাস্তব সময়ের পার্কিং সেন্সর বা কোনো production service থেকে আসে না। একই browser-এ Admin/Manager-এর করা কিছু লোকাল ডেমো পরিবর্তন listing-এ প্রতিফলিত হতে পারে। Payment, email, SMS বা support submission বাস্তবে backend-এ পাঠানো হয় না।

## লোকাল ডেভেলপমেন্টে চালানো

প্রয়োজন: Node.js এবং npm।

```bash
cd frontend
npm ci
npm run dev
```

টার্মিনালে Vite যে URL দেখায় সেটি খুলুন; সাধারণত `http://localhost:5173`।

## যাচাই ও production build

`frontend` ডিরেক্টরির ভেতর থেকে:

```bash
npm run lint
npm run build
npm run preview
```

- `lint` ESLint চালায়।
- `build` production bundle তৈরি করে `frontend/dist/`-এ।
- `preview` তৈরি করা bundle স্থানীয়ভাবে দেখায়।

Development mode-এ Driver portal-এর API request-গুলো MSW mock service worker দ্বারা intercept হয়। Production build-এ আলাদা backend যোগ করা হয়নি; এটি frontend-only demonstration।

## Role-ভিত্তিক গাইড

- [Admin গাইড](../Admin/README.md)
- [Manager গাইড](../Manager/README.md)
- [Driver গাইড](../driver/README.md)

## ডেমো ডেটা পরিষ্কার

পরিবর্তনগুলো ব্রাউজারের `localStorage`-এ থাকে। Browser settings থেকে `localhost`-এর site data মুছলে Demo session, registration, booking, pricing, messages ও অন্যান্য লোকাল পরিবর্তনও মুছে যাবে। এটি সব role-এর ডেটাকে প্রভাবিত করতে পারে।
