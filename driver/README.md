# ParkFlow ড্রাইভার গাইড

এই গাইডে Driver portal-এ অ্যাকাউন্ট তৈরি, পার্কিং খোঁজা ও বুক করা, check-in/check-out, ইতিহাস, পেমেন্ট রসিদ, issue রিপোর্ট এবং অন্যান্য সুবিধা ব্যবহারের নিয়ম দেওয়া হয়েছে।

## অ্যাকাউন্ট তৈরি ও প্রবেশ

### নতুন অ্যাকাউন্ট

1. `http://localhost:5173/register` খুলুন।
2. নাম, বৈধ ইমেইল, অন্তত 8 অক্ষরের পাসওয়ার্ড এবং বৈধ বাংলাদেশি মোবাইল নম্বর দিন।
3. **Create account** চাপলে আবেদন `Pending` status-এ এই ব্রাউজারে সংরক্ষিত হবে।
4. Admin-এর **Driver approvals** পেজে আবেদন **Approve** না করা পর্যন্ত ওই ইমেইল দিয়ে লগইন করা যাবে না।

Rejected আবেদনকারী লগইনে সহায়তার বার্তা পাবেন; Demo-তে প্রকৃত email notification পাঠানো হয় না।

### লগইন

- সাধারণ লগইন পেজ `http://localhost:5173/login` থেকে **Driver** বেছে নিন।
- অথবা সরাসরি `http://localhost:5173/driver/login` খুলুন।
- ডেমোতে নিবন্ধিত Pending/Rejected অ্যাকাউন্ট ব্লক হয়। অন্য ক্ষেত্রে বৈধ ইমেইল ও non-empty পাসওয়ার্ড দিয়ে লোকাল ডেমো সেশন চালু করা যায়—এটি প্রকৃত password যাচাই নয়।

## Driver portal-এর পেজ

### Dashboard — `/driver/dashboard`

মোট booking, Active reservation, Completed booking, খরচ, পরবর্তী reservation এবং কাছাকাছি লোকেশনের availability দেখুন। দ্রুত **View check-in code**, **Reservation details** এবং **Explore nearby parking**-এ যেতে পারেন।

### Find parking — `/driver/find-parking`

- লোকেশন, তারিখ/সময়, সময়সীমা ও অন্যান্য উপলভ্য filter ব্যবহার করে পার্কিং খুঁজুন।
- লোকেশনের hourly price, distance, availability ও সুবিধা তুলনা করুন।
- উপযুক্ত slot নির্বাচন করে reservation নিশ্চিত করুন।
- উপলভ্যতা বা সময়ের সংঘর্ষ থাকলে UI validation দেখায়; সফল ডেমো বুকিংয়ের পর booking ID, space এবং মোট মূল্য দেখা যায়।

### Reservations — `/driver/reservations`

আসন্ন, Active বা Completed reservation দেখুন। উপলভ্য booking-এর বিস্তারিত খুলুন; বাতিল করা যায় এমন আসন্ন reservation-এ cancel action ব্যবহার করুন। Booking status ও space availability ডেমো ডেটা অনুযায়ী বদলায়।

### Check-in / Check-out — `/driver/check-in`

- Upcoming booking-এর জন্য পেজে প্রদর্শিত ছয় সংখ্যার ডেমো OTP ব্যবহার করুন। চাইলে Manager-কে কোডটি দেখিয়ে তাঁর portal থেকেও যাচাই করাতে পারেন।
- ডেমো OTP: **482916**।
- Driver portal-এর **Verify & check in** বা **Verify & check out** action সঠিক OTP যাচাই করে session status আপডেট করে।
- ভুল OTP দিলে validation error দেখা যায় এবং booking status বদলায় না।

### History — `/driver/history`

আগের Completed parking session, তারিখ, লোকেশন, গাড়ি, booking এবং খরচ পর্যালোচনা করুন।

### Payments — `/driver/payments`

ডেমো payment record, transaction status ও reservation-সংশ্লিষ্ট অর্থের বিবরণ দেখুন। Receipt print করতে **Download receipt**/print action ব্যবহার করুন। পেজটি প্রকৃত টাকা চার্জ করে না।

### Violations — `/driver/violations`

পার্কিং সমস্যা বা violation রিপোর্ট করতে category, location ও বিবরণ দিন। জমা দেওয়ার পর reference এবং tracking status দেখুন; ম্যানেজার রিপোর্টটি review ও resolve করতে পারে।

### Messages — `/driver/messages`

ম্যানেজারের সঙ্গে ডেমো conversation-এ বার্তা পাঠান ও উত্তর দেখুন। বার্তা ব্রাউজারে সংরক্ষিত হয়; এটি real-time network chat নয়।

### Profile ও Settings

- `/driver/profile` থেকে লোকাল ডেমো প্রোফাইলের তথ্য সম্পাদনা করুন।
- `/driver/settings` থেকে উপলভ্য notification/preferences বদলান।
- Save/Update action-এর পর পেজে নিশ্চিতকরণ দেখানো হয়। কোনো বাস্তব notification পাঠানো হয় না।

## রসিদ ও PDF

রসিদ বা রিপোর্টের print action একটি print-ready browser window খোলে। Print ডায়ালগ থেকে **Save as PDF** বেছে নিন। Popup blocker চালু থাকলে এই সাইটের popup অনুমোদন করুন। PDF server থেকে তৈরি বা ডাউনলোড হয় না।

## ডেটা ও গোপনীয়তা

এই প্রকল্পে production backend নেই। ডেমো অ্যাকাউন্ট, booking, profile, messages এবং reports browser `localStorage`/MSW mock API-তে থাকে। Browser-এর site data পরিষ্কার করলে এই একই browser-এর ডেমো ডেটা মুছে যাবে।

## সংশ্লিষ্ট গাইড

- [Admin গাইড](../Admin/README.md)
- [Manager গাইড](../Manager/README.md)
- [Guest ও অ্যাপ চালানোর গাইড](../frontend/README.md)
