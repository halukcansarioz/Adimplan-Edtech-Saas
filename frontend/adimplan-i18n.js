(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_lang';
  var DICT = {
    'Hedefler ve Kaynaklar': 'Goals and Resources',
    'Analiz ve Rapor': 'Analysis and Report',
    'Haftalık ve Günlük Program': 'Weekly and Daily Schedule',
    'Kişisel Notum': 'My Private Note',
    'Ekstra Çalışma': 'Extra Study',
    'Koçumla Mesajlar': 'Messages with My Coach',
    'Takvim ve Bildirimler': 'Calendar and Notifications',
    'Görevlerim': 'My Tasks',
    'Panelim': 'My Panel',
    'Araçlar': 'Tools',
    'Hesap': 'Account',
    'Menü': 'Menu',
    'Öğrencim': 'My Student',
    'Kaç Net': 'Net Calculator',
    'Puan Hesapla': 'Score Calculator',
    'Kronometre': 'Stopwatch',
    'Odak Araçları': 'Focus Tools',
    'Yenile': 'Refresh',
    'Öğrenci Görevleri (gerçek kayıtlar)': 'Student Tasks (live records)',
    'Öğrenciler (gerçek kayıtlar)': 'Students (live records)',
    'Bekliyor': 'Pending',
    'Öğrenci': 'Student',
    'Görev': 'Task',
    'Tür': 'Type',
    'Not (isteğe bağlı)': 'Note (optional)',
    'Son gün (isteğe bağlı)': 'Due date (optional)',
    'Hazır görev (isteğe bağlı)': 'Task template (optional)',
    'Görevi ata': 'Assign task',
    'Listedeki tüm öğrencilere ata': 'Assign to all listed students',
    'Arşivdekileri göster': 'Show archived',
    'Arşivden çıkar': 'Restore from archive',
    'Arşivle': 'Archive',
    'Kalıcı sil': 'Delete permanently',
    'Vazgeç': 'Cancel',
    'Hesabı bağlı': 'Account linked',
    'Hesabı yok': 'No account',
    'Hedef ekle': 'Add goal',
    'Kaynak ekle': 'Add resource',
    'Hedef değer': 'Target value',
    'Görev yok': 'No tasks',
    'Deneme sayısı': 'Number of exams',
    'En yüksek net': 'Highest net',
    'Deneme çöz': 'Take a practice exam',
    'Derse göre': 'By subject',
    'Rapor Özeti': 'Report Summary',
    'Raporu yazdır / PDF': 'Print report / PDF',
    'Konu adı': 'Topic name',
    'Soru sayısı': 'Question count',
    'Soru Çözümü': 'Question Practice',
    'Konu tekrarı': 'Topic review',
    'Çözülen soru': 'Solved questions',
    'Özel konu ekle': 'Add custom topic',
    'Çalışmayı ekle': 'Add study entry',
    'Kaydı ekle': 'Add entry',
    'Öğrenci ekle': 'Add student',
    'Hızlı tarih': 'Quick date',
    'Bu güne hızlı görev': 'Quick task for this day',
    'Yanlış defterini gözden geçir': 'Review your wrong-answer notebook',
    'Bu kayıt silinsin mi?': 'Delete this record?',
    '‹ Önceki hafta': '‹ Previous week',
    'Ekle': 'Add',
    'Silmeyi onaylamak için öğrencinin adı': "Student's name to confirm deletion",
    'Yalnızca Son gün alanındaki tarih': 'Only the date in the Due date field',
    '✓ Öğrenci tamamladı olarak işaretledi': '✓ Student marked it as completed',
    'Bildiriminiz hesabınıza kaydedildi.': 'Your report was saved to your account.',
        "14 Gün Ücretsiz Deneme · Kurulum Gerektirmez": "14-Day Free Trial · No Setup Required",
      "Koçluğunu büyütmenin en zarif yolu.": "The most elegant way to grow your coaching.",
  "Koçluğunu büyütmenin": "The most elegant way",
  "en zarif yolu.": "to grow your coaching.",
  "14 Gün Ücretsiz Deneme": "14-Day Free Trial",
  "Kurulum Gerektirmez": "No Setup Required",
    "Öğrenci takibi, haftalık ders programı, deneme net analizi ve veli raporlamasını tek çatı altında toplayan yeni nesil eğitim koçluğu platformu.": "A next-generation education coaching platform that brings student tracking, weekly study schedules, practice exam net analysis, and parent reporting under one roof.",
    'Özellikler': 'Features',
    'Fiyatlandırma': 'Pricing',
    'Fiyatlar': 'Pricing',
    'Kurumsal': 'Enterprise',
    'Yol Haritası': 'Roadmap',
    'Çözümler': 'Solutions',
    'SSS': 'FAQ',
    'İletişim': 'Contact',
    'Giriş': 'Sign In',
    'Giriş Yap': 'Sign In',
    'Ücretsiz Başla': 'Start Free',
    '14 Gün Ücretsiz Başla': 'Start 14-Day Free Trial',
    '14 Gün Ücretsiz Dene': 'Try 14 Days Free',
    'Özellikleri İncele': 'Explore Features',
    'Adimplan · Koç Paneli': 'Adimplan · Coach Panel',
    'Adimplan · Öğrenci Paneli': 'Adimplan · Student Panel',
    'Koç veya öğrenci davet et': 'Invite a coach or student',
    'Ana uygulama': 'Main app',
    'Verilerim': 'My data',
    'Paket Talebi': 'Plan Request',
    'Bu ekranda ödeme alınmaz. Paketinizi seçip talebinizi WhatsApp üzerinden gönderin.': 'No payment is taken on this screen. Choose your plan and send your request on WhatsApp.',
    'Talebiniz, açılan WhatsApp ekranında mesajı gönderdiğinizde bize ulaşır.': 'Your request reaches us once you send the message in WhatsApp.',
    "WhatsApp'ta Talep Mesajını Aç": 'Open Request Message in WhatsApp',
    'Haftalık Program Taslağı': 'Weekly Schedule Draft',
    'Seçimlerinize göre sabit kurallarla oluşturulur; yapay zekâ kullanılmaz.': 'Built from your choices using fixed rules; no AI is used.',
    'Taslak Oluştur': 'Create Draft',
    'Örnek gösterim: sayfadaki işaretli kutuları sayar. Gerçek görev kayıtlarına bağlı değildir ve kaydedilmez.': 'Sample view: it counts the ticked boxes on this page. It is not linked to real task records and is not saved.',
    'Paket Seçimi': 'Choose Plan',
    'Hesaplanan Tutar': 'Calculated Amount',
    'Koç Paneli': 'Coach Panel',
    'Program Oluşturucu': 'Schedule Builder',
    'Öğrenci Paneli': 'Student Panel',
    'Optik Okuyucu': 'Optical Scanner',
    'Veli Raporu': 'Parent Report',
    'Yönetici Paneli': 'Admin Panel',
    'Süper Admin': 'Super Admin',
    'Başlangıç': 'Starter',
    'Orta': 'Growth',
    'Profesyonel': 'Professional',
    'En Popüler': 'Most Popular',
    'Size Özel Teklif': 'Custom Quote',
    'Planı Seç': 'Select Plan',
    'Hemen Başla': 'Get Started',
    'Sınırsız Öğrenci': 'Unlimited Students',
    '0–5 Öğrenci': '0–5 Students',
    '0–15 Öğrenci': '0–15 Students',
    '0–25 Öğrenci': '0–25 Students',
    '0–60 Öğrenci': '0–60 Students',
    'Ana Sayfa': 'Home',
    'Haftalık Program': 'Weekly Schedule',
    'Günlük Program': 'Daily Schedule',
    'Görüşmeler': 'Meetings',
    'Öğrenciler': 'Students',
    'Konu Takibi': 'Topic Tracking',
    'Hedefler': 'Goals',
    'Hedeflerim': 'My Goals',
    'Kaynaklar': 'Resources',
    'Kaynak Kütüphanem': 'My Resource Library',
    'Deneme Analitiği': 'Exam Analytics',
    'Deneme Netlerim': 'My Exam Scores',
    'Yanlış Analizi': 'Mistake Analysis',
    'Fotoğraftan Optik': 'Optical Scan from Photo',
    'Genel Raporlar': 'General Reports',
    'Haftalık Raporlar': 'Weekly Reports',
    'Ödeme Takibi': 'Payment Tracking',
    'Mesajlar': 'Messages',
    'Profil': 'Profile',
    'Çıkış': 'Sign Out',
    'Çıkış Yap': 'Sign Out',
    'Çıkış yap': 'Sign out',
    'E-posta': 'Email',
    'Şifre': 'Password',
    'Gönder': 'Send',
    'Kaydet': 'Save',
    'İptal': 'Cancel',
    'Sil': 'Delete',
    'Düzenle': 'Edit',
    'Aktif': 'Active',
    'Geçmiş': 'History',
    'Tamamla': 'Complete',
    '+ İlerlet': '+ Advance',
    '- Azalt': '- Decrease',
    '+ Yeni Hedef': '+ New Goal',
    '+ Görev Ekle': '+ Add Task',
    'Kayıt Olmadan Canlı Demoyu Dene': 'Try Live Demo Without Sign Up',
    '← Ana Sayfaya Dön': '← Back to Home',
    'Panele dön': 'Back to panel',
    'Hata Bildir': 'Report a Bug',
    'Bir hata mı gördünüz?': 'Spotted a bug?',
    'Kısa anketi doldur': 'Take the short survey',
    'Kullanılabilirlik anketi': 'Usability survey',
    'Lütfen 10 sorunun hepsini cevaplayın.': 'Please answer all 10 questions.',
    'Teşekkürler! Anketiniz kaydedildi.': 'Thanks! Your survey was saved.',
    'İlk adımların': 'Your first steps',
    'Gizle': 'Hide',
    'Koçuna bağlan': 'Connect to your coach',
    'İlk görevini tamamla': 'Complete your first task',
    'Deneme netini ekle': 'Add an exam net',
    'İlk öğrencini ekle': 'Add your first student',
    'İlk görevi ata': 'Assign the first task',
    'Bir öğrenciyi hesabına bağla (davet)': 'Connect a student to their account (invite)',
    'Bugün': 'Today',
    'Bugün Dikkat (gerçek kayıtlar)': 'Needs attention today (live records)',
    'Bugün için görevin yok. İyi iş!': 'No tasks for today. Nice work!',
    'Tüm görevlere git': 'Go to all tasks',
    'Bugün son gün': 'Due today',
    'Bugün dikkat gerektiren öğrenci yok ✓': 'No students need attention today ✓',
    'Haftalık özeti aç': 'Open the weekly summary',
    'Planlanmış görüşme yok.': 'No session scheduled.',
    'Bu ekran işinize yaradı mı?': 'Was this screen useful to you?',
    'Teşekkürler! Puanınız kaydedildi.': 'Thanks! Your rating was saved.',
    'Kaydedilemedi, daha sonra tekrar deneyin.': 'Could not save, please try again later.',
    'AdımPlan Asistan': 'AdımPlan Assistant',
    "WhatsApp'tan Canlı Yaz": 'Chat Live on WhatsApp',
    'Fiyatlar & 14 Gün Deneme': 'Pricing & 14-Day Trial',
    'Nasıl Başlarım?': 'How Do I Start?',
    'Mesajı Hazırla': 'Prepare Message',
    'Mesajınız hazır, henüz gönderilmedi. Aşağıdaki yollardan birini seçin ve açılan uygulamada gönderin.': 'Your message is ready but has not been sent yet. Choose one of the options below and send it in the app that opens.',
    "WhatsApp'ta Aç": 'Open in WhatsApp',
    'E-postada Aç': 'Open in Email',
    'Onay ve Talep Kayıtlarımı İndir (JSON)': 'Download My Consent and Request Records (JSON)',
    'Veri Silme Talebi Oluştur': 'Request Data Deletion',
    'Kapat': 'Close',
    'Tamam': 'OK',
    'Ara': 'Search',
    'Yükleniyor...': 'Loading...',
    'Aylık': 'Monthly',
    'Yıllık': 'Yearly',
    'Ücretsiz': 'Free',
    "Hesap Açılışı": "Account Setup",
    "Öğrenci Daveti": "Student Invite",
"Deneme & Analiz": "Exams & Analytics",
"5 Adımda Profesyonel Koçluk Operasyonu": "Professional Coaching Operations in 5 Steps",
"Ücretsiz tam erişim denemesi": "Free full-access trial",
"aylık": "/ mo",
"/ ay": "/ mo",
"KDV dahil": "VAT included",
"Kategori": "Category",
"Hata Açıklaması": "Bug Description",
"Görsel / Tasarım": "Visual / Design",
"Çalışmayan Buton": "Broken Button",
"Giriş / Yetki": "Login / Access",
"Rapor / Hesaplama": "Report / Calculation",
"Diğer": "Other",
"Hızlı İşlemler": "Quick Actions",
"Özet": "Overview",
"Bildirimler": "Notifications",
"Ayarlar": "Settings",
"Görevler": "Tasks",
"İstatistikler": "Statistics",
"Yaklaşan Görüşmeler": "Upcoming Meetings",
"Son Aktiviteler": "Recent Activities",
    "Planınızın öğrenci kontenjanı doldu. Planınızı yükseltin ya da kullanmadığınız bir öğrenciyi arşivleyin.": "Your plan's student quota is full. Upgrade your plan or archive a student you no longer use.",
    "İşlem tamamlanamadı. Bağlantınızı kontrol edip tekrar deneyin.": "The action could not be completed. Check your connection and try again.",
    "Bu bölüm için hesabınızla yeniden giriş yapın.": "Sign in again with your account to use this section.",
    "Hesabınız bir kuruma koç veya sahip olarak bağlı değil.": "Your account is not linked to an organization as a coach or owner.",
    "Kurumunuzda henüz öğrenci yok.": "Your organization has no students yet.",
    "Öğrenci davet et": "Invite a student",
    "Gördüm": "Got it",
    "Hedef (isteğe bağlı)": "Goal (optional)",
    "Kayıt güncellenemedi. Sayfayı yenileyip tekrar deneyin.": "The record could not be updated. Refresh the page and try again.",
    "Öğrenci arşive alındı; diğer bölümlerdeki seçim listelerinden çıkar.": "Student archived; they will disappear from selection lists in other sections.",
    "Öğrenci arşivden çıkarıldı.": "Student restored from the archive.",
    "Kayıt silinemedi. Sayfayı yenileyip tekrar deneyin.": "The record could not be deleted. Refresh the page and try again.",
    "Öğrenci ve bağlı tüm kayıtları kalıcı olarak silindi.": "The student and all linked records were permanently deleted.",
    "Önce öğrenciyi arşivleyin.": "Archive the student first.",
    "Henüz öğrenci eklemediniz. İlk adım: ad yazıp \"Öğrenci ekle\" düğmesine basın.": "You have not added any students yet. First step: type a name and press \"Add student\".",
    "Ad Soyad en az 2 harf olmalı.": "Full name must be at least 2 letters.",
    "Öğrenci eklendi.": "Student added.",
    "Hesabınız henüz bir koça bağlı değil. Koçunuzdan davet bağlantısı isteyin.": "Your account is not linked to a coach yet. Ask your coach for an invite link.",
    "Koçunuz henüz görev vermedi. Görev geldiğinde burada ve bildirimlerde görünecek.": "Your coach has not assigned any tasks yet. New tasks will appear here and in notifications.",
    "Görev bulunamadı. Listeyi yenileyin.": "Task not found. Refresh the list.",
    "Seçin": "Select",
    "Yarın": "Tomorrow",
    "Bu öğrenci henüz bir hesaba bağlı değil; görevi kendi panelinde göremez.": "This student is not linked to an account yet; they cannot see the task in their panel.",
    "Bu öğrenciye henüz görev verilmedi.": "No tasks have been assigned to this student yet.",
    "Görev bulunamadı.": "Task not found.",
    "Görev silindi.": "Task deleted.",
    "Görev metni boş olamaz.": "Task text cannot be empty.",
    "Görev kaydedildi.": "Task saved.",
    "Koçunuz henüz deneme neti girmedi.": "Your coach has not entered any exam nets yet.",
    "Deneme adı": "Exam name",
    "Sınav türü": "Exam type",
    "Deneme bulunamadı.": "Exam not found.",
    "Bu öğrenciye henüz deneme neti girilmedi.": "No exam nets have been entered for this student yet.",
    "Deneme adı boş olamaz.": "Exam name cannot be empty.",
    "Net -100 ile 200 arasında bir sayı olmalıdır.": "Net must be a number between -100 and 200.",
    "Kayıt bulunamadı.": "Record not found.",
    "Hedef adı boş olamaz.": "Goal name cannot be empty.",
    "Bu öğrenci için hedef yok.": "This student has no goals.",
    "Güncelle": "Update",
    "Güncellendi.": "Updated.",
    "Kaynak adı boş olamaz.": "Resource name cannot be empty.",
    "Bu öğrenci için kaynak yok.": "This student has no resources.",
    "Göster": "Show",
    "Tümü": "All",
    "Bu öğrenci için konu listesi boş.": "The topic list for this student is empty.",
    "Özel": "Custom",
    "Ders ve konu adı boş olamaz.": "Subject and topic name cannot be empty.",
    "Bu öğrenci için henüz deneme neti girilmemiş. Netleri \"Deneme Netleri\" bölümünden girin.": "No exam nets have been entered for this student yet. Enter them in the \"Exam Nets\" section.",
    "Girilen kayıtlara göre uyarı yok.": "No warnings based on the entered records.",
    "Bu hafta": "This week",
    "Bu güne görev verilmemiş.": "No tasks assigned for this day.",
    "Görev eklendi.": "Task added.",
    "Yanlış": "Wrong",
    "Boş": "Blank",
    "Bu öğrenci için henüz yanlış kaydı girilmemiş.": "No wrong-answer records have been entered for this student yet.",
    "Zayıf konular (hata oranına göre)": "Weak topics (by error rate)",
    "Not: 10'dan az soru çözülen konularda oran güvenilir değildir.": "Note: the rate is not reliable for topics with fewer than 10 solved questions.",
    "Kayıtlar": "Records",
    "Kayıt silindi.": "Record deleted.",
    "Kayıt eklendi.": "Record added.",
    "Hesabı bağlı öğrenciniz yok. Mesajlaşmak için öğrencinin davetinizi kabul etmesi gerekir.": "You have no students with linked accounts. Students must accept your invite before you can message them.",
    "Adsız": "Unnamed",
    "Yazışmayı görmek için bir kişi seçin.": "Select a person to see the conversation.",
    "Henüz mesaj yok.": "No messages yet.",
    "Mesaj boş olamaz.": "Message cannot be empty.",
    "Gönderiliyor...": "Sending...",
    "Mesaj gönderildi.": "Message sent.",
    "Not kaydedilemedi. Sayfayı yenileyip tekrar deneyin.": "The note could not be saved. Refresh the page and try again.",
    "Kitap (isteğe bağlı)": "Book (optional)",
    "Konu (isteğe bağlı)": "Topic (optional)",
    "Süre (dk)": "Duration (min)",
    "Henüz ekstra çalışma kaydetmediniz.": "You have not recorded any extra study yet.",
    "Ders boş olamaz.": "Subject cannot be empty.",
    "Bu hafta görev yok": "No tasks this week",
    "Henüz deneme yok": "No exams yet",
    "Son net düştü": "Latest net dropped",
    "Sorularınız için bana yazabilirsiniz.": "Feel free to message me with any questions.",
    "Deneme: kayıt yok": "Exam: no record",
    "Hedef: girilmemiş": "Goal: not entered",
    "Kopyalandı.": "Copied.",
    "Kopyalanamadı; WhatsApp bağlantısını kullanın.": "Could not copy; use the WhatsApp link.",
    "Bugün için yeni görevin yok, ama geciken görevlerin var.": "No new tasks for today, but you have overdue tasks.",
    "Bu hafta verilmiş görev yok.": "No tasks assigned this week.",
    "Haftalık özet yüklenemedi.": "The weekly summary could not be loaded.",
    "Metni kopyala": "Copy text",
    "Bu uygulamayı sık kullanmak isterim.": "I think I would like to use this app frequently.",
    "Uygulamayı gereğinden karmaşık buldum.": "I found the app unnecessarily complex.",
    "Uygulamanın kullanımı kolaydı.": "The app was easy to use.",
    "Uygulamayı kullanmak için teknik destek almam gerekir.": "I would need technical support to use this app.",
    "Uygulamadaki özellikler iyi bir bütün oluşturuyor.": "The features of the app are well integrated.",
    "Uygulamada tutarsızlıklar çok fazlaydı.": "There was too much inconsistency in the app.",
    "Çoğu kişinin bu uygulamayı çabuk öğreneceğini düşünüyorum.": "I think most people would learn to use this app quickly.",
    "Uygulamayı kullanmayı çok zahmetli buldum.": "I found the app very cumbersome to use.",
    "Uygulamayı kullanırken kendime güvendim.": "I felt confident using the app.",
    "Uygulamayı kullanmadan önce çok şey öğrenmem gerekti.": "I needed to learn a lot before I could use the app.",
    "Her cümle için 1 (hiç katılmıyorum) ile 5 (tamamen katılıyorum) arasında seçin.": "For each statement, choose from 1 (strongly disagree) to 5 (strongly agree).",
    "Canlı API Araçları": "Live API Tools",
    "Plan Taslağı": "Plan Draft",
    "Haftalık Plan Taslağı": "Weekly Plan Draft",
    "Çalışılacak konular (virgülle ayırın)": "Topics to study (comma-separated)",
    "Günlük süre (saat)": "Daily hours",
    "Taslak oluştur": "Create draft",
    "En az bir konu yazın.": "Enter at least one topic.",
    "Günlük süre 0,5 ile 16 saat arasında olmalıdır.": "Daily hours must be between 0.5 and 16.",
    "Taslak hazırlanamadı. Tekrar deneyin.": "The draft could not be prepared. Try again.",
    "Haftalık Veli Özeti": "Weekly Parent Summary",
    "Haftalık Veli Özeti (son 7 gün)": "Weekly Parent Summary (last 7 days)",
    "Kurumunuzda henüz öğrenci kaydı yok.": "Your organization has no student records yet.",
    "Henüz hesabı yok (davet edilmedi veya kabul etmedi).": "No account yet (not invited or not accepted).",
    "Bu dönemde kayıt yok.": "No records in this period.",
    "Veli raporunu aç": "Open parent report",
    "Kayıtlar yükleniyor...": "Loading records...",
    "Kayıtlar yüklenemedi. Daha sonra tekrar deneyin.": "Records could not be loaded. Try again later.",
    "Veli e-postasını öğrenciye bağla": "Link parent email to student",
    "Veli erişimini kaydet": "Save parent access",
    "Veli bağlantısı kaydedildi. Veli, aynı e-posta ile hesap açıp giriş yapabilir.": "Parent link saved. The parent can sign up and sign in with the same email.",
    "Koçluk görüşmesi planla": "Schedule a coaching session",
    "Koçluk görüşmesi": "Coaching session",
    "Görüşme başlığı": "Session title",
    "Süre (dakika)": "Duration (minutes)",
    "Görüşme takvime eklendi; öğrenciye ve bağlı velilere bildirim gönderildi.": "Session added to the calendar; the student and linked parents were notified.",
    "Önce öğrenci hesabı bağlanmalı.": "Link the student account first.",
    "Yaklaşan ve son görüşmeler": "Upcoming and recent sessions",
    "Henüz görüşme planlanmadı.": "No sessions scheduled yet.",
    "Öğrenme analitiği ve risk göstergesi": "Learning analytics and risk indicator",
    "Demo modunda kayıt saklanmaz.": "Nothing is saved in demo mode.",
    "Soru Kaydı (D/Y/B)": "Question Log (C/W/B)",
    "Doğru (D)": "Correct (C)",
    "Yanlış (Y)": "Wrong (W)",
    "Boş (B)": "Blank (B)",
    "Genel Çalışma": "General Study",
    "Hızlı Araçlar": "Quick Tools",
    "Öğrenci Hızlı Araçları": "Student Quick Tools",
    "Tamamlandı": "Completed",
    "Planlandı": "Scheduled",
    "İptal edildi": "Cancelled",
    "Henüz görev verilmedi.": "No tasks assigned yet.",
    "Henüz veli bağlantısı yok": "No parent link yet",
    "Koçunuzdan bu hesapta kullandığınız doğrulanmış e-posta adresini öğrenci kaydına bağlamasını isteyin.": "Ask your coach to link the verified email address you use on this account to the student record.",
    "Bağlı veli hesabı": "Linked parent account",
    "Görev tamamlama": "Task completion",
    "Son 7 gün soru": "Questions in the last 7 days",
    "Bu öğrenci için henüz analiz verisi bulunmuyor.": "There is no analytics data for this student yet.",
    "Henüz görev bulunmuyor.": "No tasks yet.",
    "Yaklaşan veya yakın geçmişteki görüşme yok.": "No upcoming or recent sessions.",
    "Veli panelini açmak için güvenli hesabınızla giriş yapın.": "Sign in with your secure account to open the parent panel.",
    "Oturum kapatılamadı. Tekrar deneyin.": "Could not sign out. Try again.",
    "Hesabınızda doğrulanmış bir e-posta bulunmuyor.": "Your account has no verified email address.",
    "Veli verileri yüklenemedi. Bağlantıyı ve veli e-posta bağlantısını kontrol edin.": "Parent data could not be loaded. Check your connection and the parent email link.",
    "Öğrenci kurum hesabı bulunamadı.": "Student organization account not found.",
    "Koçumun Görevleri": "My Coach's Tasks",
    "Ekstra Çalışmalarım": "My Extra Study",
    "Koç ödevi dışında yaptığınız çalışmaları kaydedin; koçunuz görür.": "Record study you did beyond your coach's assignments; your coach can see it.",
    "Deneme Netleri (gerçek kayıtlar)": "Exam Nets (live records)",
    "Mesajlar (gerçek kayıtlar)": "Messages (live records)",
    "Haftalık Özet (gerçek kayıtlar)": "Weekly Summary (live records)",
    "Analiz ve Rapor (gerçek kayıtlar)": "Analysis and Report (live records)",
    "Konu Takibi (gerçek kayıtlar)": "Topic Tracking (live records)",
    "Yanlış Analizi (gerçek kayıtlar)": "Wrong-Answer Analysis (live records)",
    "Hedefler ve Kaynaklar (gerçek kayıtlar)": "Goals and Resources (live records)",
    "Haftalık / Günlük Program (gerçek kayıtlar)": "Weekly / Daily Program (live records)",
    "AdımPlan Akademi": "AdımPlan Academy",
    "YKS & LGS Koçluk İşletim Sistemi": "YKS & LGS Coaching Operating System",
    "Öğrenci takibini ve koçluk süreçlerini tek panelde yönetin.": "Manage student tracking and coaching in a single panel.",
    "Haftalık etüt planları, deneme net analizleri ve veli raporları ile kurumunuzun veya bireysel koçluğunuzun verimini katlayın.": "Multiply the efficiency of your institution or individual coaching with weekly study plans, exam net analysis and parent reports.",
    "14 gün tam özellikli ücretsiz deneme, kredi kartı gerekmez": "14-day free trial with all features, no credit card required",
    "Bireysel koçlar, dershaneler ve öğrenciler için özel roller": "Dedicated roles for individual coaches, tutoring centers and students",
    "Anında canlı demo ile kayıt olmadan paneli test etme imkanı": "Try the panel without signing up through an instant live demo",
    "© 2026 AdımPlan Akademi": "© 2026 AdımPlan Academy",
    "14 Gün Ücretsiz Kayıt Ol": "Sign Up Free for 14 Days",
    "Koç": "Coach",
    "Tekrar Hoş Geldiniz": "Welcome Back",
    "AdımPlan Akademi hesabınıza giriş yaparak panelinize ulaşın.": "Sign in to your AdımPlan Academy account to reach your panel.",
    "Şifremi Unuttum": "Forgot Password",
    "Koç veya kurum musunuz? Kurum başvurusu yapın": "Are you a coach or institution? Apply as an institution",
    "veya hızlıca inceleyin": "or take a quick look",
    "Bağlantı: Supabase Auth aktif": "Connection: Supabase Auth active",
    "Veli hesabınız var mı? Veli paneline giriş yapın": "Have a parent account? Sign in to the parent panel",
    "14 Gün Ücretsiz Deneme — Kredi kartı gerekmez, otomatik ücret çekilmez, süre sonunda salt-okunur koruma.": "14-Day Free Trial — No credit card needed, no automatic charge, read-only protection when it ends.",
    "Tüm paket fiyatlarına %20 KDV dahildir.": "All package prices include 20% VAT.",
    "8 Sınav Grubu: YKS, LGS, KPSS, MEBAGS/ÖABT, ALES, DGS, TUS, YDS tam destek.": "8 Exam Groups: full support for YKS, LGS, KPSS, MEBAGS/ÖABT, ALES, DGS, TUS, YDS.",
    "Sınav Grupları": "Exam Groups",
    "Panel Karşılaştırması": "Panel Comparison",
    "Rol Girişi": "Role Sign-in",
    "14 Gün Ücretsiz Deneme • Kredi Kartı Gerekmez": "14-Day Free Trial • No Credit Card Required",
    "Eğitim Koçluğu ve Kurum Yönetimi İçin Şeffaf Fiyatlandırma": "Transparent Pricing for Education Coaching and Institution Management",
    "✓ Kredi kartı gerekmez": "✓ No credit card required",
    "✓ Otomatik ücret çekilmez": "✓ No automatic charge",
    "✓ Süre sonunda salt-okunur koruma": "✓ Read-only protection after the trial",
    "5 Paketli Fiyatlandırma Tablosu (KDV Dahil)": "5-Package Pricing Table (VAT Included)",
    "0–5 öğrenci": "0–5 students",
    "0–15 öğrenci": "0–15 students",
    "0–25 öğrenci": "0–25 students",
    "0–60 öğrenci": "0–60 students",
    "14 gün ücretsiz deneme": "14-day free trial",
    "Haftalık çalışma programı": "Weekly study program",
    "E-posta desteği": "Email support",
    "Görev ve ödev takibi": "Task and homework tracking",
    "Veli bilgilendirme özeti": "Parent summary",
    "Toplu görev atama": "Bulk task assignment",
    "Konu ısı haritası": "Topic heat map",
    "Otomatik program taslağı": "Automatic program draft",
    "Hareketli duyuru şeridi": "Scrolling announcement bar",
    "Anlık veli bildirim linki": "Instant parent notification link",
    "Orta paketteki tüm özellikler": "All features of the Growth package",
    "Gelişmiş raporlar": "Advanced reports",
    "Telefon desteği": "Phone support",
    "Konu bazlı hedef simülasyonu": "Topic-based goal simulation",
    "Öncelikli PDF/Excel dışa aktarım": "Priority PDF/Excel export",
    "Sınırsız öğrenci": "Unlimited students",
    "Size Özel": "Custom",
    "Kendi markası / logosu": "Your own brand / logo",
    "Çok öğretmenli yönetim": "Multi-teacher management",
    "Sınıf / şube yönetimi": "Class / branch management",
    "Excel toplu aktarım": "Bulk Excel import",
    "Yoklama modülü": "Attendance module",
    "8 Sınav Grubu ile Tam Müfredat Uyumu": "Full Curriculum Coverage with 8 Exam Groups",
    "Hazır konu ağaçları, deneme net takibi ve hedef puan analizleri.": "Ready topic trees, exam net tracking and target score analysis.",
    "8. Sınıf LGS Hazırlık": "8th Grade LGS Prep",
    "GY-GK & Eğitim Bilimleri": "General Ability-Culture & Education Sciences",
    "Öğretmenlik Alan Bilgisi": "Teaching Subject Knowledge",
    "Sayısal & Sözel Mantık": "Numerical & Verbal Reasoning",
    "Dikey Geçiş Sınavı": "Vertical Transfer Exam",
    "Tıpta Uzmanlık Sınavı": "Medical Specialty Exam",
    "Yabancı Dil Sınavı": "Foreign Language Exam",
    "İhtiyacınıza Özel 5 Çözüm": "5 Solutions Tailored to Your Needs",
    "Bireysel koçluktan çok şubeli dershane otomasyonuna kadar tek platform.": "One platform from individual coaching to multi-branch tutoring center automation.",
    "Koçluk Programı": "Coaching Program",
    "Eğitim Koçu Yazılımı": "Education Coach Software",
    "Öğrenci Takip Sistemi": "Student Tracking System",
    "Öğrencilerinize saniyeler içinde kişiselleştirilmiş haftalık çalışma planları oluşturun.": "Create personalized weekly study plans for your students in seconds.",
    "✓ Sürükle-bırak haftalık program": "✓ Drag-and-drop weekly program",
    "✓ Kurallara dayalı ders ve süre dağılımı": "✓ Rule-based subject and time allocation",
    "✓ Otomatik tekrar hatırlatıcıları": "✓ Automatic revision reminders",
    "Paket Özellik Karşılaştırma Matrisi": "Package Feature Comparison Matrix",
    "Tüm paketlerde 14 gün ücretsiz deneme ve kredi kartsız başlangıç dahildir.": "All packages include a 14-day free trial and a card-free start.",
    "Özellik": "Feature",
    "Orta (En Popüler)": "Growth (Most Popular)",
    "Aylık Ücret (KDV Dahil)": "Monthly Price (VAT Included)",
    "Öğrenci Limiti": "Student Limit",
    "Sınırsız": "Unlimited",
    "Haftalık & Günlük Program": "Weekly & Daily Program",
    "Sürükle-Bırak Program": "Drag-and-Drop Program",
    "Deneme & Soru Analizi (8 Sınav)": "Exam & Question Analysis (8 Exams)",
    "Pomodoro, Hızlı Okuma & 1 dk Nefes": "Pomodoro, Speed Reading & 1-min Breathing",
    "Yanlış Kasası & Kaynak Takibi": "Wrong-Answer Vault & Resource Tracking",
    "Veli Haftalık Raporu & Veli Portalı": "Weekly Parent Report & Parent Portal",
    "Toplu Görev Atama": "Bulk Task Assignment",
    "Konu Zayıflık Isı Haritası": "Topic Weakness Heat Map",
    "Kural Tabanlı Program Taslağı": "Rule-Based Program Draft",
    "Hareketli Duyuru Şeridi": "Scrolling Announcement Bar",
    "Öncelikli Destek & Gelişmiş Raporlar": "Priority Support & Advanced Reports",
    "Öncelikli": "Priority",
    "✓ + Özel": "✓ + Custom",
    "Özel Marka, Çok Öğretmen & Optik CSV": "Custom Brand, Multi-Teacher & Optical CSV",
    "Koç vs Öğrenci Paneli Karşılaştırması": "Coach vs Student Panel Comparison",
    "Her iki rol için optimize edilmiş işlevsel çalışma alanları.": "Functional workspaces optimized for both roles.",
    "Özellik / Modül": "Feature / Module",
    "Koç Uygulaması": "Coach App",
    "Haftalık Program Yönetimi": "Weekly Program Management",
    "Oluşturma, şablon kopyalama ve otomatik taslak": "Create, copy templates and auto-draft",
    "Görüntüleme ve tamamlandı işaretleme": "View and mark as completed",
    "Görev ve Ödev Atama": "Task and Homework Assignment",
    "Tekli ve toplu görev atama": "Single and bulk task assignment",
    "Günlük görev listesi ve teslim bildirimi": "Daily task list and submission notice",
    "Konu Isı Haritası": "Topic Heat Map",
    "Tüm sınıf/öğrenci karşılaştırmalı analiz": "Comparative analysis across class/students",
    "Kişisel güçlü ve zayıf konu görünümü": "Personal strong and weak topic view",
    "Deneme Sınavı Analizi": "Mock Exam Analysis",
    "Detaylı net, puan ve optik .dat/Excel yükleme": "Detailed nets, scores and optical .dat/Excel upload",
    "Kişisel net grafiği ve hedef takibi": "Personal net chart and goal tracking",
    "Duyuru ve İletişim": "Announcements and Communication",
    "Hareketli duyuru şeridi ve not ekleme": "Scrolling announcement bar and notes",
    "Anlık duyuru ve koç geri bildirimi": "Instant announcements and coach feedback",
    "Rolünüze Göre Hemen Giriş Yapın": "Sign In Now by Your Role",
    "Yetkili panelinize veya haftalık çalışma programına doğrudan geçiş yapın.": "Go straight to your authorized panel or weekly study program.",
    "Eğitim Koçu Girişi": "Education Coach Sign-in",
    "Öğrenci listenizi, canlı kayıtları, analizleri ve koçluk araçlarını ana uygulamadan yönetin.": "Manage your student list, live records, analyses and coaching tools from the main app.",
    "Haftalık Programı Aç": "Open Weekly Program",
    "Sıkça Sorulan Sorular": "Frequently Asked Questions",
    "Paketler, 14 günlük deneme süreci ve kurumsal geçiş hakkında merak edilenler.": "Common questions about packages, the 14-day trial and institutional onboarding.",
    "14 gün ücretsiz deneme nasıl işler? Süre bitince ücret kesilir mi?": "How does the 14-day free trial work? Will I be charged when it ends?",
    "Hangi paketleri seçebilirim ve fiyatlara KDV dahil mi?": "Which packages can I choose, and do prices include VAT?",
    "Orta ve Profesyonel paketler arasındaki temel farklar nelerdir?": "What are the main differences between the Medium and Professional packages?",
    "Kurumsal pakette optik okuyucu ve marka özelleştirmesi var mı?": "Does the Enterprise package include an optical reader and brand customization?",
    "Hangi sınav grupları desteklenmektedir?": "Which exam groups are supported?",
    "AdımPlan EdTech SaaS": "AdımPlan EdTech SaaS",
    "Tüm hakları saklıdır. 14 gün ücretsiz deneme süresi sonunda otomatik ücretlendirme yapılmaz.": "All rights reserved. No automatic charge is made at the end of the 14-day free trial.",
    "KVKK Aydınlatma Metni": "KVKK Privacy Notice",
    "Gizlilik Politikası": "Privacy Policy",
    "Kullanım Koşulları": "Terms of Use",
    "Çerez Politikası": "Cookie Policy",
    "Mesafeli Satış Sözleşmesi": "Distance Sales Agreement",
    "Paket özellik tablosu": "Package feature table",
    "Plan karşılaştırma tablosu": "Plan comparison table",
    "AKADEMİ": "ACADEMY",
    "Adımplan": "Adımplan",
    "Koçluk Paneli": "Coaching Panel",
    "Öğrenci Takibi": "Student Tracking",
    "Optik Değerlendirme": "Optical Evaluation",
    "148 Aktif Öğrenci": "148 Active Students",
    "Yükselen Net İvmesi (TYT + AYT)": "Rising Net Momentum (TYT + AYT)",
    "Odak Halkası": "Focus Ring",
    "Haftalık Uyum": "Weekly Consistency",
    "Hedef Üstü Performans": "Above-Target Performance",
    "+11.5 Aylık Net Artışı": "+11.5 Monthly Net Gain",
    "%94 Haftalık Tamamlama": "94% Weekly Completion",
    "27 Modül Aktif": "27 Active Modules",
    "Temsili görsel: buradaki sayılar örnektir, gerçek kullanıcı sonucu değildir.": "Illustrative visual: the numbers here are examples, not real user results.",
    "Kayıtsız Hemen Kullan — Ücretsiz Araçlar": "Use Right Away Without Signing Up — Free Tools",
    "Puan Hesapla & Net Simülatörü": "Score Calculator & Net Simulator",
    "Flashcard & Aralıklı Tekrar": "Flashcards & Spaced Repetition",
    "PDF Sınav Hazırla": "Create PDF Exam",
    "Koç Profili & Teklifler": "Coach Profile & Offers",
    "Ücretsiz Araçlar (LGS / OBP)": "Free Tools (LGS / OBP)",
    "Kaç Net Gerekir?": "How Many Nets Needed?",
    "Nefes & Hızlı Okuma (RSVP)": "Breathing & Speed Reading (RSVP)",
    "Blog & Sınav Rehberleri": "Blog & Exam Guides",
    "Kimler İçin": "Who It's For",
    "Koç, öğrenci ve veli aynı sistemde": "Coach, student and parent in the same system",
    "Her rol yalnızca kendi işine yarayan ekranı görür.": "Each role sees only the screen that is useful to them.",
    "Koç ve kurumlar": "Coaches and institutions",
    "Öğrencilerinizi tek panelden yönetin": "Manage your students from a single panel",
    "Haftalık program ve görev atayın, deneme sonuçlarını izleyin, ders ve konu eksiklerini görün, velilere özet gönderin.": "Assign weekly programs and tasks, follow exam results, see subject and topic gaps, send summaries to parents.",
    "Koç olarak başla": "Start as a coach",
    "Ne çalışacağınızı her gün bilin": "Know what to study every day",
    "Haftalık görevlerinizi görün, soru ve çalışma sürenizi kaydedin, deneme netlerinizin değişimini takip edin.": "See your weekly tasks, record questions and study time, track changes in your exam nets.",
    "Öğrenci olarak başla": "Start as a student",
    "Gelişimi sade bir özetle izleyin": "Follow progress with a simple summary",
    "Koçun bağladığı hesapla yalnızca çocuğunuzun görev, görüşme ve gelişim özetini görürsünüz. Özel koç notları ve risk puanı gösterilmez.": "With the account linked by the coach, you see only your child's tasks, sessions and progress summary. Private coach notes and risk score are not shown.",
    "Veli olarak giriş yap": "Sign in as a parent",
    "No. 01 · Yol Haritası": "No. 01 · Roadmap",
    "Hesabınızı açtığınız andan itibaren öğrencilerinizi dakikalar içinde sisteme dahil edin.": "From the moment you open your account, add your students to the system within minutes.",
    "Koç Planı": "Coach Plan",
    "Günlük Görev": "Daily Task",
    "Canlı Takip": "Live Tracking",
    "Anlık Bildirim": "Instant Notification",
    "Haftalık Görev Akışı": "Weekly Task Flow",
    "Paragraf Hız · 30 dk": "Paragraph Speed · 30 min",
    "AYT Fizik · Konu Tekrarı": "AYT Physics · Topic Review",
    "İLERLEME": "PROGRESS",
    "Öğrenci Hedefinde": "Student on Target",
    "Adım 01": "Step 01",
    "Adım 02": "Step 02",
    "Adım 03": "Step 03",
    "Adım 04": "Step 04",
    "Adım 05": "Step 05",
    "14 günlük ücretsiz deneme ile saniyeler içinde koçluk alanınızı oluşturun.": "Create your coaching space in seconds with the 14-day free trial.",
    "Öğrencilerinizi sınav grubuna göre sisteme ekleyin ve profillerini tanımlayın.": "Add your students by exam group and define their profiles.",
    "Sürükle-bırak ve şablon desteğiyle kişiselleştirilmiş ders programları hazırlayın.": "Prepare personalized study programs with drag-and-drop and templates.",
    "TYT, AYT, LGS ve diğer 8 sınav grubunda net gelişimini anlık izleyin.": "Track net progress instantly in TYT, AYT, LGS and the other 8 exam groups.",
    "Haftalık ilerleme ve devamlılık özetlerini tek tıkla paylaşın.": "Share weekly progress and consistency summaries in one click.",
    "No. 02 · Sistem Özellikleri": "No. 02 · System Features",
    "16 Güçlü Modül ile Tam Kontrol": "Full Control with 16 Powerful Modules",
    "İhtiyacınız olan tüm planlama, analiz ve iletişim araçlarını kategoriye göre filtreleyin.": "Filter all the planning, analysis and communication tools you need by category.",
    "Yönetim": "Management",
    "Akıllı Haftalık Program": "Smart Weekly Program",
    "Ders ve konu bazlı haftalık planları hızla oluşturun.": "Quickly create weekly plans by subject and topic.",
    "Konu Dağılım Motoru": "Topic Distribution Engine",
    "Sınav müfredatına göre dengeli konu dağılımı yapın.": "Distribute topics evenly according to the exam curriculum.",
    "Hazır Şablon Kütüphanesi": "Ready Template Library",
    "Sınav gruplarına özel hazır program şablonlarını kullanın.": "Use ready program templates made for each exam group.",
    "Tekrar Hatırlatıcı": "Revision Reminder",
    "Unutma eğrisine göre otomatik tekrar blokları ekleyin.": "Add automatic revision blocks based on the forgetting curve.",
    "Ders ve konu bazlı net artışını grafiklerle izleyin.": "Follow net gains by subject and topic with charts.",
    "Yanlış ve boş bırakılan konuları önceliklendirin.": "Prioritize topics with wrong and blank answers.",
    "Sınav Simülasyonu": "Exam Simulation",
    "Hedef puan ve sıralama projeksiyonlarını görün.": "See target score and ranking projections.",
    "Karşılaştırmalı Rapor": "Comparative Report",
    "Öğrencinin dönem içi gelişimini kıyaslayın.": "Compare the student's progress over the term.",
    "Günlük Görev Onayı": "Daily Task Approval",
    "Öğrencinin tamamladığı görevleri anlık takip edin.": "Track tasks completed by the student in real time.",
    "Soru Bankası Sayacı": "Question Bank Counter",
    "Çözülen soru sayılarını günlük ve haftalık ölçün.": "Measure solved question counts daily and weekly.",
    "Çalışma Süresi Takibi": "Study Time Tracking",
    "Etüt ve odaklanma sürelerini kayıt altına alın.": "Record study and focus times.",
    "Görüşme notlarını ve koç geri bildirimlerini saklayın.": "Keep session notes and coach feedback.",
    "Koç & Öğrenci Paneli": "Coach & Student Panel",
    "İki ayrı özel arayüz ile düzenli iletişim kurun.": "Communicate regularly with two separate dedicated interfaces.",
    "Düzenli performans özetlerini velilerle paylaşın.": "Share regular performance summaries with parents.",
    "8 Sınav Grubu Desteği": "8 Exam Group Support",
    "YKS, LGS, KPSS, ALES, DGS, YDS, TUS ve AÖF uyumu.": "Compatible with YKS, LGS, KPSS, ALES, DGS, YDS, TUS and AÖF.",
    "Rol & Yetki Yönetimi": "Role & Permission Management",
    "Kurum içi koç ve yönetici yetkilerini düzenleyin.": "Manage coach and admin permissions within the institution.",
    "No. 03 · Kurumsal Çözüm": "No. 03 · Enterprise Solution",
    "Kurumlar ve Dershaneler İçin 10 Özel Yetenek": "10 Special Capabilities for Institutions and Tutoring Centers",
    "Çoklu şube, koç yönetimi ve kurumsal marka bütünlüğü tek panelde.": "Multiple branches, coach management and brand consistency in one panel.",
    "%99.8 Doğruluk": "99.8% Accuracy",
    "Çoklu Şube Yönetimi": "Multi-Branch Management",
    "Tüm şubelerinizi ve kampüs ekiplerinizi tek merkezden yönetin.": "Manage all your branches and campus teams from one place.",
    "Merkezi Müfredat Kontrolü": "Central Curriculum Control",
    "Koç Performans İzleme": "Coach Performance Monitoring",
    "Kurumsal Marka Alanı": "Corporate Brand Space",
    "Toplu Öğrenci Aktarımı": "Bulk Student Import",
    "Dönemsel Başarı Raporları": "Periodic Success Reports",
    "Kurum İçi Duyuru Panosu": "Internal Announcement Board",
    "Sınıf & Grup Segmentasyonu": "Class & Group Segmentation",
    "Yönetici Denetim Kaydı": "Admin Audit Log",
    "Özel Onboarding Desteği": "Dedicated Onboarding Support",
    "Her Koçluk Modeline Uygun Esnek Yapı": "Flexible Structure for Every Coaching Model",
    "Bireysel koçluktan büyük ölçekli akademilere kadar 5 temel çözüm.": "5 core solutions from individual coaching to large academies.",
    "Çözüm 01": "Solution 01",
    "Çözüm 02": "Solution 02",
    "Çözüm 03": "Solution 03",
    "Çözüm 04": "Solution 04",
    "Çözüm 05": "Solution 05",
    "Bireysel Eğitim Koçları": "Individual Education Coaches",
    "Öğrenci portföyünüzü profesyonel bir sistemle büyütün.": "Grow your student portfolio with a professional system.",
    "Butik Etüt Merkezleri": "Boutique Study Centers",
    "Tüm sınıf ve bireysel programları tek ekrandan yönetin.": "Manage all class and individual programs from one screen.",
    "Yüzlerce öğrenci ve koç için merkezi koordinasyon sağlayın.": "Provide central coordination for hundreds of students and coaches.",
    "Sınav gruplarının akademik takibini standartlaştırın.": "Standardize academic tracking across exam groups.",
    "Uzaktan koçluk süreçlerini dijital panellerle güçlendirin.": "Strengthen remote coaching with digital panels.",
    "— Adimplan Akademi Eğitim Kurulu": "— Adimplan Academy Education Board",
    "No. 04 · Ürün Görüntüsü": "No. 04 · Product View",
    "Panelleri Canlı İnceleyin": "Explore the Panels Live",
    "Koç Dashboard": "Coach Dashboard",
    "Koç Yönetim Merkezi": "Coach Management Center",
    "Aktif öğrenciler, haftalık tamamlanma oranları ve yaklaşan görüşmeler tek ekranda.": "Active students, weekly completion rates and upcoming sessions on one screen.",
    "Aktif Öğrenci": "Active Students",
    "Temsili ekranlar: buradaki sayılar örnektir.": "Illustrative screens: the numbers here are examples.",
    "Güçlü Altyapı, Ölçülebilir Sonuçlar": "Strong Infrastructure, Measurable Results",
    "27 Modül": "27 Modules",
    "Planlama, analiz ve yönetim": "Planning, analysis and management",
    "Koç ve Öğrenci arayüzü": "Coach and Student interface",
    "8 Sınav": "8 Exams",
    "YKS, LGS, KPSS ve daha fazlası": "YKS, LGS, KPSS and more",
    "14 Gün": "14 Days",
    "Ücretsiz Araçlar": "Free Tools",
    "Kayıt olmadan deneyin": "Try without signing up",
    "Bu araçlar hesap gerektirmez; verileriniz tarayıcınızda kalır.": "These tools need no account; your data stays in your browser.",
    "Puan Hesaplayıcı": "Score Calculator",
    "Deneme netlerinizi girin, tahmini puanınızı hesaplayın.": "Enter your exam nets and calculate your estimated score.",
    "Cevap anahtarıyla öğrenci cevaplarını karşılaştırıp anlık puanlayın.": "Compare student answers with the answer key and score them instantly.",
    "Aracı aç": "Open tool",
    "Şeffaf ve Ölçeklenebilir Paketler": "Transparent and Scalable Packages",
    "Tüm paketlerde 14 gün ücretsiz deneme. Detaylı karşılaştırma için": "14-day free trial on all packages. For a detailed comparison, see the",
    "fiyatlandırma sayfasını": "pricing page",
    "• 0–5 Öğrenci": "• 0–5 Students",
    "• Haftalık Program": "• Weekly Program",
    "• 0–15 Öğrenci": "• 0–15 Students",
    "• Hedef & Görev Takibi": "• Goal & Task Tracking",
    "• 0–25 Öğrenci": "• 0–25 Students",
    "• Akıllı Analiz & Uyarı": "• Smart Analysis & Alerts",
    "• Öncelikli Destek": "• Priority Support",
    "• 0–60 Öğrenci": "• 0–60 Students",
    "• Çoklu Koç & Şube": "• Multiple Coaches & Branches",
    "• Kurumsal Marka Alanı": "• Corporate Brand Space",
    "60+ öğrenci ve çoklu şube ihtiyaçlarınız için": "For 60+ students and multi-branch needs,",
    "(Size Özel Teklif) seçeneklerimizi inceleyin.": "(Custom Quote) see our options.",
    "Öğrencilerinizi bugün sisteme alın": "Bring your students into the system today",
    "Kredi kartı gerekmez. Sorularınız için WhatsApp'tan yazabilirsiniz.": "No credit card needed. You can write to us on WhatsApp with questions.",
    "14 günlük ücretsiz deneme nasıl çalışır?": "How does the 14-day free trial work?",
    "Hangi sınav grupları destekleniyor?": "Which exam groups are supported?",
    "Toplu görev atama ve otomatik öneriler hangi paketlerde bulunur?": "Which packages include bulk task assignment and automatic suggestions?",
    "Verilerimiz ve gizliliğimiz nasıl korunuyor?": "How are our data and privacy protected?",
    "Veliler öğrenci gelişimini nasıl takip edebilir?": "How can parents follow student progress?",
    "Deneme sınavı sonuçlarını sisteme toplu olarak nasıl aktarabilirim?": "How can I import exam results in bulk?",
    "Adımplan mobilde ve internet olmadan çalışır mı?": "Does Adımplan work on mobile and offline?",
    "Haftalık çalışma programlarını yazdırabilir miyim?": "Can I print weekly study programs?",
    "Öğrenci panelinde hangi verimlilik araçları yer alır?": "Which productivity tools are in the student panel?",
    "Dershane ve kurumlar birden fazla koçu yönetebilir mi?": "Can tutoring centers and institutions manage multiple coaches?",
    "Paketimi daha sonra yükseltebilir veya değiştirebilir miyim?": "Can I upgrade or change my package later?",
    "Hesabımı ve verilerimi nasıl sildirebilirim?": "How can I delete my account and data?",
    "adimplan AKADEMİ": "adimplan ACADEMY",
    "Eğitim koçları ve kurumlar için modern öğrenci takip ve planlama platformu.": "A modern student tracking and planning platform for education coaches and institutions.",
    "İstanbul, Türkiye": "Istanbul, Türkiye",
    "© 2026 Adimplan Akademi. Tüm hakları saklıdır.": "© 2026 Adimplan Academy. All rights reserved.",
    "Güvenli SaaS Altyapısı": "Secure SaaS Infrastructure",
    "Oturum ve uygulama verileri tarayıcınızın yerel depolamasında tutulur.": "Session and app data is kept in your browser's local storage.",
    "Anladım": "Got it",
    "Ana menü": "Main menu",
    "Desteklenen 8 sınav grubu": "8 supported exam groups",
    "Çerez bildirimi": "Cookie notice",
    "Koç ve Öğrenci ilerleme yolu, parlayan düğümler ve haftalık görev akışı": "Coach and student progress path, glowing nodes and weekly task flow",
    "Adimplan 3 boyutlu koçluk paneli ve yükselen net grafiği": "Adimplan 3D coaching panel and rising net chart",
    "Kurumsal ve Optik Analitik 3B veri küpleri, optik tarama ve canlı sınıf başarı çubukları": "Enterprise and optical analytics 3D data cubes, optical scanning and live class success bars",
    "ÇAR · Paragraf": "WED · Paragraph",
    "120 Soru · Hazır": "120 Questions · Ready",
    "Mini": "Mini",
    "Başlangıç": "Starter",
    "Profesyonel": "Professional",
    "Kurumsal": "Enterprise",
    "Öğrenci": "Student",
    "Koç Girişi": "Coach Sign-in",
    "SEVİYE 1": "LEVEL 1",
    "Günlük Çalışma & Kişisel Hedefler": "Daily Study & Personal Goals",
    "Soru hedefin, çalışma serin, sınav geri sayımın ve kişisel yapılacakların.": "Your question goal, study streak, exam countdown and personal to-dos.",
    "Bugünkü Ruh Halin": "Your Mood Today",
    "😫 Çok kötü": "😫 Very bad",
    "😕 Kötü": "😕 Bad",
    "😐 İdare eder": "😐 So-so",
    "🙂 İyi": "🙂 Good",
    "Günlük Soru Hedefi": "Daily Question Goal",
    "Takvim Bazlı Çalışma Serisi": "Calendar-Based Study Streak",
    "Bugün +10 veya +25 ekleyerek serini sürdür.": "Keep your streak going by adding +10 or +25 today.",
    "Hedef Sınav Geri Sayımı": "Target Exam Countdown",
    "Henüz kişisel hedef eklenmedi. Yukarıdan yeni bir hedef ekleyebilirsin.": "No personal goal added yet. You can add a new goal above.",
    "Koçuna bağlan (done)": "Connect to your coach (done)",
    "Planlanmış görüşme yok. · Bu hafta verilmiş görev yok.": "No session scheduled. · No tasks assigned this week.",
    "Kurumdaki diğer kullanıcılar kendi panellerinde bu yazışmayı göremez. Yeni mesajlar için Yenile düğmesine basın.": "Other users in the organization cannot see this conversation in their panels. Press Refresh for new messages.",
    "Bu not yalnızca size görünür; koçunuz, kurum yöneticisi ve veliniz dahil kimse okuyamaz.": "This note is visible only to you; no one, including your coach, organization admin and parent, can read it.",
    "Günlük hedeflerini, kitap ilerlemeni ve deneme analizlerini tek yerden yönet.": "Manage your daily goals, book progress and exam analyses in one place.",
    "Gün": "Day",
    "Programım": "My Program",
    "Kitaplarım & İlerleme": "My Books & Progress",
    "Sınavlarım": "My Exams",
    "İstatistikler (5 Sekme)": "Statistics (5 Tabs)",
    "Günlük Hedefler & 7 Günlük Seri": "Daily Goals & 7-Day Streak",
    "Hedefleri Düzenle": "Edit Goals",
    "GÜNLÜK ÇALIŞMA SÜRESİ": "DAILY STUDY TIME",
    "GÜNLÜK ÇÖZÜLEN SORU": "DAILY QUESTIONS SOLVED",
    "Ekstra Çalışma Ekle": "Add Extra Study",
    "+ Çalışma Ekle": "+ Add Study",
    "Yanlış Defterim (Fotoğraf & Konu Takibi)": "My Wrong-Answer Notebook (Photo & Topic Tracking)",
    "0 Yanlış · 0 Boş Bekliyor": "0 Wrong · 0 Blank Pending",
    "Soru Fotoğrafı Ekle": "Add Question Photo",
    "Fotoğrafın konu tahmini için OpenAI yapay zekâ servisine gönderilmesini onaylıyorum": "I consent to the photo being sent to the OpenAI AI service for topic prediction",
    "Bir fotoğrafta tek soru kullanın. Öneriyi düzenleyip Deftere Ekle'ye basarak kaydedin.": "Use one question per photo. Edit the suggestion and press Add to Notebook to save it.",
    "Çözüldü": "Solved",
    "Henüz kayıtlı yanlış veya boş soru yok.": "No saved wrong or blank questions yet.",
    "Konu Özeti & Mini Soru Bankası": "Topic Summary & Mini Question Bank",
    "Sesli Pomodoro & Odaklanma Sayacı": "Audio Pomodoro & Focus Timer",
    "Bugün: 0 Oturum": "Today: 0 Sessions",
    "Odaklanma Süresi": "Focus Time",
    "Başlat": "Start",
    "Sıfırla": "Reset",
    "Öğrenci menüsü": "Student menu",
    "Tema değiştir": "Toggle theme",
    "Profil fotoğrafı yükle": "Upload profile photo",
    "Form alanı": "Form field",
    "Sınav adı": "Exam name",
    "Kişisel hedef ekle (örn: 2 TYT Matematik denemesi)": "Add a personal goal (e.g. 2 TYT Math exams)",
    "İlk adımlar ilerlemesi": "First steps progress",
    "Konu (Örn: Türev, Paragraf)": "Topic (e.g. Derivative, Paragraph)",
    "Neden yanlış yaptım / kısa not": "Why I got it wrong / short note",
    "Sınav Hazırla": "Create Exam",
    "Geciken görevi olan, bu hafta görevi olmayan veya uzun süredir deneme girmeyen öğrenciler.": "Students with overdue tasks, no tasks this week, or no exam entered for a long time.",
    "⚠ Bu hafta görev yok · Henüz deneme yok": "⚠ No tasks this week · No exams yet",
    "Burada verdiğiniz görevler veritabanına kaydedilir; hesabı bağlı öğrenci kendi panelinde görür.": "Tasks you assign here are saved to the database; a student with a linked account sees them in their own panel.",
    "Buraya eklediğiniz öğrenciler veritabanına kaydedilir.": "Students you add here are saved to the database.",
    "Öğrencinin görevlerini son güne göre haftalık görün, güne tıklayıp ayrıntıya bakın ve o güne görev ekleyin.": "See the student's tasks weekly by due date, click a day for details and add a task to that day.",
    "Gün ayrıntısı": "Day details",
    "Öğrencinin hedeflerini ve kitap/test ilerlemesini izleyin. Hesabı olmayan öğrenciler için de çalışır.": "Track the student's goals and book/test progress. Also works for students without an account.",
    "Şu an": "Now",
    "Konu bazlı çözülen, yanlış ve boş soru sayılarını girin; zayıf konular ve hata oranı girdiğiniz kayıtlardan hesaplanır.": "Enter solved, wrong and blank question counts by topic; weak topics and error rate are calculated from your entries.",
    "Öğrencinin hangi konuları bitirdiğini işaretleyin. Hesabı olmayan öğrenciler için de çalışır.": "Mark which topics the student has finished. Also works for students without an account.",
    "Tüm aktif öğrencilerin son 7 günlük görev durumu, son deneme neti ve hedef ilerlemesi; dikkat gerektirenler üstte.": "Task status for the last 7 days, latest exam net and goal progress of all active students; those needing attention first.",
    "WhatsApp ile veliye gönder": "Send to parent via WhatsApp",
    "Seçtiğiniz öğrencinin deneme netleri, görev tamamlama, konu, hedef ve kaynak durumu girilen kayıtlardan hesaplanır.": "The selected student's exam nets, task completion, topic, goal and resource status are calculated from the entered records.",
    "Son 30 gün görevleri: görev verilmemiş": "Last 30 days tasks: none assigned",
    "Konu takibi: henüz işaretlenmiş konu yok": "Topic tracking: no topics marked yet",
    "Hedefler: hedef girilmemiş": "Goals: none entered",
    "Kaynaklar: kaynak girilmemiş": "Resources: none entered",
    "Son 30 gün ekstra çalışma (öğrencinin kendi kaydı): kayıt yok": "Extra study in the last 30 days (student's own record): none",
    "Burada girdiğiniz netler veritabanına kaydedilir; hesabı bağlı öğrenci kendi panelinde görür.": "Nets you enter here are saved to the database; a student with a linked account sees them in their own panel.",
    "Yalnızca hesabı bağlı öğrencilerinizle yazışırsınız. Kurumdaki diğer koçlar ve kurum sahibi, kendi panellerinde bu yazışmayı göremez.": "You can only message students with linked accounts. Other coaches and the organization owner cannot see this conversation in their panels.",
    "YÖNETİM": "MANAGEMENT",
    "İşletme": "Business",
    "Koç Hesabı": "Coach Account",
    "AdımPlan Yönetim Menüsü": "AdımPlan Management Menu",
    "Koç Paneli Bölümleri": "Coach Panel Sections",
    "Güvenli veli paneli": "Secure parent panel",
    "Haftalık Özet": "Weekly Summary",
    "Öğrencinizin gelişimi": "Your student's progress",
    "Görevler, görüşmeler, bildirimler ve öğrenme göstergeleri tek yerde.": "Tasks, sessions, notifications and learning indicators in one place."
  };

  // Sayı içeren bütün cümleler için kalıplar: $1, $2 ... yakalanan parçalardır.
  var PATTERNS = [
    [/^(\d+) öğrenci\. Hesabı olmayan öğrenciye görev verebilirsiniz; öğrenci kendi panelini görmek için davet bağlantısıyla hesap açmalıdır\.$/, "$1 students. You can assign tasks to a student without an account; the student must sign up via the invite link to see their own panel."],
    [/^Görev: (\d+)\/(\d+) tamamlandı · Deneme: kayıt yok · Hedef: girilmemiş$/, "Tasks: $1/$2 completed · Exam: no record · Goal: not entered"],
    [/^Özel konu: (.+)$/, "Custom topic: $1"],
    [/^Gün ayrıntısı: (.+)$/, "Day details: $1"],
    [/^(\d+) öğrenci bugün dikkat bekliyor\.$/, "$1 student(s) need attention today."],
    [/^Bugün (\d+) görevin var\.$/, "You have $1 task(s) today."],
    [/^(\d+)\/(\d+) görev tamamlandı\.$/, "$1/$2 tasks completed."],
    [/^İlk adımların \((\d+)\/(\d+)\)$/, "Your first steps ($1/$2)"],
    [/^(.+) \(tamam\)$/, "$1 (done)"],
    [/^Bu hafta (\d+) görevden (\d+) tanesini tamamladın\.$/, "This week you completed $2 of $1 tasks."],
    [/^Sıradaki görüşme: (.+)$/, "Next session: $1"],
    [/^Gecikti · son gün (.+)$/, "Overdue · due $1"],
    [/^Bugün son gün$/, "Due today"],
    [/^Görev: (\d+)\/(\d+) tamamlandı$/, "Tasks: $1/$2 completed"],
    [/^(\d+) gecikmiş görev$/, "$1 overdue task(s)"],
    [/^(\d+) gündür deneme yok$/, "No exam for $1 days"],
    [/^· Son gün: (.+)$/, "· Due: $1"],
    [/^Son gün: (.+)$/, "Due: $1"],
    [/^(\d+) görev$/, "$1 task(s)"],
    [/^(\d+) gün kaldı$/, "$1 days left"],
    [/^(\d+) gün seri$/, "$1-day streak"],
    [/^Tüm özeti aç \((\d+) öğrenci daha\)$/, "Open the full summary ($1 more students)"],
    [/^(\d+) aktif öğrenci · (\d+) öğrenci dikkat gerektiriyor · Son 7 gün \((.+)\)$/, "$1 active students · $2 need attention · Last 7 days ($3)"],
    [/^(\d+) aktif öğrenci · dikkat gerektiren öğrenci yok · Son 7 gün \((.+)\)$/, "$1 active students · none need attention · Last 7 days ($2)"],
    [/^(\d+) öğrenci$/, "$1 student(s)"]
  ];

  function translateString(text) {
    if (Object.prototype.hasOwnProperty.call(DICT, text)) return DICT[text];
    for (var i = 0; i < PATTERNS.length; i++) {
      if (PATTERNS[i][0].test(text)) return text.replace(PATTERNS[i][0], PATTERNS[i][1]);
    }
    return null;
  }

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1 };
  var ATTRS = ['placeholder', 'title', 'aria-label'];
  var origTextMap = new WeakMap();
  var origAttrMap = new WeakMap();
  var observer = null;
  var debounceTimer = null;
  var isApplying = false;

  function getLang() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'tr';
    } catch (e) {
      return 'tr';
    }
  }

  function isSkippedNode(node) {
    var el = node.nodeType === 1 ? node : node.parentElement;
    while (el) {
      if (SKIP_TAGS[el.tagName] || el.id === 'ap-lang-switch') {
        return true;
      }
      el = el.parentElement;
    }
    return false;
  }

  function translateTextNode(node, lang) {
    if (isSkippedNode(node)) return;
    if (!origTextMap.has(node)) {
      origTextMap.set(node, node.nodeValue);
    }
    var orig = origTextMap.get(node);
    if (lang === 'tr') {
      if (node.nodeValue !== orig) node.nodeValue = orig;
      return;
    }
    var trimmed = orig.replace(/\s+/g, ' ').trim();
    var translated = trimmed ? translateString(trimmed) : null;
    if (translated !== null) {
      var idx = orig.indexOf(trimmed);
      var nextVal = idx === -1 ? orig.match(/^\s*/)[0] + translated + orig.match(/\s*$/)[0] : orig.slice(0, idx) + translated + orig.slice(idx + trimmed.length);
      if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
    }
  }

  function translateAttributes(el, lang) {
    if (!el || el.nodeType !== 1 || isSkippedNode(el)) return;
    var record = origAttrMap.get(el);
    if (!record) {
      record = {};
      origAttrMap.set(el, record);
    }
    for (var i = 0; i < ATTRS.length; i++) {
      var attr = ATTRS[i];
      if (!el.hasAttribute(attr)) continue;
      if (!Object.prototype.hasOwnProperty.call(record, attr)) {
        record[attr] = el.getAttribute(attr);
      }
      var orig = record[attr];
      if (lang === 'tr') {
        if (el.getAttribute(attr) !== orig) el.setAttribute(attr, orig);
      } else {
        var trimmed = orig ? orig.trim() : '';
        var attrTr = trimmed ? translateString(trimmed) : null;
        if (attrTr !== null) {
          var nextAttr = attrTr;
          if (el.getAttribute(attr) !== nextAttr) el.setAttribute(attr, nextAttr);
        }
      }
    }
  }

  function walkAndTranslate(root, lang) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    var current = walker.currentNode;
    while (current) {
      if (current.nodeType === 3) {
        translateTextNode(current, lang);
      } else if (current.nodeType === 1) {
        translateAttributes(current, lang);
      }
      current = walker.nextNode();
    }
  }

  function syncObserver(lang) {
    if (lang === 'en') {
      if (!observer && typeof MutationObserver !== 'undefined' && document.body) {
        observer = new MutationObserver(function () {
          if (isApplying) return;
          if (debounceTimer) clearTimeout(debounceTimer);
          debounceTimer = setTimeout(function () {
            if (getLang() === 'en') apply('en');
          }, 80);
        });
        observer.observe(document.body, { childList: true, subtree: true });
      }
    } else if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function updateButton(lang) {
    var btn = document.getElementById('ap-lang-switch');
    if (btn) {
      btn.textContent = lang === 'en' ? 'TR' : 'EN';
    }
  }

  function ensureStyle() {
    if (document.getElementById('ap-i18n-style')) return;
    var style = document.createElement('style');
    style.id = 'ap-i18n-style';
    style.textContent =
      '#ap-lang-switch{display:inline-flex;align-items:center;justify-content:center;height:38px;padding:0 13px;border-radius:10px;font-size:13px;font-weight:700;letter-spacing:0.04em;cursor:pointer;border:1px solid #e2e8f0;background:#ffffff;color:#0f172a;line-height:1.2;white-space:nowrap;flex-shrink:0;transition:transform 0.15s ease,background-color 0.15s ease,border-color 0.15s ease;}' + '#ap-lang-switch:hover{background:#f8fafc;border-color:#cbd5e1;transform:translateY(-1px);}' + 'html.dark #ap-lang-switch,body.dark #ap-lang-switch{background:#1e293b;border-color:#334155;color:#f8fafc;}' + 'html.dark #ap-lang-switch:hover,body.dark #ap-lang-switch:hover{background:#334155;border-color:#475569;}' + 'header.topbar #ap-lang-switch{background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.28);color:#ffffff;}' + 'header.topbar #ap-lang-switch:hover{background:rgba(255,255,255,0.24);border-color:rgba(255,255,255,0.45);}' +'.student-top-actions #ap-lang-switch,.parent-top-actions #ap-lang-switch{height:32px;padding:0 10px;border-radius:8px;font-size:12px;}' + '.parent-top-actions #ap-lang-switch{background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.28);color:#ffffff;}' + '.parent-top-actions #ap-lang-switch:hover{background:rgba(255,255,255,0.24);border-color:rgba(255,255,255,0.45);}' + 'html.dark .parent-top-actions #ap-lang-switch,body.dark .parent-top-actions #ap-lang-switch{background:#1e293b;border-color:#334155;color:#f8fafc;}' + 'html.dark .parent-top-actions #ap-lang-switch:hover,body.dark .parent-top-actions #ap-lang-switch:hover{background:#334155;border-color:#475569;}';
    (document.head || document.documentElement).appendChild(style);
  }

  function mountSwitcher() {
    if (!document.body) return;
    ensureStyle();
    var btn = document.getElementById('ap-lang-switch');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'ap-lang-switch';
      btn.type = 'button';
      btn.setAttribute('title', 'Dil / Language');
      btn.addEventListener('click', function () {
        setLang(getLang() === 'en' ? 'tr' : 'en');
      });
      var host =
        document.querySelector('.navbar .nav-actions') ||
        document.querySelector('.navbar') ||
      document.querySelector('.topbar .top-controls') ||
      document.querySelector('header .top-controls') ||
        document.querySelector('.student-top-actions') || document.querySelector('.parent-top-actions') || 
        document.querySelector('header');
      if (host) {
        host.appendChild(btn);
      } else if (window.location.pathname.indexOf('login.html') === -1) {
        btn.style.position = 'fixed';
        btn.style.top = '12px';
        btn.style.right = '12px';
        btn.style.zIndex = '960';
        document.body.appendChild(btn);
      } else {
        return;
      }
    }
    updateButton(getLang());
  }

  function apply(targetLang) {
    var lang = targetLang === 'en' ? 'en' : targetLang === 'tr' ? 'tr' : getLang();
    isApplying = true;
    try {
      document.documentElement.lang = lang;
      if (document.body) {
        walkAndTranslate(document.body, lang);
      }
      updateButton(lang);
      syncObserver(lang);
    } finally {
      isApplying = false;
    }
  }

  function setLang(nextLang) {
    var lang = nextLang === 'en' ? 'en' : 'tr';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {}
    apply(lang);
  }

  function init() {
    mountSwitcher();
    apply(getLang());
  }

  window.AdimplanI18n = {
    getLang: getLang,
    setLang: setLang,
    apply: apply
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
