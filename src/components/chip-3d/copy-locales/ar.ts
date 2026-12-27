import type { StickerCopy } from '../sticker-copy';

const ar: StickerCopy = {
    title: 'معاينة طباعة الملصقات',
    lead: 'اختر رسمًا من مخزون أغراض تشب، وأفلته على الحاسوب المحمول أو الهاتف أو الصندوق لترى كيف يُطبع.',
    inventory: 'مخزون ملصقات تشب',
    group: {
        garage: 'المرآب',
        station: 'المحطة',
        family: 'العائلة',
    },
    target: {
        laptop: 'الحاسوب المحمول',
        phone: 'الهاتف',
        box: 'الصندوق',
    },
    pickSticker: 'اختر ملصقًا، ثم انقر على جسم لطبعه.',
    placed: 'تم طباعة {n} ملصقًا',
    remove: 'إزالة هذا الملصق',
    clear: 'إزالة الكل',
    empty: 'لم يُطبع أي ملصق بعد. اختر رسمًا بالأعلى وانقر على جسم.',
    hint: 'اسحب للتجول، Ctrl + عجلة التمرير للتكبير.',
    loading: 'تشب يفتح معاينة الملصقات…',
    studio: {
        tapObject: "المس {target} لإلصاقه. بالفأرة يمكنك سحبه أيضًا.",
        adjust: "اسحب الملصق لتحريكه. غيّر الحجم والدوران في الأسفل.",
        center: "ألصقه في الوسط",
        size: "العرض {n} mm",
        turnLeft: "أدر لليسار",
        turnRight: "أدر لليمين",
    },
    print: {
        open: "طباعة A4 / معاينة",
        close: "إغلاق",
        currentOnly: "{target} فقط ({count})",
        allObjects: "جميع الأجسام ({count})",
        allTargets: "جميع الأجسام",
        cutGuides: "إظهار خطوط القص المتقطعة وعلامات القص",
        empty: "لا توجد ملصقات على {target} بعد.",
        emptyHint: "اختر ملصقًا ثم انقر على جسم لإضافته إلى ورقة A4.",
        preparing: "جارٍ تجهيز صور الطباعة…",
        download: "تنزيل PDF A4",
        downloading: "جارٍ إنشاء PDF…",
        hint: "اطبع PDF بمقياس 100% (الحجم الفعلي) على ورق A4 للحفاظ على المقاسات الحقيقية.",
        error: "تعذر إنشاء PDF. حاول مرة أخرى.",
    },
};

export default ar;
