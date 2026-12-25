import type { MadeByCopy } from '../copy';

const ar: MadeByCopy = {
    title: 'من صنع هذه اللعبة',
    part: { art: 'الصور', audio: 'الصوت والموسيقى', text: 'النصوص والحوار', voice: 'الأصوات المقروءة', code: 'الشيفرة' },
    level: { HUMAN: 'من صنع البشر', ASSISTED: 'من صنع البشر بمساعدة الذكاء الاصطناعي', AI: 'أنشأه الذكاء الاصطناعي واختاره البشر وعدّلوه', NONE: 'لا يوجد هذا الجزء في اللعبة' },
    undeclared: 'لم يُصرَّح به',
    pending: 'تم التصريح، وGame9K يراجعه',
    byStudio: 'وفق تصريح الاستوديو.',
    byGame9k: 'وفق تصريح Game9K.',
    formTitle: 'من صنع كل جزء من اللعبة؟',
    formLead: 'تظهر إجاباتك في صفحة اللعبة بعد أن يراجعها Game9K. استخدام الذكاء الاصطناعي لا يُحسب ضد اللعبة.',
    pick: 'اختر',
    aiNote: 'ما أدوات الذكاء الاصطناعي المستخدمة ولأي أجزاء',
    adminWaiting: 'بانتظار التأكيد',
    adminConfirmed: 'تم التأكيد',
    adminConfirm: 'تأكيد',
    adminSave: 'حفظ وتأكيد',
    adminUndo: 'إلغاء التأكيد',
    adminChanged: 'تغيّر التصريح للتو. أعد تحميل الصفحة وراجعه مرة أخرى.',
};

export default ar;
