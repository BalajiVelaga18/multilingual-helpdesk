
const templates = {
  en: {
    billing:
      "We are sorry about the payment issue. Please provide the transaction ID, payment date and amount so the issue can be reviewed. Do not share your PIN or OTP.",

    technical:
      "We are sorry about the technical issue. If applicable, please restart the application and check for official updates. If the problem continues, share your device model, application version and any error message.",

    security_incident:
      "We are concerned about your account security. If you can access your account, change your password and enable two-factor authentication. Otherwise, use the account recovery option. Never share your password or OTP.",

    account:
      "We are sorry about the account access issue. Please verify your registered email address and use the account recovery option if needed. If you are expecting a reset email, check your spam folder.",

    other:
      "Thank you for contacting us. We do not have enough confirmed information to answer your request accurately. Please provide any additional relevant details so your request can be reviewed.",
  },

  hi: {
    billing:
      "भुगतान से जुड़ी इस परेशानी के लिए हमें खेद है। कृपया लेनदेन की आईडी, तारीख और राशि बताएं ताकि मामले की जांच की जा सके। अपना पिन या ओटीपी साझा न करें।",

    technical:
      "तकनीकी समस्या के लिए हमें खेद है। यदि संभव हो तो ऐप को दोबारा खोलें और उपलब्ध आधिकारिक अपडेट की जांच करें। समस्या बनी रहने पर डिवाइस का मॉडल, ऐप का संस्करण और त्रुटि संदेश बताएं।",

    security_incident:
      "हमें आपके खाते की सुरक्षा की चिंता है। यदि आप खाते में लॉगिन कर सकते हैं, तो पासवर्ड बदलें और दो-स्तरीय सुरक्षा चालू करें। अन्यथा खाता पुनर्प्राप्ति विकल्प का उपयोग करें। अपना पासवर्ड या ओटीपी साझा न करें।",

    account:
      "खाते से जुड़ी परेशानी के लिए हमें खेद है। कृपया अपने पंजीकृत ईमेल पते की जांच करें और जरूरत पड़ने पर खाता पुनर्प्राप्ति विकल्प का उपयोग करें। यदि रीसेट ईमेल नहीं मिल रहा है, तो स्पैम फोल्डर भी देखें।",

    other:
      "हमसे संपर्क करने के लिए धन्यवाद। आपके प्रश्न का सही उत्तर देने के लिए हमारे पास अभी पर्याप्त जानकारी नहीं है। कृपया संबंधित अतिरिक्त जानकारी प्रदान करें ताकि आपके अनुरोध की समीक्षा की जा सके।",
  },

  hinglish: {
    billing:
      "Payment ki is problem ke liye humein khed hai. Kripya transaction ID, payment date aur amount batayein, taaki issue check kiya ja sake. Apna PIN ya OTP share na karein.",

    technical:
      "Technical problem ke liye humein khed hai. Agar mumkin ho, toh app restart karein aur official updates check karein. Problem continue hone par device model, app version aur error message batayein.",

    security_incident:
      "Humein aapke account ki security ko lekar chinta hai. Agar account access kar pa rahe hain, toh password change karein aur two-factor authentication enable karein. Access nahi mil raha hai toh account recovery option use karein. Apna password ya OTP share na karein.",

    account:
      "Account ki problem ke liye humein khed hai. Apna registered email address verify karein aur zarurat padne par account recovery option use karein. Agar reset email nahi mil raha hai, toh spam folder bhi check karein.",

    other:
      "Humse contact karne ke liye dhanyavaad. Aapke sawaal ka sahi jawab dene ke liye abhi hamare paas confirmed information nahi hai. Kripya zaroori details batayein, taaki aapki request review ki ja sake.",
  },

  bn: {
    billing:
      "পেমেন্ট সংক্রান্ত সমস্যার জন্য আমরা দুঃখিত। অনুগ্রহ করে লেনদেনের আইডি, তারিখ ও টাকার পরিমাণ জানান, যাতে বিষয়টি যাচাই করা যায়। আপনার পিন বা ওটিপি শেয়ার করবেন না।",

    technical:
      "এই প্রযুক্তিগত সমস্যার জন্য আমরা দুঃখিত। সম্ভব হলে অ্যাপটি বন্ধ করে আবার খুলুন এবং নতুন সংস্করণ পাওয়া যাচ্ছে কি না দেখুন। সমস্যা থাকলে আপনার ডিভাইসের মডেল, অ্যাপের সংস্করণ এবং ত্রুটির বার্তাটি জানান।",

    security_incident:
      "আপনার অ্যাকাউন্টের নিরাপত্তা নিয়ে আমরা উদ্বিগ্ন। অ্যাকাউন্টে প্রবেশ করতে পারলে পাসওয়ার্ড পরিবর্তন করুন এবং দুই ধাপের যাচাইকরণ চালু করুন। প্রবেশ করতে না পারলে অ্যাকাউন্ট পুনরুদ্ধারের বিকল্প ব্যবহার করুন। পাসওয়ার্ড বা ওটিপি কাউকে জানাবেন না।",

    account:
      "অ্যাকাউন্ট সংক্রান্ত সমস্যার জন্য আমরা দুঃখিত। আপনার নিবন্ধিত ইমেল ঠিকানাটি যাচাই করুন এবং প্রয়োজনে অ্যাকাউন্ট পুনরুদ্ধারের বিকল্প ব্যবহার করুন। পাসওয়ার্ড পরিবর্তনের ইমেল না পেলে স্প্যাম ফোল্ডারটিও দেখুন।",

    other:
      "আমাদের সঙ্গে যোগাযোগ করার জন্য ধন্যবাদ। আপনার প্রশ্নের সঠিক উত্তর দেওয়ার জন্য আমাদের কাছে এখন পর্যাপ্ত নিশ্চিত তথ্য নেই। অনুগ্রহ করে প্রয়োজনীয় অতিরিক্ত তথ্য জানান, যাতে আপনার অনুরোধটি পর্যালোচনা করা যায়।",
  },

  banglish: {
    billing:
      "Payment-er shomosshar jonno amra dukhito. Onugroho kore transaction ID, tarikh ebong takar poriman janan, jate bishoyti jachai kora jay. Apnar PIN ba OTP share korben na.",

    technical:
      "Ei technical shomosshar jonno amra dukhito. Shombhob hole app-ti bondho kore abar khulun ebong official update ache kina dekhun. Shomossha thakle device model, app version ebong error message janan.",

    security_incident:
      "Apnar account-er nirapotta niye amra chintito. Account access korte parle password change korun ebong two-factor authentication chalu korun. Access korte na parle account recovery option byabohar korun. Password ba OTP karo sathe share korben na.",

    account:
      "Account-er shomosshar jonno amra dukhito. Apnar registered email address jachai korun ebong proyojone account recovery option byabohar korun. Reset email na pele spam folder-o dekhun.",

    other:
      "Amader sathe jogajog korar jonno dhonnobad. Apnar proshner shothik uttor dewar jonno amader kache ekhono porjapto nishchit tothyo nei. Onugroho kore proyojoniyo aro tothyo janan, jate apnar request review kora jay.",
  },
};

function getFallbackReply(languageKey, category) {
  const profile = templates[languageKey];

  if (!profile) {
    return null;
  }

  return profile[category] || profile.other;
}

module.exports = {
  getFallbackReply,
};
