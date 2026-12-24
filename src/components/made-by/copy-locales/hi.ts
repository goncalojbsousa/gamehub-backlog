import type { MadeByCopy } from '../copy';

const hi: MadeByCopy = {
    title: 'यह गेम किसने बनाया',
    part: { art: 'चित्र', audio: 'ध्वनि और संगीत', text: 'टेक्स्ट और संवाद', voice: 'आवाज़ें', code: 'कोड' },
    level: { HUMAN: 'लोगों ने बनाया', ASSISTED: 'लोगों ने AI की मदद से बनाया', AI: 'AI ने बनाया, लोगों ने चुना और सुधारा', NONE: 'गेम में यह हिस्सा नहीं है' },
    undeclared: 'घोषित नहीं',
    pending: 'घोषित, Game9K देख रहा है',
    byStudio: 'स्टूडियो की घोषणा के अनुसार।',
    byGame9k: 'Game9K की घोषणा के अनुसार।',
    formTitle: 'गेम का हर हिस्सा किसने बनाया?',
    formLead: 'Game9K के देखने के बाद आपके जवाब गेम के पेज पर दिखेंगे। AI का उपयोग गेम के ख़िलाफ़ नहीं गिना जाता।',
    pick: 'चुनें',
    aiNote: 'कौन-से AI टूल, किन हिस्सों के लिए',
    adminWaiting: 'पुष्टि बाकी है',
    adminConfirmed: 'पुष्टि हो गई',
    adminConfirm: 'पुष्टि करें',
    adminSave: 'सहेजें और पुष्टि करें',
    adminUndo: 'पुष्टि हटाएँ',
    adminChanged: 'घोषणा अभी बदली है। पेज फिर से लोड करें और दोबारा देखें।',
};

export default hi;
