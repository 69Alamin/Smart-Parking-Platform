# ParkFlow অ্যাডমিন গাইড

এই গাইডে ParkFlow-এর Admin workspace ব্যবহার করে পার্কিং ম্যানেজার, ড্রাইভার, লোকেশন, স্পেস, মূল্য, ভায়োলেশন এবং রিপোর্ট পরিচালনার নিয়ম দেওয়া হয়েছে।

## অ্যাডমিন পোর্টালে প্রবেশ

- সরাসরি `http://localhost:5173/admin/login` খুলুন, অথবা সাধারণ লগইন পেজে (`/login`) গিয়ে **Admin** নির্বাচন করুন।
- ডেমোতে বৈধ ইমেইল ও যেকোনো non-empty পাসওয়ার্ড দিলেই প্রবেশ করা যায়। এটি প্রকৃত পরিচয় যাচাই নয়; সার্ভার বা ব্যাকএন্ড নেই।
- লগইন অবস্থা একই ব্রাউজারের `localStorage`-এ থাকে। সাইন আউট করলে অ্যাডমিন সেশন শেষ হয়, কিন্তু ডেমো ডেটা মুছে যায় না।

## নেভিগেশন ও কাজ

### ১. System overview

`/admin`-এ মোট ব্যবহারকারী, লোকেশন, স্পেস, রিজার্ভেশন, আয় এবং গড় occupancy-র সারাংশ দেখা যায়। **Export report** চাপলে প্রিন্ট-উপযোগী রিপোর্ট খোলে; ব্রাউজারের Print ডায়ালগে **Save as PDF** বেছে PDF হিসেবে রাখা যায়।

### ২. Parking managers

`/admin/managers` থেকে:

- **Add parking manager** দিয়ে নাম, ইমেইল, ফোন এবং লোকেশন নির্বাচন করে ম্যানেজার যোগ করুন।
- **Suspend / Activate** দিয়ে ওই ম্যানেজারের ডেমো অ্যাক্সেসের অবস্থা বদলান।
- **Remove** দিয়ে নিশ্চিতকরণের পর তালিকা থেকে ম্যানেজার সরান।
- সার্চ ও status filter দিয়ে তালিকা খুঁজুন।

**Send invite** একটি UI ডেমো ফলাফল দেখায়; ইমেইল পাঠানো বা প্রকৃত অ্যাকাউন্ট তৈরি হয় না।

### ৩. Driver approvals

`/admin/approvals`-এ নতুন ড্রাইভার রেজিস্ট্রেশন এবং ডেমো আবেদন দেখুন।

- **Review** দিয়ে আবেদনকারীর উপলভ্য বিবরণ দেখুন।
- **Approve** করলে ওই ব্রাউজারে থাকা আবেদনটির status `Approved` হয়।
- **Reject** করলে status `Rejected` হয়।
- Pending বা Rejected আবেদনকারীর লগইন আটকে যায়; অনুমোদনের পর ড্রাইভার লগইন করতে পারে।

### ৪. Parking locations

`/admin/locations`-এ লোকেশন, ম্যানেজার, ধারণক্ষমতা, occupancy, hourly rate এবং status দেখুন।

- **Add parking location** দিয়ে নাম, এলাকা, capacity, ঘণ্টাপ্রতি rate ও manager দিন।
- **Maintenance / Activate** দিয়ে লোকেশন চালু বা রক্ষণাবেক্ষণ অবস্থায় রাখুন।
- নতুন লোকেশন ও স্থানীয় rate Guest-এর public listing-এ ডেমো ডেটা হিসেবে প্রতিফলিত হয়।

### ৫. Parking spaces

`/admin/spaces`-এ floor নির্বাচন করুন। প্রতিটি স্পেসে ক্লিক করলে status ধারাবাহিকভাবে **Available → Blocked → Occupied → Available** হয়। **Add space** নির্বাচিত floor-এ একটি নতুন Available স্পেস যোগ করে।

### ৬. Dynamic pricing

`/admin/pricing`-এ লোকেশন নির্বাচন করে base hourly rate, peak-hour multiplier, weekend multiplier এবং occupancy-based surge পরিবর্তন করুন। সারাংশে standard, peak, weekend ও সম্ভাব্য সর্বোচ্চ rate দেখা যায়। **Save pricing** পরিবর্তনের ডেমো নিশ্চিতকরণ দেখায়; মানগুলো এই ব্রাউজারে সংরক্ষিত হয়।

### ৭. Violation categories

`/admin/violations`-এ নিয়মের নাম, জরিমানা ও severity দেখুন।

- **Add category** দিয়ে নতুন নিয়ম যোগ করুন।
- **Disable / Enable** দিয়ে নিয়ম সক্রিয় বা নিষ্ক্রিয় করুন।
- **Remove** দিয়ে নিশ্চিতকরণের পর নিয়ম মুছুন।

### ৮. System reports

`/admin/reports`-এ বর্তমান মাসসহ সাম্প্রতিক রিপোর্টিং সময় বেছে লোকেশনভিত্তিক reservation, occupancy, revenue এবং incident দেখুন।

- **Download CSV** একটি CSV ফাইল ডাউনলোড করে।
- **Monthly PDF** প্রিন্ট-উপযোগী রিপোর্ট খোলে; ব্রাউজারের Print ডায়ালগ থেকে **Save as PDF** নির্বাচন করুন।
- পপ-আপ ব্লক হলে রিপোর্ট উইন্ডো খোলার অনুমতি দিন।

## ডেটা ও ডেমো সীমাবদ্ধতা

- সব পরিবর্তন ব্রাউজারের `localStorage` ও MSW mock API-তে সিমুলেট করা হয়; কোনো production backend নেই।
- এই ব্রাউজার প্রোফাইলে Admin, Manager, Driver এবং Guest-এর ডেমো ডেটা পরস্পরের সঙ্গে ভাগ হতে পারে।
- আসল ইমেইল, SMS, আমন্ত্রণ, অর্থপ্রদান বা পরিচয় যাচাই হয় না।
- সব ডেমো ডেটা মুছতে browser settings থেকে `localhost`-এর site data পরিষ্কার করুন। এতে অন্য role-এর ডেটাও মুছে যাবে।

## সংশ্লিষ্ট গাইড

- [Manager গাইড](../Manager/README.md)
- [Driver গাইড](../driver/README.md)
- [Guest ও অ্যাপ চালানোর গাইড](../frontend/README.md)
