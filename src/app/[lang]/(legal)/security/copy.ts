/**
 * Wording of /security (docs/nghiep-vu/126-bounty-game9k.md) in the 12 site languages.
 * Only the server imports it: the page is drawn there, so none of this is downloaded as script.
 * No reward figure here, ever: the amount is decided case by case.
 */
import type { LocaleCode } from '@/src/constants/locales';

/** The sections in reading order; each id is also the section's anchor. */
export const SECURITY_SECTIONS = ['report', 'scope', 'out-of-scope', 'rules', 'response', 'safe-harbor', 'credit', 'reward'] as const;
export type SecuritySection = (typeof SECURITY_SECTIONS)[number];

export interface SecurityCopy {
    title: string;
    updated: string;
    lead: string;
    contactTitle: string;
    contactText: string;
    contactButton: string;
    /** Without email: the feedback page, for a first message only. `{link}` is where the link goes. */
    noEmail: string;
    onThisPage: string;
    sections: Record<SecuritySection, { title: string; text: string; items: string[] }>;
}

export const SECURITY_COPY: Record<LocaleCode, SecurityCopy> = {
    vi: {
        title: 'Báo lỗi bảo mật',
        updated: 'Cập nhật 24/12/2026. Bản tiếng Việt là bản chính.',
        lead: 'Bạn tìm thấy một lỗ hổng trên Game9K? Hãy báo cho chúng tôi trước khi kể với người khác. Trang này nói rõ bạn được thử những gì, báo thế nào và Game9K làm gì sau đó.',
        contactTitle: 'Gửi báo cáo',
        contactText: 'Viết email bằng tiếng Việt hoặc tiếng Anh. Không cần tài khoản.',
        contactButton: 'Gửi email báo lỗi',
        noEmail: 'Không dùng email? Đăng nhập rồi nhắn qua trang {link}, câu trả lời hiện ngay ở đó. Đừng viết chi tiết lỗi trong tin nhắn đó.',
        onThisPage: 'Trong trang này',
        sections: {
            report: {
                title: 'Báo cáo cần có gì',
                text: 'Viết ngắn cũng được, miễn là chúng tôi làm lại được lỗi:',
                items: ['địa chỉ trang hoặc API có lỗi;', 'các bước làm lại lỗi, kèm ảnh hoặc video nếu có;', 'người xấu có thể làm gì với lỗi này;', 'tên hoặc biệt danh bạn muốn được ghi công, nếu muốn.'],
            },
            scope: {
                title: 'Phạm vi',
                text: 'Bạn được tìm lỗi ở:',
                items: ['game9k.com: mọi trang và API;', 'game do Game9K tự làm, có địa chỉ bắt đầu bằng game9k.com/g/;', 'bộ SDK g9k.js dành cho studio.'],
            },
            'out-of-scope': {
                title: 'Ngoài phạm vi',
                text: 'Xin đừng làm những việc sau, kể cả để chứng minh lỗi:',
                items: [
                    'tấn công từ chối dịch vụ (DoS), thử tải hoặc gửi hàng loạt;',
                    'tấn công người dùng thật, lừa đảo qua tin nhắn, giả danh;',
                    'đọc, sửa, tải về hoặc xoá dữ liệu của người khác;',
                    'thử trên game của studio và dịch vụ của bên khác đặt ngoài game9k.com: hãy báo cho chính họ;',
                    'gửi kết quả máy quét tự động khi chưa chỉ ra được tác hại thật.',
                ],
            },
            rules: {
                title: 'Cách thử an toàn',
                text: '',
                items: ['Chỉ dùng tài khoản do chính bạn tạo.', 'Nếu vô tình thấy dữ liệu của người khác, dừng ngay, không lưu lại và báo cho chúng tôi.', 'Chưa công bố lỗi cho tới khi lỗi được sửa, hoặc hết 90 ngày kể từ ngày bạn báo.'],
            },
            response: {
                title: 'Thời gian phản hồi',
                text: 'Game9K là một đội nhỏ. Đây là mốc chúng tôi cố gắng giữ:',
                items: ['trong 5 ngày làm việc: xác nhận đã nhận báo cáo;', 'trong 15 ngày làm việc: cho biết đó có phải lỗi không và mức độ nặng nhẹ;', 'ít nhất mỗi 30 ngày: báo tiến độ cho tới khi sửa xong.'],
            },
            'safe-harbor': {
                title: 'Bảo vệ người báo lỗi',
                text: 'Nếu bạn làm với thiện chí và theo đúng trang này, Game9K coi việc tìm lỗi của bạn là được phép, không kiện bạn và không yêu cầu cơ quan chức năng xử lý bạn vì việc đó. Cam kết này chỉ thay mặt Game9K, không thay mặt công ty khác, và pháp luật vẫn áp dụng cho mọi người. Chưa chắc một việc có được phép không? Hãy hỏi chúng tôi trước.',
                items: [],
            },
            credit: {
                title: 'Ghi công',
                text: 'Khi lỗi đã sửa, người đầu tiên báo lỗi được ghi tên ở trang này nếu đồng ý, bằng tên hoặc biệt danh tự chọn. Người dưới 18 tuổi chỉ được ghi bằng biệt danh. Email của bạn chỉ dùng để xử lý báo cáo.',
                items: [],
            },
            reward: {
                title: 'Phần thưởng',
                text: 'Mức thưởng do Game9K quyết định từng trường hợp, và không phải báo cáo nào cũng có thưởng. Tiền thưởng chỉ dành cho người từ 18 tuổi. Người dưới 18 tuổi vẫn báo lỗi và được ghi công, nhưng không nhận tiền hay quà.',
                items: [],
            },
        },
    },
    en: {
        title: 'Report a security problem',
        updated: 'Updated 24 December 2026. The Vietnamese version is the official one.',
        lead: 'Found a vulnerability on Game9K? Please tell us before you tell anyone else. This page explains what you may test, how to report it and what Game9K does next.',
        contactTitle: 'Send a report',
        contactText: 'Write to us in Vietnamese or English. No account needed.',
        contactButton: 'Email a report',
        noEmail: 'No email? Sign in and message us on the {link} page; our reply shows up there. Please leave the details of the problem out of that message.',
        onThisPage: 'On this page',
        sections: {
            report: {
                title: 'What to include',
                text: 'Short is fine, as long as we can reproduce the problem:',
                items: ['the address of the page or API;', 'the steps to reproduce it, with a screenshot or video if you have one;', 'what an attacker could do with it;', 'the name or nickname to credit, if you want credit.'],
            },
            scope: {
                title: 'In scope',
                text: 'You may look for problems in:',
                items: ['game9k.com: every page and API;', 'games made by Game9K, whose address starts with game9k.com/g/;', 'g9k.js, our SDK for studios.'],
            },
            'out-of-scope': {
                title: 'Out of scope',
                text: 'Please do not do any of the following, even to prove a problem:',
                items: [
                    'denial of service (DoS), load testing or bulk sending;',
                    'attacking real users, phishing or impersonation;',
                    'reading, changing, downloading or deleting other people’s data;',
                    'testing studio games and other companies’ services hosted outside game9k.com: please report those to their owners;',
                    'sending automated scanner results that show no real harm.',
                ],
            },
            rules: {
                title: 'How to test safely',
                text: '',
                items: ['Use only accounts you created yourself.', 'If you come across someone else’s data, stop at once, keep no copy and tell us.', 'Do not publish the problem until it is fixed, or until 90 days after you reported it.'],
            },
            response: {
                title: 'Response times',
                text: 'Game9K is a small team. These are the times we aim for:',
                items: ['within 5 working days: we confirm we have your report;', 'within 15 working days: we tell you whether it is a vulnerability and how serious it is;', 'at least every 30 days: a progress update until it is fixed.'],
            },
            'safe-harbor': {
                title: 'Safe harbor',
                text: 'If you act in good faith and follow this page, Game9K treats your research as authorised, will not sue you over it and will not ask the authorities to act against you. This promise covers Game9K only, not other companies, and the law still applies to everyone. Not sure whether something is allowed? Ask us first.',
                items: [],
            },
            credit: {
                title: 'Credit',
                text: 'Once a problem is fixed, the first person to report it is named on this page if they agree, by the name or nickname they choose. People under 18 are credited by nickname only. We use your email only to handle the report.',
                items: [],
            },
            reward: {
                title: 'Rewards',
                text: 'Game9K decides any reward case by case, and not every report earns one. Money is only for people aged 18 or over. People under 18 can still report problems and be credited, but receive no money or gifts.',
                items: [],
            },
        },
    },
    zh: {
        title: '报告安全问题',
        updated: '更新于 2026 年 12 月 24 日。以越南语版本为准。',
        lead: '在 Game9K 上发现了漏洞？请先告诉我们，再告诉别人。本页说明你可以测试什么、如何报告，以及 Game9K 之后会怎么做。',
        contactTitle: '提交报告',
        contactText: '请用越南语或英语写邮件。无需账号。',
        contactButton: '发送报告邮件',
        noEmail: '不用邮件？登录后可在{link}页面给我们留言，回复会显示在那里。请不要在留言中写漏洞细节。',
        onThisPage: '本页内容',
        sections: {
            report: { title: '报告应包含的内容', text: '简短也可以，只要我们能重现问题：', items: ['出现问题的页面或 API 地址；', '重现步骤，如有截图或视频请附上；', '攻击者可以利用它做什么；', '如果希望署名，请写明姓名或昵称。'] },
            scope: { title: '范围', text: '你可以在以下位置寻找问题：', items: ['game9k.com 的所有页面和 API；', 'Game9K 自制的游戏，地址以 game9k.com/g/ 开头；', '面向工作室的 SDK g9k.js。'] },
            'out-of-scope': {
                title: '范围之外',
                text: '请不要做以下事情，即使是为了证明漏洞：',
                items: ['拒绝服务攻击（DoS）、压力测试或批量发送；', '攻击真实用户、钓鱼或冒充他人；', '读取、修改、下载或删除他人的数据；', '测试 game9k.com 以外的工作室游戏和其他公司的服务：请直接向其所有者报告；', '提交未说明实际危害的自动扫描结果。'],
            },
            rules: { title: '如何安全地测试', text: '', items: ['只使用你自己创建的账号。', '如果无意中看到他人的数据，请立即停止，不要保留副本，并告诉我们。', '在问题修复之前，或在你报告后满 90 天之前，请不要公开。'] },
            response: { title: '回复时间', text: 'Game9K 是一个小团队。我们努力做到：', items: ['5 个工作日内：确认收到报告；', '15 个工作日内：告诉你这是否属于漏洞以及严重程度；', '至少每 30 天：通报一次进展，直到修复完成。'] },
            'safe-harbor': { title: '对报告者的保护', text: '如果你出于善意并遵守本页规定，Game9K 视你的研究为已获授权，不会因此起诉你，也不会要求主管机关追究你。此承诺仅代表 Game9K，不代表其他公司，法律仍适用于所有人。不确定某件事是否允许？请先问我们。', items: [] },
            credit: { title: '署名致谢', text: '问题修复后，如本人同意，第一位报告者会以自己选择的姓名或昵称列在本页。未满 18 岁者只以昵称署名。你的邮箱仅用于处理报告。', items: [] },
            reward: { title: '奖励', text: '是否奖励及奖励多少由 Game9K 逐案决定，并非每份报告都有奖励。奖金只发给年满 18 岁的人。未满 18 岁者仍可报告问题并获得署名，但不会收到奖金或礼物。', items: [] },
        },
    },
    es: {
        title: 'Informar de un problema de seguridad',
        updated: 'Actualizado el 24 de diciembre de 2026. La versión en vietnamita es la oficial.',
        lead: '¿Has encontrado una vulnerabilidad en Game9K? Cuéntanoslo antes que a nadie. Esta página explica qué puedes probar, cómo informar y qué hace Game9K después.',
        contactTitle: 'Enviar un informe',
        contactText: 'Escríbenos en vietnamita o en inglés. No hace falta tener cuenta.',
        contactButton: 'Enviar informe por correo',
        noEmail: '¿No usas correo? Inicia sesión y escríbenos en la página {link}; la respuesta aparecerá allí. No incluyas los detalles del problema en ese mensaje.',
        onThisPage: 'En esta página',
        sections: {
            report: { title: 'Qué debe incluir el informe', text: 'Puede ser breve, siempre que podamos reproducir el problema:', items: ['la dirección de la página o de la API;', 'los pasos para reproducirlo, con una captura o un vídeo si los tienes;', 'qué podría hacer un atacante;', 'el nombre o apodo que quieres que mencionemos, si lo deseas.'] },
            scope: { title: 'Dentro del alcance', text: 'Puedes buscar problemas en:', items: ['game9k.com: todas las páginas y API;', 'los juegos creados por Game9K, cuya dirección empieza por game9k.com/g/;', 'g9k.js, nuestro SDK para estudios.'] },
            'out-of-scope': {
                title: 'Fuera del alcance',
                text: 'No hagas nada de lo siguiente, ni siquiera para demostrar un problema:',
                items: ['denegación de servicio (DoS), pruebas de carga o envíos masivos;', 'atacar a usuarios reales, phishing o suplantación de identidad;', 'leer, modificar, descargar o borrar datos de otras personas;', 'probar juegos de estudios y servicios de otras empresas alojados fuera de game9k.com: informa a sus dueños;', 'enviar resultados de escáneres automáticos que no demuestren un daño real.'],
            },
            rules: { title: 'Cómo probar de forma segura', text: '', items: ['Usa solo cuentas creadas por ti.', 'Si te encuentras con datos de otra persona, detente de inmediato, no guardes copia y avísanos.', 'No publiques el problema hasta que esté corregido o hayan pasado 90 días desde tu informe.'] },
            response: { title: 'Plazos de respuesta', text: 'Game9K es un equipo pequeño. Estos son los plazos que intentamos cumplir:', items: ['en 5 días laborables: confirmamos que hemos recibido el informe;', 'en 15 días laborables: te decimos si es una vulnerabilidad y su gravedad;', 'al menos cada 30 días: te contamos los avances hasta que esté corregido.'] },
            'safe-harbor': { title: 'Protección para quien informa', text: 'Si actúas de buena fe y sigues esta página, Game9K considera autorizada tu investigación, no te demandará por ella ni pedirá a las autoridades que actúen contra ti. Este compromiso es solo de Game9K, no de otras empresas, y la ley sigue aplicándose a todos. ¿No sabes si algo está permitido? Pregúntanos antes.', items: [] },
            credit: { title: 'Reconocimiento', text: 'Cuando el problema esté corregido, la primera persona que informó aparecerá en esta página si está de acuerdo, con el nombre o apodo que elija. A los menores de 18 años solo se los menciona por su apodo. Usamos tu correo únicamente para gestionar el informe.', items: [] },
            reward: { title: 'Recompensas', text: 'Game9K decide cada recompensa caso por caso, y no todos los informes la reciben. El dinero es solo para mayores de 18 años. Los menores de 18 pueden informar y recibir reconocimiento, pero no dinero ni regalos.', items: [] },
        },
    },
    hi: {
        title: 'सुरक्षा समस्या की रिपोर्ट करें',
        updated: '24 दिसंबर 2026 को अपडेट किया गया। वियतनामी संस्करण ही आधिकारिक है।',
        lead: 'Game9K पर कोई सुरक्षा खामी मिली? किसी और को बताने से पहले हमें बताएँ। यह पेज बताता है कि आप क्या जाँच सकते हैं, रिपोर्ट कैसे करें और उसके बाद Game9K क्या करता है।',
        contactTitle: 'रिपोर्ट भेजें',
        contactText: 'वियतनामी या अंग्रेज़ी में ईमेल लिखें। खाते की ज़रूरत नहीं।',
        contactButton: 'ईमेल से रिपोर्ट भेजें',
        noEmail: 'ईमेल इस्तेमाल नहीं करते? साइन इन करके {link} पेज पर हमें संदेश भेजें, जवाब वहीं दिखेगा। उस संदेश में समस्या का विवरण न लिखें।',
        onThisPage: 'इस पेज पर',
        sections: {
            report: { title: 'रिपोर्ट में क्या लिखें', text: 'छोटी रिपोर्ट भी चलेगी, बस हम समस्या को दोहरा सकें:', items: ['जिस पेज या API में समस्या है उसका पता;', 'समस्या दोहराने के चरण, हो सके तो स्क्रीनशॉट या वीडियो के साथ;', 'हमलावर इससे क्या कर सकता है;', 'श्रेय चाहिए तो आपका नाम या उपनाम।'] },
            scope: { title: 'दायरे में', text: 'आप यहाँ समस्याएँ खोज सकते हैं:', items: ['game9k.com: सभी पेज और API;', 'Game9K के अपने बनाए गेम, जिनका पता game9k.com/g/ से शुरू होता है;', 'स्टूडियो के लिए हमारा SDK g9k.js।'] },
            'out-of-scope': {
                title: 'दायरे से बाहर',
                text: 'कृपया ये काम न करें, समस्या साबित करने के लिए भी नहीं:',
                items: ['सेवा ठप करने वाले हमले (DoS), लोड टेस्ट या थोक में संदेश भेजना;', 'असली उपयोगकर्ताओं पर हमला, फ़िशिंग या किसी और का रूप धरना;', 'दूसरों का डेटा पढ़ना, बदलना, डाउनलोड करना या मिटाना;', 'game9k.com से बाहर रखे स्टूडियो के गेम और दूसरी कंपनियों की सेवाओं की जाँच: उनकी रिपोर्ट उनके मालिकों को करें;', 'ऑटोमैटिक स्कैनर के ऐसे नतीजे भेजना जिनमें असली नुकसान न दिखाया गया हो।'],
            },
            rules: { title: 'सुरक्षित तरीके से जाँच कैसे करें', text: '', items: ['सिर्फ़ अपने बनाए खातों का इस्तेमाल करें।', 'किसी और का डेटा दिख जाए तो तुरंत रुकें, उसकी कॉपी न रखें और हमें बताएँ।', 'समस्या ठीक होने तक, या रिपोर्ट करने के 90 दिन पूरे होने तक, उसे सार्वजनिक न करें।'] },
            response: { title: 'जवाब का समय', text: 'Game9K एक छोटी टीम है। हम यह समय निभाने की कोशिश करते हैं:', items: ['5 कार्य दिवसों में: रिपोर्ट मिलने की पुष्टि;', '15 कार्य दिवसों में: यह सुरक्षा खामी है या नहीं और कितनी गंभीर है;', 'कम से कम हर 30 दिन में: ठीक होने तक प्रगति की जानकारी।'] },
            'safe-harbor': { title: 'रिपोर्ट करने वाले की सुरक्षा', text: 'यदि आप नेक इरादे से और इस पेज के अनुसार काम करते हैं, तो Game9K आपकी जाँच को अनुमति-प्राप्त मानता है, इसके लिए आप पर मुकदमा नहीं करेगा और अधिकारियों से आपके ख़िलाफ़ कार्रवाई की माँग नहीं करेगा। यह वादा सिर्फ़ Game9K की ओर से है, दूसरी कंपनियों की ओर से नहीं, और क़ानून सब पर लागू रहता है। पक्का नहीं कि कुछ करने की अनुमति है या नहीं? पहले हमसे पूछें।', items: [] },
            credit: { title: 'श्रेय', text: 'समस्या ठीक होने पर, सबसे पहले रिपोर्ट करने वाले का नाम उनकी सहमति से इस पेज पर उनके चुने नाम या उपनाम से लिखा जाता है। 18 साल से कम उम्र वालों का सिर्फ़ उपनाम लिखा जाता है। आपका ईमेल सिर्फ़ रिपोर्ट पर काम करने के लिए इस्तेमाल होता है।', items: [] },
            reward: { title: 'इनाम', text: 'इनाम का फ़ैसला Game9K हर मामले में अलग से करता है, और हर रिपोर्ट पर इनाम नहीं मिलता। पैसे सिर्फ़ 18 साल या उससे ज़्यादा उम्र वालों के लिए हैं। 18 साल से कम उम्र वाले भी रिपोर्ट कर सकते हैं और श्रेय पा सकते हैं, पर उन्हें पैसे या उपहार नहीं मिलते।', items: [] },
        },
    },
    ar: {
        title: 'الإبلاغ عن مشكلة أمنية',
        updated: 'آخر تحديث: 24 ديسمبر 2026. النسخة الفيتنامية هي النسخة الرسمية.',
        lead: 'هل وجدت ثغرة في Game9K؟ أخبرنا قبل أن تخبر أي شخص آخر. توضح هذه الصفحة ما يمكنك اختباره، وكيف تبلّغ عنه، وما الذي يفعله Game9K بعد ذلك.',
        contactTitle: 'إرسال بلاغ',
        contactText: 'راسلنا بالفيتنامية أو الإنجليزية. لا حاجة إلى حساب.',
        contactButton: 'إرسال البلاغ بالبريد',
        noEmail: 'لا تستخدم البريد الإلكتروني؟ سجّل الدخول وراسلنا عبر صفحة {link}، وسيظهر ردنا هناك. لا تكتب تفاصيل المشكلة في تلك الرسالة.',
        onThisPage: 'في هذه الصفحة',
        sections: {
            report: { title: 'ما الذي يتضمنه البلاغ', text: 'يكفي بلاغ قصير ما دمنا نستطيع إعادة إظهار المشكلة:', items: ['عنوان الصفحة أو واجهة API؛', 'خطوات إعادة إظهار المشكلة، مع صورة أو فيديو إن وُجد؛', 'ما الذي يمكن لمهاجم أن يفعله بها؛', 'الاسم أو اللقب الذي تريد أن نذكره، إن رغبت.'] },
            scope: { title: 'ضمن النطاق', text: 'يمكنك البحث عن المشكلات في:', items: ['game9k.com: جميع الصفحات وواجهات API؛', 'الألعاب التي صنعها Game9K، ويبدأ عنوانها بـ game9k.com/g/؛', 'حزمة SDK المخصصة للاستوديوهات g9k.js.'] },
            'out-of-scope': {
                title: 'خارج النطاق',
                text: 'يُرجى عدم القيام بما يلي، حتى لإثبات وجود مشكلة:',
                items: ['هجمات حجب الخدمة (DoS) أو اختبارات التحميل أو الإرسال الجماعي؛', 'مهاجمة مستخدمين حقيقيين أو التصيّد أو انتحال الشخصية؛', 'قراءة بيانات الآخرين أو تعديلها أو تنزيلها أو حذفها؛', 'اختبار ألعاب الاستوديوهات وخدمات الشركات الأخرى المستضافة خارج game9k.com: أبلغ أصحابها مباشرة؛', 'إرسال نتائج أدوات الفحص الآلي دون إظهار ضرر حقيقي.'],
            },
            rules: { title: 'كيف تختبر بأمان', text: '', items: ['استخدم فقط حسابات أنشأتها بنفسك.', 'إذا صادفت بيانات شخص آخر فتوقف فورًا، ولا تحتفظ بنسخة منها، وأخبرنا.', 'لا تنشر المشكلة قبل إصلاحها، أو قبل مرور 90 يومًا على بلاغك.'] },
            response: { title: 'مواعيد الرد', text: 'Game9K فريق صغير. هذه هي المواعيد التي نسعى إلى الالتزام بها:', items: ['خلال 5 أيام عمل: نؤكد استلام البلاغ؛', 'خلال 15 يوم عمل: نخبرك هل هي ثغرة وما مدى خطورتها؛', 'كل 30 يومًا على الأقل: نطلعك على التقدم حتى الإصلاح.'] },
            'safe-harbor': { title: 'حماية المبلّغين', text: 'إذا تصرفت بحسن نية واتبعت ما في هذه الصفحة، فإن Game9K يعدّ بحثك مصرّحًا به، ولن يقاضيك بسببه ولن يطلب من السلطات اتخاذ إجراء ضدك. يصدر هذا التعهد عن Game9K وحده لا عن شركات أخرى، ويبقى القانون ساريًا على الجميع. لست متأكدًا مما إذا كان أمر ما مسموحًا؟ اسألنا أولًا.', items: [] },
            credit: { title: 'ذكر المساهمين', text: 'بعد إصلاح المشكلة، يُذكر أول من أبلغ عنها في هذه الصفحة إذا وافق، بالاسم أو اللقب الذي يختاره. يُذكر من هم دون 18 عامًا باللقب فقط. نستخدم بريدك الإلكتروني لمعالجة البلاغ فقط.', items: [] },
            reward: { title: 'المكافآت', text: 'يقرر Game9K المكافأة في كل حالة على حدة، ولا يحصل كل بلاغ على مكافأة. المال مخصص لمن بلغوا 18 عامًا أو أكثر فقط. يمكن لمن هم دون 18 عامًا الإبلاغ وأن يُذكروا، لكنهم لا يتلقون مالًا أو هدايا.', items: [] },
        },
    },
    fr: {
        title: 'Signaler un problème de sécurité',
        updated: 'Mis à jour le 24 décembre 2026. La version vietnamienne fait foi.',
        lead: 'Vous avez trouvé une faille sur Game9K ? Prévenez-nous avant d’en parler à d’autres. Cette page explique ce que vous pouvez tester, comment nous le signaler et ce que Game9K fait ensuite.',
        contactTitle: 'Envoyer un signalement',
        contactText: 'Écrivez-nous en vietnamien ou en anglais. Aucun compte nécessaire.',
        contactButton: 'Signaler par e-mail',
        noEmail: 'Pas d’e-mail ? Connectez-vous et écrivez-nous sur la page {link} ; notre réponse s’y affichera. N’indiquez pas les détails du problème dans ce message.',
        onThisPage: 'Sur cette page',
        sections: {
            report: { title: 'Que doit contenir le signalement', text: 'Il peut être court, tant que nous pouvons reproduire le problème :', items: ['l’adresse de la page ou de l’API ;', 'les étapes pour le reproduire, avec une capture ou une vidéo si possible ;', 'ce qu’un attaquant pourrait en faire ;', 'le nom ou le pseudo à citer, si vous le souhaitez.'] },
            scope: { title: 'Dans le périmètre', text: 'Vous pouvez chercher des problèmes dans :', items: ['game9k.com : toutes les pages et API ;', 'les jeux créés par Game9K, dont l’adresse commence par game9k.com/g/ ;', 'g9k.js, notre SDK pour les studios.'] },
            'out-of-scope': {
                title: 'Hors périmètre',
                text: 'Merci de ne rien faire de ce qui suit, même pour prouver un problème :',
                items: ['déni de service (DoS), tests de charge ou envois en masse ;', 'attaquer de vrais utilisateurs, hameçonnage ou usurpation d’identité ;', 'lire, modifier, télécharger ou supprimer les données d’autrui ;', 'tester les jeux de studios et les services d’autres entreprises hébergés hors de game9k.com : signalez-les à leurs propriétaires ;', 'envoyer des résultats d’outils automatiques qui ne montrent aucun dommage réel.'],
            },
            rules: { title: 'Comment tester sans risque', text: '', items: ['Utilisez uniquement des comptes que vous avez créés.', 'Si vous tombez sur les données de quelqu’un, arrêtez-vous aussitôt, n’en gardez aucune copie et prévenez-nous.', 'Ne publiez rien avant la correction du problème, ou avant 90 jours après votre signalement.'] },
            response: { title: 'Délais de réponse', text: 'Game9K est une petite équipe. Voici les délais que nous visons :', items: ['sous 5 jours ouvrés : nous confirmons la réception ;', 'sous 15 jours ouvrés : nous vous disons s’il s’agit d’une faille et quelle est sa gravité ;', 'au moins tous les 30 jours : un point d’avancement jusqu’à la correction.'] },
            'safe-harbor': { title: 'Protection des personnes qui signalent', text: 'Si vous agissez de bonne foi et suivez cette page, Game9K considère vos recherches comme autorisées, ne vous poursuivra pas pour cela et ne demandera pas aux autorités d’agir contre vous. Cet engagement ne vaut que pour Game9K, pas pour d’autres entreprises, et la loi continue de s’appliquer à tous. Vous ne savez pas si quelque chose est permis ? Demandez-nous d’abord.', items: [] },
            credit: { title: 'Remerciements', text: 'Une fois le problème corrigé, la première personne à l’avoir signalé est citée sur cette page si elle est d’accord, sous le nom ou le pseudo de son choix. Les moins de 18 ans ne sont cités que par un pseudo. Votre e-mail ne sert qu’à traiter le signalement.', items: [] },
            reward: { title: 'Récompenses', text: 'Game9K décide de chaque récompense au cas par cas, et tous les signalements n’en reçoivent pas. L’argent est réservé aux personnes de 18 ans ou plus. Les moins de 18 ans peuvent signaler un problème et être cités, mais ne reçoivent ni argent ni cadeau.', items: [] },
        },
    },
    pt: {
        title: 'Relatar um problema de segurança',
        updated: 'Atualizado em 24 de dezembro de 2026. A versão em vietnamita é a oficial.',
        lead: 'Encontrou uma vulnerabilidade na Game9K? Conte para nós antes de contar a qualquer pessoa. Esta página explica o que você pode testar, como relatar e o que a Game9K faz depois.',
        contactTitle: 'Enviar um relato',
        contactText: 'Escreva em vietnamita ou inglês. Não é preciso ter conta.',
        contactButton: 'Enviar relato por e-mail',
        noEmail: 'Não usa e-mail? Entre na sua conta e escreva para nós na página {link}; a resposta aparece lá. Não coloque os detalhes do problema nessa mensagem.',
        onThisPage: 'Nesta página',
        sections: {
            report: { title: 'O que incluir no relato', text: 'Pode ser curto, desde que possamos reproduzir o problema:', items: ['o endereço da página ou da API;', 'os passos para reproduzir, com captura de tela ou vídeo, se tiver;', 'o que um invasor poderia fazer com isso;', 'o nome ou apelido para o crédito, se quiser.'] },
            scope: { title: 'Dentro do escopo', text: 'Você pode procurar problemas em:', items: ['game9k.com: todas as páginas e APIs;', 'jogos feitos pela Game9K, cujo endereço começa com game9k.com/g/;', 'g9k.js, nosso SDK para estúdios.'] },
            'out-of-scope': {
                title: 'Fora do escopo',
                text: 'Não faça nada disto, nem mesmo para provar um problema:',
                items: ['negação de serviço (DoS), testes de carga ou envio em massa;', 'atacar usuários reais, phishing ou se passar por outra pessoa;', 'ler, alterar, baixar ou apagar dados de outras pessoas;', 'testar jogos de estúdios e serviços de outras empresas hospedados fora de game9k.com: relate aos donos;', 'enviar resultados de scanners automáticos que não mostrem um dano real.'],
            },
            rules: { title: 'Como testar com segurança', text: '', items: ['Use apenas contas criadas por você.', 'Se encontrar dados de outra pessoa, pare na hora, não guarde cópia e avise a gente.', 'Não publique o problema até que ele seja corrigido, ou até 90 dias depois do seu relato.'] },
            response: { title: 'Prazos de resposta', text: 'A Game9K é uma equipe pequena. Estes são os prazos que buscamos cumprir:', items: ['em até 5 dias úteis: confirmamos o recebimento;', 'em até 15 dias úteis: dizemos se é uma vulnerabilidade e qual a gravidade;', 'pelo menos a cada 30 dias: informamos o andamento até a correção.'] },
            'safe-harbor': { title: 'Proteção para quem relata', text: 'Se você agir de boa-fé e seguir esta página, a Game9K considera sua pesquisa autorizada, não vai processar você por isso nem pedir que as autoridades ajam contra você. Este compromisso vale só para a Game9K, não para outras empresas, e a lei continua valendo para todos. Não sabe se algo é permitido? Pergunte antes.', items: [] },
            credit: { title: 'Crédito', text: 'Depois da correção, a primeira pessoa que relatou o problema é citada nesta página, se concordar, com o nome ou apelido que escolher. Menores de 18 anos são citados só pelo apelido. Usamos seu e-mail apenas para tratar do relato.', items: [] },
            reward: { title: 'Recompensas', text: 'A Game9K decide cada recompensa caso a caso, e nem todo relato recebe uma. Dinheiro é só para quem tem 18 anos ou mais. Menores de 18 anos podem relatar problemas e receber crédito, mas não recebem dinheiro nem presentes.', items: [] },
        },
    },
    ru: {
        title: 'Сообщить о проблеме безопасности',
        updated: 'Обновлено 24 декабря 2026 года. Официальной считается вьетнамская версия.',
        lead: 'Нашли уязвимость на Game9K? Сообщите нам прежде, чем рассказывать другим. На этой странице сказано, что можно проверять, как сообщить и что Game9K делает дальше.',
        contactTitle: 'Отправить отчёт',
        contactText: 'Пишите на вьетнамском или английском. Аккаунт не нужен.',
        contactButton: 'Сообщить по эл. почте',
        noEmail: 'Не пользуетесь почтой? Войдите в аккаунт и напишите нам на странице «{link}», ответ появится там же. Не указывайте в этом сообщении подробности проблемы.',
        onThisPage: 'На этой странице',
        sections: {
            report: { title: 'Что указать в отчёте', text: 'Можно коротко, главное, чтобы мы смогли воспроизвести проблему:', items: ['адрес страницы или API;', 'шаги для воспроизведения, по возможности со снимком экрана или видео;', 'что может сделать злоумышленник;', 'имя или псевдоним для упоминания, если хотите.'] },
            scope: { title: 'Что можно проверять', text: 'Искать проблемы можно здесь:', items: ['game9k.com: все страницы и API;', 'игры, созданные Game9K, с адресом, начинающимся с game9k.com/g/;', 'g9k.js, наш SDK для студий.'] },
            'out-of-scope': {
                title: 'Что проверять нельзя',
                text: 'Пожалуйста, не делайте следующего, даже чтобы доказать проблему:',
                items: ['атаки на отказ в обслуживании (DoS), нагрузочные тесты и массовые отправки;', 'атаки на реальных пользователей, фишинг, выдача себя за другого;', 'чтение, изменение, скачивание или удаление чужих данных;', 'проверка игр студий и сервисов других компаний вне game9k.com: сообщайте об этом их владельцам;', 'отправка результатов автоматических сканеров, если реальный вред не показан.'],
            },
            rules: { title: 'Как проверять безопасно', text: '', items: ['Используйте только аккаунты, которые создали сами.', 'Если увидели чужие данные, сразу остановитесь, не сохраняйте копию и сообщите нам.', 'Не публикуйте сведения о проблеме, пока она не исправлена или пока не прошло 90 дней с вашего сообщения.'] },
            response: { title: 'Сроки ответа', text: 'Game9K — небольшая команда. Мы стремимся соблюдать такие сроки:', items: ['в течение 5 рабочих дней: подтвердим получение отчёта;', 'в течение 15 рабочих дней: скажем, уязвимость ли это и насколько она серьёзна;', 'не реже чем раз в 30 дней: будем сообщать о ходе работы до исправления.'] },
            'safe-harbor': { title: 'Защита тех, кто сообщает', text: 'Если вы действуете добросовестно и следуете этой странице, Game9K считает ваше исследование разрешённым, не будет подавать на вас за него в суд и не будет просить власти принять меры против вас. Это обещание даёт только Game9K, а не другие компании, и закон по-прежнему действует для всех. Не уверены, разрешено ли что-то? Сначала спросите нас.', items: [] },
            credit: { title: 'Благодарность', text: 'Когда проблема исправлена, первый сообщивший о ней будет указан на этой странице, если согласен, под выбранным именем или псевдонимом. Те, кому нет 18 лет, указываются только под псевдонимом. Ваш адрес почты используется только для работы с отчётом.', items: [] },
            reward: { title: 'Вознаграждение', text: 'Решение о вознаграждении Game9K принимает в каждом случае отдельно, и его получает не каждый отчёт. Деньги выплачиваются только тем, кому исполнилось 18 лет. Те, кто младше, могут сообщать о проблемах и быть упомянуты, но не получают денег и подарков.', items: [] },
        },
    },
    ja: {
        title: 'セキュリティの問題を報告する',
        updated: '2026年12月24日更新。ベトナム語版を正式版とします。',
        lead: 'Game9K で脆弱性を見つけましたか？ほかの人に話す前に、まず私たちに知らせてください。このページでは、試してよいこと、報告の方法、その後の Game9K の対応を説明します。',
        contactTitle: '報告を送る',
        contactText: 'ベトナム語または英語でメールをお送りください。アカウントは不要です。',
        contactButton: 'メールで報告する',
        noEmail: 'メールを使わない場合は、ログインして「{link}」ページからご連絡ください。返信はそのページに表示されます。そのメッセージには問題の詳細を書かないでください。',
        onThisPage: 'このページの内容',
        sections: {
            report: { title: '報告に含めること', text: '短くてもかまいません。私たちが問題を再現できるように書いてください。', items: ['問題のあるページまたは API のアドレス', '再現の手順（あればスクリーンショットや動画も）', '攻撃者がそれを使って何ができるか', '名前の掲載を希望する場合は、お名前またはニックネーム'] },
            scope: { title: '対象範囲', text: '次の場所で問題を探すことができます。', items: ['game9k.com のすべてのページと API', 'Game9K が制作したゲーム（アドレスが game9k.com/g/ で始まるもの）', 'スタジオ向け SDK の g9k.js'] },
            'out-of-scope': {
                title: '対象外',
                text: '問題を証明するためであっても、次のことはしないでください。',
                items: ['サービス妨害（DoS）、負荷テスト、大量送信', '実際のユーザーへの攻撃、フィッシング、なりすまし', '他人のデータの閲覧、変更、ダウンロード、削除', 'game9k.com の外にあるスタジオのゲームや他社サービスのテスト（それぞれの運営者に報告してください）', '実際の被害を示さない自動スキャン結果の送付'],
            },
            rules: { title: '安全に試すには', text: '', items: ['自分で作成したアカウントだけを使ってください。', '他人のデータが見えてしまったら、すぐに中止し、コピーを残さず、私たちに知らせてください。', '問題が修正されるまで、または報告から90日が過ぎるまでは公開しないでください。'] },
            response: { title: '返信までの期間', text: 'Game9K は小さなチームです。次の期間を目標にしています。', items: ['5営業日以内：報告を受け取ったことをお知らせします', '15営業日以内：脆弱性かどうかと深刻度をお伝えします', '少なくとも30日ごと：修正が終わるまで進み具合をお知らせします'] },
            'safe-harbor': { title: '報告者の保護', text: '善意で、このページに従って行動した場合、Game9K はあなたの調査を許可されたものとして扱い、それを理由に訴えることも、当局に処分を求めることもしません。この約束は Game9K だけのもので、他社を代表するものではありません。法律は引き続きすべての人に適用されます。許可されるか迷ったら、先にお問い合わせください。', items: [] },
            credit: { title: '報告者の紹介', text: '問題の修正後、最初に報告した方を、同意があれば、ご希望の名前またはニックネームでこのページに掲載します。18歳未満の方はニックネームのみで掲載します。メールアドレスは報告の対応にのみ使います。', items: [] },
            reward: { title: '報奨', text: '報奨は Game9K が個別に判断し、すべての報告が対象になるわけではありません。報奨金は18歳以上の方に限ります。18歳未満の方も報告や名前の掲載はできますが、お金や贈り物は受け取れません。', items: [] },
        },
    },
    ko: {
        title: '보안 문제 신고',
        updated: '2026년 12월 24일 업데이트. 베트남어판이 공식 버전입니다.',
        lead: 'Game9K에서 취약점을 발견하셨나요? 다른 사람에게 말하기 전에 먼저 알려 주세요. 이 페이지는 무엇을 테스트할 수 있는지, 어떻게 신고하는지, 그 뒤 Game9K가 무엇을 하는지 설명합니다.',
        contactTitle: '신고 보내기',
        contactText: '베트남어나 영어로 이메일을 보내 주세요. 계정은 필요 없습니다.',
        contactButton: '이메일로 신고하기',
        noEmail: '이메일을 쓰지 않으시나요? 로그인한 뒤 {link} 페이지에서 메시지를 남겨 주세요. 답변은 그곳에 표시됩니다. 그 메시지에는 문제의 세부 내용을 적지 마세요.',
        onThisPage: '이 페이지의 내용',
        sections: {
            report: { title: '신고에 담을 내용', text: '짧아도 괜찮습니다. 저희가 문제를 재현할 수 있으면 됩니다.', items: ['문제가 있는 페이지나 API 주소', '재현 단계(있다면 스크린샷이나 동영상도)', '공격자가 이것으로 할 수 있는 일', '이름을 올리고 싶다면 이름이나 닉네임'] },
            scope: { title: '대상 범위', text: '다음에서 문제를 찾아볼 수 있습니다.', items: ['game9k.com의 모든 페이지와 API', 'Game9K가 직접 만든 게임(주소가 game9k.com/g/로 시작)', '스튜디오용 SDK인 g9k.js'] },
            'out-of-scope': {
                title: '대상이 아닌 것',
                text: '문제를 증명하기 위해서라도 다음 행동은 하지 마세요.',
                items: ['서비스 거부 공격(DoS), 부하 테스트, 대량 전송', '실제 이용자 공격, 피싱, 사칭', '다른 사람의 데이터를 읽거나 수정, 다운로드, 삭제하는 것', 'game9k.com 밖에 있는 스튜디오 게임과 다른 회사의 서비스 테스트(해당 운영자에게 신고해 주세요)', '실제 피해를 보여 주지 않는 자동 스캐너 결과 보내기'],
            },
            rules: { title: '안전하게 테스트하는 방법', text: '', items: ['직접 만든 계정만 사용하세요.', '다른 사람의 데이터를 보게 되면 즉시 멈추고, 사본을 남기지 말고, 저희에게 알려 주세요.', '문제가 해결되거나 신고한 날부터 90일이 지날 때까지 공개하지 마세요.'] },
            response: { title: '답변 기간', text: 'Game9K는 작은 팀입니다. 다음 기간을 지키려고 노력합니다.', items: ['영업일 5일 이내: 신고 접수를 확인해 드립니다', '영업일 15일 이내: 취약점인지, 얼마나 심각한지 알려 드립니다', '최소 30일마다: 해결될 때까지 진행 상황을 알려 드립니다'] },
            'safe-harbor': { title: '신고자 보호', text: '선의로 이 페이지를 따라 행동하면 Game9K는 그 연구를 허가된 것으로 보며, 이를 이유로 소송을 걸거나 당국에 조치를 요청하지 않습니다. 이 약속은 Game9K에만 해당하고 다른 회사를 대신하지 않으며, 법은 여전히 모두에게 적용됩니다. 허용되는 일인지 확실하지 않다면 먼저 물어봐 주세요.', items: [] },
            credit: { title: '이름 표기', text: '문제가 해결되면 처음 신고한 분이 동의하는 경우 원하는 이름이나 닉네임으로 이 페이지에 표기합니다. 18세 미만은 닉네임으로만 표기합니다. 이메일 주소는 신고 처리에만 사용합니다.', items: [] },
            reward: { title: '보상', text: '보상은 Game9K가 사안별로 결정하며, 모든 신고에 보상이 있는 것은 아닙니다. 상금은 18세 이상에게만 지급합니다. 18세 미만도 신고하고 이름을 올릴 수 있지만 돈이나 선물은 받지 않습니다.', items: [] },
        },
    },
    it: {
        title: 'Segnalare un problema di sicurezza',
        updated: 'Aggiornato il 24 dicembre 2026. Fa fede la versione vietnamita.',
        lead: 'Hai trovato una vulnerabilità su Game9K? Dillo a noi prima che ad altri. Questa pagina spiega che cosa puoi provare, come segnalarlo e che cosa fa Game9K dopo.',
        contactTitle: 'Invia una segnalazione',
        contactText: 'Scrivici in vietnamita o in inglese. Non serve un account.',
        contactButton: 'Segnala via email',
        noEmail: 'Non usi l’email? Accedi e scrivici dalla pagina {link}: la risposta comparirà lì. Non inserire i dettagli del problema in quel messaggio.',
        onThisPage: 'In questa pagina',
        sections: {
            report: { title: 'Che cosa includere', text: 'Può essere breve, purché possiamo riprodurre il problema:', items: ['l’indirizzo della pagina o dell’API;', 'i passaggi per riprodurlo, con uno screenshot o un video se li hai;', 'che cosa potrebbe farne un malintenzionato;', 'il nome o il nickname da citare, se lo desideri.'] },
            scope: { title: 'Che cosa è incluso', text: 'Puoi cercare problemi in:', items: ['game9k.com: tutte le pagine e le API;', 'i giochi creati da Game9K, il cui indirizzo inizia con game9k.com/g/;', 'g9k.js, il nostro SDK per gli studi.'] },
            'out-of-scope': {
                title: 'Che cosa è escluso',
                text: 'Non fare nulla di quanto segue, nemmeno per dimostrare un problema:',
                items: ['attacchi denial of service (DoS), test di carico o invii di massa;', 'attaccare utenti reali, phishing o furto d’identità;', 'leggere, modificare, scaricare o cancellare dati altrui;', 'provare i giochi degli studi e i servizi di altre aziende ospitati fuori da game9k.com: segnalali ai proprietari;', 'inviare risultati di scanner automatici che non mostrano un danno reale.'],
            },
            rules: { title: 'Come fare prove in sicurezza', text: '', items: ['Usa solo account creati da te.', 'Se ti imbatti nei dati di un’altra persona, fermati subito, non conservarne copia e avvisaci.', 'Non rendere pubblico il problema finché non è risolto, o finché non sono passati 90 giorni dalla segnalazione.'] },
            response: { title: 'Tempi di risposta', text: 'Game9K è un piccolo team. Questi sono i tempi che cerchiamo di rispettare:', items: ['entro 5 giorni lavorativi: confermiamo di aver ricevuto la segnalazione;', 'entro 15 giorni lavorativi: ti diciamo se è una vulnerabilità e quanto è grave;', 'almeno ogni 30 giorni: ti aggiorniamo fino alla correzione.'] },
            'safe-harbor': { title: 'Tutela di chi segnala', text: 'Se agisci in buona fede e segui questa pagina, Game9K considera autorizzata la tua ricerca, non ti farà causa per questo e non chiederà alle autorità di agire contro di te. Questo impegno vale solo per Game9K, non per altre aziende, e la legge continua a valere per tutti. Non sai se qualcosa è permesso? Chiedicelo prima.', items: [] },
            credit: { title: 'Ringraziamenti', text: 'Quando il problema è risolto, la prima persona che lo ha segnalato viene citata in questa pagina, se è d’accordo, con il nome o il nickname che sceglie. Chi ha meno di 18 anni è citato solo con il nickname. Usiamo la tua email solo per gestire la segnalazione.', items: [] },
            reward: { title: 'Ricompense', text: 'Game9K decide ogni ricompensa caso per caso, e non tutte le segnalazioni ne ricevono una. Il denaro è riservato a chi ha almeno 18 anni. Chi ha meno di 18 anni può segnalare problemi ed essere citato, ma non riceve denaro né regali.', items: [] },
        },
    },
};
