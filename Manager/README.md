# ParkFlow পার্কিং ম্যানেজার গাইড

এই গাইডে নির্ধারিত পার্কিং এলাকার reservation, স্পেস, check-in/check-out, violation, driver chat এবং মাসিক রিপোর্ট ব্যবহারের নিয়ম দেওয়া হয়েছে।

## ম্যানেজার পোর্টালে প্রবেশ

- সরাসরি `http://localhost:5173/manager/dashboard` খুলুন, অথবা `/login`-এ গিয়ে **Parking Manager** নির্বাচন করুন।
- ম্যানেজার পোর্টালের সাইন-ইন ফর্মে বৈধ ইমেইল এবং যেকোনো non-empty পাসওয়ার্ড ব্যবহার করা যায়। এটি শুধু লোকাল ডেমো সেশন তৈরি করে; প্রকৃত authentication নেই।
- লগইন সেশন এই ব্রাউজারে সংরক্ষিত থাকে। পাশের মেনু থেকে **Log out** করলে সেশন শেষ হবে, তবে ডেমো রেকর্ড থাকবে।

## ড্যাশবোর্ড ও মেনু

ম্যানেজার ডেমোতে বর্তমানে নির্ধারিত এলাকা **Bashundhara City Parking**। Dashboard-এ reservation, উপলভ্য স্পেস, খোলা issue এবং আসন্ন/চলমান booking-এর সারাংশ দেখা যায়।

### Reservations — `/manager/reservations`

- সব দৃশ্যমান reservation-এর booking ID, গাড়ির নম্বর, স্পেস, সময়, status ও মূল্য দেখুন।
- সার্চ বক্সে booking, গাড়ি বা status দিয়ে খুঁজুন।
- Upcoming booking-এ **Check in** এবং Active booking-এ **Check out** নির্বাচন করলে OTP যাচাইয়ের ফর্ম খুলবে।

### Parking spaces — `/manager/spaces`

- প্রতিটি স্পেসে ক্লিক করে status ঘুরিয়ে দিন: **Available → Occupied → Blocked → Available**।
- প্রতিটি পরিবর্তনের পর UI ফলাফল দেখায় এবং লোকাল ডেমো ডেটা আপডেট করে।
- পরিবর্তন ভুল হলে আবার ক্লিক করে পরবর্তী status-এ যান।

### Check-in / Check-out — `/manager/check-in`

1. সংশ্লিষ্ট booking-এর **Verify check-in** অথবা **Verify check-out** চাপুন।
2. ড্রাইভারের Driver portal-এ দেখানো ছয় সংখ্যার OTP লিখুন।
3. এই ডেমোর OTP হলো **482916**।
4. সঠিক OTP দিলে Upcoming reservation Active হয়; Active reservation Completed হয়।
5. ভুল OTP দিলে error দেখায় এবং reservation অপরিবর্তিত থাকে।

এটি লোকাল ডেমো যাচাই—SMS বা প্রকৃত OTP পরিষেবা নেই। ড্রাইভার নিজের `/driver/check-in` পেজেও একই ডেমো কোড দেখতে পারে।

### Violations — `/manager/violations`

- Driver-এর পাঠানো parking issue ও violation report দেখুন।
- **Resolve** দিয়ে issue সমাধান হিসেবে চিহ্নিত করুন।
- সমাধান করা রেকর্ডে **Reopen** চাপলে আবার খোলা যায়।
- পরিবর্তনগুলো ডেমো স্টোরেজে সংরক্ষিত হয়।

### Driver chat — `/manager/messages`

- বার্তা লিখে **Send reply** চাপুন।
- পাঠানো বার্তা একই browser-এর লোকাল conversation-এ দেখা যায়।
- সর্বোচ্চ 500 অক্ষর লেখা যায়; ফাঁকা বার্তা পাঠানো যায় না।
- এটি real-time server chat নয়; অন্য ব্যবহারকারীর সঙ্গে নেটওয়ার্ক যোগাযোগ হয় না।

### Monthly reports — `/manager/reports`

রিজার্ভেশন, Completed booking-এর আয়, occupancy, free/occupied/blocked স্পেস এবং খোলা violation-এর সারাংশ দেখুন। **Generate monthly PDF** প্রিন্ট-উপযোগী রিপোর্ট খোলে। ব্রাউজারের Print ডায়ালগে **Save as PDF** নির্বাচন করুন; পপ-আপ অনুমতি প্রয়োজন হতে পারে।

## ডেটা সম্পর্কে

ম্যানেজার পরিবর্তন একই ব্রাউজারে Driver ও Admin ডেমো ডেটার সঙ্গে ভাগ হতে পারে এবং `localStorage`-এ থাকে। Browser site data পরিষ্কার করলে সব role-এর ডেমো রেকর্ড মুছে যেতে পারে। কোনো production backend, ইমেইল/SMS বা প্রকৃত পার্কিং সিস্টেম সংযুক্ত নেই।

## সংশ্লিষ্ট গাইড

- [Admin গাইড](../Admin/README.md)
- [Driver গাইড](../driver/README.md)
- [Guest ও অ্যাপ চালানোর গাইড](../frontend/README.md)
