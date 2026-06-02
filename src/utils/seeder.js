require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const User = require('../models/User');
const Coupon = require('../models/Coupon');

const products = [
  { name: 'مخلوط‌کن حرفه‌ای HR2200', brand: 'فیلیپس', category: 'blender', description: 'مخلوط‌کن قدرتمند با موتور ۸۵۰ وات مناسب برای انواع اسموتی و سوپ', price: 850000, oldPrice: 1100000, countInStock: 25, emoji: '🫙', warranty: '۲ ساله', badge: 'sale', features: ['موتور ۸۵۰ وات', 'ظرفیت ۱.۵ لیتر', 'بدنه استیل', '۵ سرعت'] },
  { name: 'کتری برقی استیل TWK7901', brand: 'بوش', category: 'kettle', description: 'کتری برقی استیل با جوشش سریع و حفظ دما', price: 420000, countInStock: 40, emoji: '🫖', warranty: '۲ ساله', badge: 'new', features: ['۲۴۰۰ وات', 'ظرفیت ۱.۷ لیتر', 'فیلتر آهک', 'خاموش‌شدن خودکار'] },
  { name: 'توستر دو طرفه TT3A000', brand: 'تفال', category: 'toaster', description: 'توستر مدرن با ۶ درجه برشته‌کاری', price: 380000, oldPrice: 450000, countInStock: 30, emoji: '🍞', warranty: '۱ ساله', badge: 'sale', features: ['۶ درجه برشته', 'سینی جمع‌آوری خرده‌نان', 'خاموش خودکار'] },
  { name: 'اتو بخار GC4962', brand: 'فیلیپس', category: 'iron', description: 'اتو بخار قدرتمند با سیستم ضد آهک', price: 690000, countInStock: 18, emoji: '🧺', warranty: '۲ ساله', features: ['فشار بخار ۱۸۰ گرم', 'ضد آهک', 'بدنه سرامیک'] },
  { name: 'قهوه‌ساز اتوماتیک CM5910', brand: 'بوش', category: 'coffee', description: 'قهوه‌ساز اتوماتیک با آسیاب داخلی', price: 1250000, oldPrice: 1500000, countInStock: 12, emoji: '☕', warranty: '۲ ساله', badge: 'hot', features: ['آسیاب داخلی', 'نگهدارنده حرارت', 'ظرفیت ۱۵ فنجان'] },
  { name: 'جاروبرقی کیسه‌ای VS06A111', brand: 'بوش', category: 'vacuum', description: 'جاروبرقی قدرتمند با فیلتر HEPA', price: 2800000, countInStock: 8, emoji: '🌀', warranty: '۲ ساله', badge: 'new', features: ['۷۰۰ وات', 'فیلتر HEPA', 'کیسه ۳.۵ لیتر'] },
  { name: 'سشوار HP8232', brand: 'فیلیپس', category: 'hairdryer', description: 'سشوار حرفه‌ای با تکنولوژی یون‌ساز', price: 550000, oldPrice: 680000, countInStock: 35, emoji: '💇', warranty: '۲ ساله', badge: 'sale', features: ['۲۳۰۰ وات', 'یون‌ساز', '۳ دمای مختلف'] },
  { name: 'ریش‌تراش سری ۵ BT3226', brand: 'فیلیپس', category: 'shaver', description: 'ریش‌تراش چندکاره با تیغه استیل', price: 480000, countInStock: 22, emoji: '🪒', warranty: '۲ ساله', features: ['تیغه استیل', 'ضدآب IPX7', 'شارژ ۱ ساعته'] },
  { name: 'ترازو آشپزخانه HR2385', brand: 'فیلیپس', category: 'scale', description: 'ترازو دیجیتال دقیق برای آشپزخانه', price: 180000, countInStock: 50, emoji: '⚖️', warranty: '۱ ساله', badge: 'new', features: ['دقت ۱ گرم', 'ظرفیت ۵ کیلو', 'نمایشگر LCD'] },
  { name: 'ساندویچ‌ساز TG8000', brand: 'تفال', category: 'sandwich', description: 'ساندویچ‌ساز ضدچسب با صفحه جداشونده', price: 320000, oldPrice: 380000, countInStock: 27, emoji: '🥪', warranty: '۱ ساله', badge: 'sale', features: ['صفحه ضدچسب', 'جداشونده', 'نشانگر آماده‌بودن'] },
  { name: 'پنکه رومیزی CF6010', brand: 'پارس خزر', category: 'fan', description: 'پنکه رومیزی ۳ سرعته با تایمر', price: 290000, countInStock: 15, emoji: '🌬️', warranty: '۱ ساله', features: ['۳ سرعت', 'تایمر ۲ ساعته', 'چرخش ۹۰ درجه'] },
  { name: 'بخارشو دستی GS10', brand: 'تفال', category: 'steamer', description: 'بخارشو دستی سبک برای مسافرت', price: 520000, countInStock: 20, emoji: '♨️', warranty: '۱ ساله', badge: 'new', features: ['گرم‌شدن در ۲۵ ثانیه', 'بخار مداوم ۱۲۰ گرم'] },
];

const coupons = [
  { code: 'DELTA20', type: 'percent', value: 20, minOrder: 200000, maxUses: 100, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
  { code: 'SAVE50K', type: 'fixed', value: 50000, minOrder: 300000, maxUses: 50, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
  { code: 'VIP30', type: 'percent', value: 30, minOrder: 500000, maxUses: 20, expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) },
];

const seed = async () => {
  await connectDB();
  await Product.deleteMany();
  await User.deleteMany();
  await Coupon.deleteMany();

  await Product.insertMany(products);
  await Coupon.insertMany(coupons);

  // Create admin user
  await User.create({
    name: 'ادمین دلتا',
    email: 'admin@delta.ir',
    password: 'admin1234',
    role: 'admin',
  });

  // Create test user
  await User.create({
    name: 'کاربر تست',
    email: 'user@delta.ir',
    password: 'user1234',
  });

  console.log('✅ Database seeded successfully!');
  console.log('👤 Admin: admin@delta.ir / admin1234');
  console.log('👤 User:  user@delta.ir  / user1234');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
