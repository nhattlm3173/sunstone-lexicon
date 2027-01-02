import { appRoutes, locales } from './app-config';
import { partLabel } from './part-of-speech';
import { levelLabel, type Level, type Vocabulary } from './types';
import starterWords from '../../data/public-toeic-starter.json';
import {
  matchesSearch,
  normalizeSearch,
  searchRank,
} from './vocabulary-search';
import type { CabinetTopic } from '@/components/topic-cards';
import type { VocabularyTile } from '@/components/vocabulary-cabinet';

type Sense = {
  part: string;
  meaning: string;
  phrase: string;
  example: string;
  translation: string;
};

export type PublicWord = {
  term: string;
  ipa?: string;
  note?: string;
  level?: Level;
  extraExample?: Sense;
  source?: { title: string; href: string; license: string };
  senses: readonly Sense[];
  related?: readonly string[];
};

// Bilingual examples and usage notes written for these public lessons.
const originalWords = {
  deadline: {
    term: 'deadline',
    ipa: '/ˈded.laɪn/',
    note: 'Meet a deadline là nộp đúng hạn. Nếu hạn được lùi, dùng extend the deadline hoặc move the deadline to kèm mốc mới.',
    senses: [
      {
        part: 'danh từ',
        meaning: 'hạn chót',
        phrase: 'meet a deadline',
        example:
          'To meet the deadline, please send your figures to Mai before noon.',
        translation:
          'Để kịp hạn chót, vui lòng gửi số liệu cho Mai trước buổi trưa.',
      },
    ],
  },
  agenda: {
    term: 'agenda',
    ipa: '/əˈdʒen.də/',
    note: 'Agenda liệt kê các nội dung dự kiến thảo luận. Minutes ghi lại những gì thực sự diễn ra và đã được thống nhất.',
    related: ['minutes'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'chương trình nghị sự, danh sách mục cần bàn',
        phrase: 'add an item to the agenda',
        example: 'Can you add the printer replacement to Monday’s agenda?',
        translation:
          'Bạn có thể thêm việc thay máy in vào chương trình họp thứ Hai không?',
      },
    ],
  },
  reschedule: {
    term: 'reschedule',
    ipa: '/ˌriːˈskedʒ.uːl/',
    note: 'Dùng reschedule … for […] khi nêu thời điểm mới. Dùng cancel nếu cuộc hẹn bị hủy.',
    senses: [
      {
        part: 'động từ',
        meaning: 'đổi lịch, sắp xếp lại lịch',
        phrase: 'reschedule a meeting',
        example:
          'The client asked to reschedule the call for Thursday afternoon.',
        translation: 'Khách hàng đề nghị dời cuộc gọi sang chiều thứ Năm.',
      },
    ],
  },
  minutes: {
    term: 'minutes',
    ipa: '/ˈmɪn.ɪts/',
    note: 'Với nghĩa biên bản, dùng dạng số nhiều. Take minutes là ghi biên bản, thường bao gồm quyết định, người phụ trách và hạn xử lý.',
    related: ['agenda'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'biên bản cuộc họp',
        phrase: 'approve the minutes',
        example:
          'The committee approved the minutes after correcting one name.',
        translation: 'Ủy ban thông qua biên bản sau khi sửa một tên.',
      },
    ],
  },
  applicant: {
    term: 'applicant',
    ipa: '/ˈæp.lɪ.kənt/',
    note: 'Applicant là người đã nộp đơn. Application là đơn hoặc hồ sơ họ đã nộp.',
    senses: [
      {
        part: 'danh từ',
        meaning: 'người nộp đơn, ứng viên',
        phrase: 'shortlist applicants',
        example:
          'The hiring team shortlisted three applicants for the support role.',
        translation:
          'Nhóm tuyển dụng chọn ba ứng viên vào danh sách rút gọn cho vị trí hỗ trợ.',
      },
    ],
  },
  vacancy: {
    term: 'vacancy',
    ipa: '/ˈveɪ.kən.si/',
    note: 'Trong tuyển dụng, fill a vacancy nghĩa là tuyển được người cho vị trí trống. Ở khách sạn, no vacancies báo rằng đã hết phòng.',
    senses: [
      {
        part: 'danh từ',
        meaning: 'vị trí đang cần tuyển',
        phrase: 'advertise a vacancy',
        example:
          'The company advertised a vacancy in its purchasing department.',
        translation:
          'Công ty đăng tin tuyển một vị trí trong bộ phận mua hàng.',
      },
    ],
  },
  resume: {
    term: 'résumé',
    ipa: '/ˈrez.ə.meɪ/',
    note: 'Trong email tuyển dụng, résumé là bản tóm tắt kinh nghiệm và kỹ năng. Dạng resume còn có thể là động từ /rɪˈzuːm/, nghĩa là tiếp tục.',
    related: ['applicant'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'bản tóm tắt kinh nghiệm và kỹ năng để xin việc',
        phrase: 'submit a résumé',
        example: 'Please submit a résumé that lists your most recent projects.',
        translation:
          'Vui lòng nộp hồ sơ có liệt kê các dự án gần đây nhất của bạn.',
      },
    ],
  },
  probation: {
    term: 'probation',
    ipa: '/proʊˈbeɪ.ʃən/',
    note: 'Trong ngữ cảnh nhân sự, a probation period chỉ thời gian thử việc. Người quản lý thường thực hiện probation review trước khi xác nhận tuyển chính thức.',
    senses: [
      {
        part: 'danh từ',
        meaning: 'giai đoạn thử việc',
        phrase: 'complete probation',
        example: 'New staff meet their manager before they complete probation.',
        translation:
          'Nhân viên mới gặp quản lý trước khi hoàn thành thời gian thử việc.',
      },
    ],
  },
  order: {
    term: 'order',
    ipa: '/ˈɔːr.dɚ/',
    note: 'Nhìn cụm xung quanh để chọn nghĩa. Place an order nói về mua hàng, in order nói về thứ tự, còn order + đồ vật là hành động đặt mua.',
    related: ['shipment', 'invoice'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'đơn đặt hàng',
        phrase: 'place an order',
        example: 'We placed an order for six monitors on Monday.',
        translation: 'Chúng tôi đặt một đơn mua sáu màn hình vào thứ Hai.',
      },
      {
        part: 'danh từ',
        meaning: 'thứ tự',
        phrase: 'in alphabetical order',
        example: 'Keep the supplier files in alphabetical order.',
        translation: 'Hãy lưu hồ sơ nhà cung cấp theo thứ tự bảng chữ cái.',
      },
      {
        part: 'động từ',
        meaning: 'đặt mua',
        phrase: 'order office supplies',
        example: 'Could you order more labels for the warehouse?',
        translation: 'Bạn có thể đặt mua thêm nhãn cho kho được không?',
      },
    ],
  },
  shipment: {
    term: 'shipment',
    ipa: '/ˈʃɪp.mənt/',
    note: 'An order là đơn khách đặt. A shipment là lô hàng được gửi đi. Một đơn có thể được chia thành nhiều lô giao.',
    related: ['order', 'tracking-number'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'lô hàng được gửi đi',
        phrase: 'receive a shipment',
        example:
          'The second shipment contains the chairs that were missing from the first one.',
        translation:
          'Lô hàng thứ hai có những chiếc ghế còn thiếu trong lô thứ nhất.',
      },
    ],
  },
  'tracking-number': {
    term: 'tracking number',
    note: 'Tracking number dùng để tra hành trình kiện hàng với đơn vị vận chuyển. Order number giúp bên bán tra giao dịch.',
    related: ['shipment', 'order'],
    senses: [
      {
        part: 'cụm danh từ',
        meaning: 'mã theo dõi kiện hàng',
        phrase: 'enter the tracking number',
        example:
          'Enter the tracking number to see when your parcel reached the depot.',
        translation:
          'Nhập mã theo dõi để xem kiện hàng đến kho trung chuyển khi nào.',
      },
    ],
  },
  backorder: {
    term: 'backorder',
    ipa: '/ˈbækˌɔːr.dɚ/',
    note: 'Hàng on backorder đã được nhận đặt, nhưng sẽ gửi sau khi có hàng trở lại. Out of stock chỉ trạng thái hết hàng.',
    related: ['order', 'shipment'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'đơn đặt trước cho mặt hàng tạm hết',
        phrase: 'be on backorder',
        example:
          'The smaller boxes are on backorder until the new stock arrives.',
        translation: 'Các hộp cỡ nhỏ phải đặt chờ cho đến khi hàng mới về.',
      },
    ],
  },
  departure: {
    term: 'departure',
    ipa: '/dɪˈpɑːr.tʃɚ/',
    note: 'Departure time là giờ khởi hành. Boarding time là giờ bắt đầu lên máy bay, còn arrival time là giờ đến.',
    related: ['boarding-pass', 'itinerary'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'sự khởi hành, giờ khởi hành trong lịch trình',
        phrase: 'scheduled departure',
        example:
          'The scheduled departure is 8:30, so let’s meet at the station at eight.',
        translation:
          'Giờ khởi hành dự kiến là 8 giờ 30, nên ta gặp ở ga lúc 8 giờ nhé.',
      },
    ],
  },
  'boarding-pass': {
    term: 'boarding pass',
    note: 'Boarding pass là giấy hoặc mã điện tử xuất trình khi lên máy bay. Bạn thường nhận được nó sau khi làm thủ tục check-in.',
    related: ['departure'],
    senses: [
      {
        part: 'cụm danh từ',
        meaning: 'thẻ lên máy bay',
        phrase: 'show your boarding pass',
        example:
          'The gate agent scanned my boarding pass and checked my seat number.',
        translation:
          'Nhân viên cửa khởi hành quét thẻ lên máy bay và kiểm tra số ghế của tôi.',
      },
    ],
  },
  layover: {
    term: 'layover',
    ipa: '/ˈleɪˌoʊ.vɚ/',
    note: 'Dùng a layover in + thành phố để nói nơi dừng chờ, hoặc a two-hour layover để nói thời lượng. Connecting flight là chuyến bay tiếp theo.',
    related: ['itinerary'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'thời gian chờ nối chuyến',
        phrase: 'a short layover',
        example: 'We have a three-hour layover in Seoul on the way to Seattle.',
        translation:
          'Chúng tôi chờ nối chuyến ba giờ ở Seoul trên đường đến Seattle.',
      },
    ],
  },
  itinerary: {
    term: 'itinerary',
    ipa: '/aɪˈtɪn.ə.rer.i/',
    note: 'Itinerary có thể bao gồm nhiều chặng đi, giờ di chuyển và nơi ở. Agenda thường dùng cho nội dung sẽ bàn tại cuộc họp.',
    related: ['departure', 'agenda'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'lịch trình chuyến đi',
        phrase: 'send the itinerary',
        example:
          'I revised the itinerary to include the train from the airport.',
        translation:
          'Tôi đã cập nhật lịch trình để thêm chuyến tàu từ sân bay.',
      },
    ],
  },
  invoice: {
    term: 'invoice',
    ipa: '/ˈɪn.vɔɪs/',
    note: 'Invoice thường ghi số tiền cần thanh toán và hạn thanh toán. Receipt xác nhận tiền đã được trả. Khi đối chiếu công nợ, kiểm tra số invoice trên chứng từ.',
    related: ['receipt', 'outstanding-balance'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'hóa đơn yêu cầu thanh toán',
        phrase: 'issue an invoice',
        example:
          'The supplier issued an invoice for the ten desks we received.',
        translation:
          'Nhà cung cấp xuất hóa đơn cho mười chiếc bàn chúng tôi đã nhận.',
      },
    ],
  },
  receipt: {
    term: 'receipt',
    ipa: '/rɪˈsiːt/',
    note: 'Trong chứng từ, receipt là biên lai. Trong confirm receipt of an email, receipt chỉ việc đã nhận, ví dụ xác nhận đã nhận email.',
    related: ['invoice', 'reimbursement'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'biên lai, chứng từ xác nhận đã thanh toán',
        phrase: 'keep the receipt',
        example:
          'Please keep the receipt for the taxi you paid for this morning.',
        translation: 'Bạn hãy giữ biên lai chuyến taxi đã thanh toán sáng nay.',
      },
    ],
  },
  reimbursement: {
    term: 'reimbursement',
    ipa: '/ˌriː.ɪmˈbɝːs.mənt/',
    note: 'Reimbursement thường là khoản công ty hoàn lại cho chi phí nhân viên đã ứng. Refund thường dùng khi người bán trả lại tiền cho khách hàng.',
    related: ['receipt'],
    senses: [
      {
        part: 'danh từ',
        meaning: 'khoản hoàn trả chi phí đã chi',
        phrase: 'request reimbursement',
        example:
          'You can request reimbursement for the conference fee after your manager approves it.',
        translation:
          'Bạn có thể đề nghị hoàn phí hội nghị sau khi quản lý phê duyệt.',
      },
    ],
  },
  'outstanding-balance': {
    term: 'outstanding balance',
    note: 'Outstanding ở đây nghĩa là vẫn còn phải trả. Overdue balance chỉ số dư đã quá hạn thanh toán.',
    related: ['invoice'],
    senses: [
      {
        part: 'cụm danh từ',
        meaning: 'số dư chưa thanh toán',
        phrase: 'pay the outstanding balance',
        example:
          'After the deposit, the outstanding balance was two hundred dollars.',
        translation:
          'Sau khi trả tiền đặt cọc, số dư còn phải thanh toán là 200 đô la.',
      },
    ],
  },
} as const satisfies Record<string, PublicWord>;

type OriginalWordId = keyof typeof originalWords;

export type PublicCheck = { id: string; question: string; answer: string };

export type PublicTopic = {
  id: string;
  name: string;
  intro: string;
  words: readonly [string, ...string[]];
  checks: readonly PublicCheck[];
};

const topicDefinitions: readonly (Omit<PublicTopic, 'words'> & {
  words: readonly [OriginalWordId, ...OriginalWordId[]];
})[] = [
  {
    id: 'office-and-meetings',
    name: 'Văn phòng và lịch họp',
    intro:
      'Đọc email đổi lịch, xem chương trình họp và theo dõi việc cần làm sau cuộc họp.',
    words: ['deadline', 'agenda', 'reschedule', 'minutes'],
    checks: [
      {
        id: 'minutes',
        question:
          'Bạn muốn tìm quyết định đã chốt trong cuộc họp hôm qua. Nên xem agenda hay minutes?',
        answer:
          'Minutes. Biên bản ghi lại quyết định đã chốt. Agenda liệt kê các mục dự kiến bàn.',
      },
      {
        id: 'reschedule',
        question:
          'Bạn dời cuộc họp từ thứ Hai sang thứ Ba. Dùng cancel hay reschedule?',
        answer: 'Reschedule. Cuộc họp vẫn diễn ra, chỉ đổi thời gian.',
      },
    ],
  },
  {
    id: 'recruitment-and-human-resources',
    name: 'Tuyển dụng và nhân sự',
    intro:
      'Theo dõi một vị trí từ lúc đăng tuyển, đọc hồ sơ ứng viên đến khi kết thúc thử việc.',
    words: ['applicant', 'vacancy', 'resume', 'probation'],
    checks: [
      {
        id: 'application',
        question:
          'Trong câu “We received five applications”, họ nhận được năm người hay năm hồ sơ?',
        answer:
          'Năm hồ sơ. Application là đơn hoặc hồ sơ. Người nộp đơn là applicant.',
      },
      {
        id: 'vacancy',
        question:
          '“Fill a vacancy” nghĩa là đăng tin hay tuyển được người vào vị trí còn trống?',
        answer:
          'Tuyển được người vào vị trí còn trống. Advertise a vacancy mới là đăng tin tuyển.',
      },
    ],
  },
  {
    id: 'orders-and-shipping',
    name: 'Đơn hàng và vận chuyển',
    intro:
      'Phân biệt đơn đặt hàng với lô hàng và đọc thông báo giao hàng, mã theo dõi hoặc tình trạng đặt chờ.',
    words: ['shipment', 'order', 'tracking-number', 'backorder'],
    checks: [
      {
        id: 'backorder',
        question:
          'Thông báo ghi “The item is on backorder”. Bạn nên chờ bổ sung hàng hay tra mã của một kiện đã gửi?',
        answer:
          'Chờ bổ sung hàng. Bên bán đã nhận đặt mặt hàng và sẽ gửi sau khi có hàng.',
      },
      {
        id: 'tracking-number',
        question:
          'Bạn muốn biết kiện hàng đang ở đâu. Hãy nhập order number hay tracking number?',
        answer:
          'Tracking number. Mã này dùng để tra hành trình kiện hàng với bên vận chuyển.',
      },
    ],
  },
  {
    id: 'travel-and-transportation',
    name: 'Đi lại và du lịch',
    intro:
      'Đọc lịch trình, kiểm tra giờ khởi hành, tìm thẻ lên máy bay và tính thời gian chờ nối chuyến.',
    words: ['departure', 'boarding-pass', 'layover', 'itinerary'],
    checks: [
      {
        id: 'departure',
        question:
          'Vé ghi boarding lúc 08:10 và departure lúc 08:40. Mốc nào là giờ khởi hành?',
        answer: '08:40 là giờ khởi hành. 08:10 là lúc bắt đầu lên máy bay.',
      },
      {
        id: 'layover',
        question:
          'Bạn có hai giờ ở Seoul giữa hai chuyến bay. Từ nào chỉ quãng thời gian đó?',
        answer:
          'Layover là thời gian chờ nối chuyến. Connecting flight là chuyến bay tiếp theo.',
      },
    ],
  },
  {
    id: 'finance-and-accounting',
    name: 'Tài chính và kế toán',
    intro:
      'Đọc hóa đơn, đối chiếu biên lai, xác định số dư còn phải trả và chuẩn bị hồ sơ hoàn chi phí.',
    words: ['invoice', 'receipt', 'reimbursement', 'outstanding-balance'],
    checks: [
      {
        id: 'receipt',
        question:
          'Bạn đã trả tiền taxi và muốn nộp minh chứng cho công ty. Hãy xin invoice hay receipt?',
        answer:
          'Receipt xác nhận khoản tiền đã trả. Khi nộp yêu cầu hoàn chi phí, hãy kèm biên lai.',
      },
      {
        id: 'outstanding-balance',
        question:
          '“Outstanding balance” có luôn nghĩa là khoản tiền đã quá hạn không?',
        answer:
          'Outstanding balance là khoản còn phải trả. Overdue balance mới chỉ khoản đã quá hạn.',
      },
    ],
  },
];

const publicWords = new Map<string, PublicWord>(Object.entries(originalWords));

function starterWord(
  entry: (typeof starterWords)[keyof typeof starterWords],
): PublicWord {
  const {
    term,
    ipa,
    part,
    meaning,
    phrase,
    example,
    translation,
    source,
    level,
  } = entry;
  return {
    term,
    ipa,
    source,
    level: Object.hasOwn(levelLabel, level) ? (level as Level) : 'unrated',
    senses: [
      {
        part: partLabel(part).toLowerCase(),
        meaning,
        phrase,
        example,
        translation,
      },
    ],
  };
}

const starterEntries = Object.entries(starterWords);
const originalByTerm = new Map<string, string>(
  Object.entries(originalWords).map(([id, word]) => [word.term, id]),
);
for (const [id, entry] of starterEntries) {
  const originalId = originalByTerm.get(entry.term);
  const lesson = originalId ? publicWords.get(originalId) : undefined;
  const starter = starterWord(entry);
  if (
    originalId &&
    lesson &&
    lesson.senses.length === 1 &&
    lesson.senses[0].part === starter.senses[0].part
  ) {
    // Keep the original word ID and authored example alongside the imported starter sense.
    publicWords.set(originalId, {
      ...lesson,
      ...starter,
      ipa: lesson.ipa || starter.ipa,
      extraExample: lesson.senses[0],
    });
  } else {
    publicWords.set(id, starter);
  }
}

export function getStudyNotes(
  word: Pick<Vocabulary, 'term' | 'part_of_speech' | 'meaning_vi'>,
) {
  const id = originalByTerm.get(word.term);
  const lesson = id ? publicWords.get(id) : undefined;
  const matches = lesson?.senses.some(
    (sense) =>
      partLabel(sense.part) === partLabel(word.part_of_speech) &&
      normalizeSearch(sense.meaning) === normalizeSearch(word.meaning_vi),
  );
  if (!matches) return {};
  return {
    note: lesson?.note,
    ipa: lesson?.ipa,
    extraExample: lesson?.extraExample,
  };
}

export const publicTopics: readonly PublicTopic[] = topicDefinitions.map(
  (topic) => ({
    ...topic,
    words: [
      ...topic.words,
      ...starterEntries
        .filter(
          ([id, word]) =>
            publicWords.has(id) &&
            word.topic.replace(' & ', ' và ') === topic.name,
        )
        .map(([id]) => id),
    ],
  }),
);

export const publicWordIds = [
  ...new Set(publicTopics.flatMap(({ words }) => words)),
];

export function getPublicWord(id: string): PublicWord | undefined {
  return publicWords.get(id);
}

export function findPublicWordTopic(id: string) {
  return publicTopics.find(({ words }) =>
    words.some((wordId) => wordId === id),
  );
}

export function publicTopicHref(id: string) {
  return `${appRoutes.publicTopics}/${id}`;
}

export function publicWordHref(id: string) {
  return `${appRoutes.publicWords}/${id}`;
}

export function listPublicWords(topic?: PublicTopic, query = '') {
  const q = normalizeSearch(query);
  const shortGlobalQuery = !topic && q && Array.from(q).length < 3;
  return (topic ? [topic] : publicTopics).flatMap(({ words, name }) =>
    words.flatMap((id) => {
      const word = getPublicWord(id);
      if (!word) return [];
      if (shortGlobalQuery && !normalizeSearch(word.term).startsWith(q))
        return [];
      const sense =
        word.senses.find(({ meaning }) => normalizeSearch(meaning) === q) ??
        (matchesSearch(q, word.term)
          ? word.senses[0]
          : word.senses.find(({ meaning }) => matchesSearch(q, meaning)));
      if (!sense) return [];
      const tile: VocabularyTile = {
        id,
        href: publicWordHref(id),
        term: word.term,
        part: sense.part,
        partLanguage: locales.vietnamese,
        meaning: sense.meaning,
      };
      return [{ tile, topic: name }];
    }),
  );
}

export function searchPublicWords(
  query = '',
  topic?: PublicTopic,
): VocabularyTile[] {
  const matches = listPublicWords(topic, query);
  const q = normalizeSearch(query);
  if (!topic || q) {
    const rank = ({ tile }: (typeof matches)[number]) =>
      q ? searchRank(q, tile.term, tile.meaning) : 0;
    matches.sort((a, b) => {
      return (
        rank(a) - rank(b) ||
        a.tile.term.localeCompare(b.tile.term, locales.english) ||
        a.tile.id.localeCompare(b.tile.id)
      );
    });
  }
  return matches.map(({ topic: name, tile }) =>
    topic ? tile : { ...tile, tags: [{ label: name }] },
  );
}

export function listPublicFolders(): CabinetTopic[] {
  return publicTopics.map(({ id, name, words }) => ({
    id,
    name,
    href: publicTopicHref(id),
    count: words.length,
    terms: words
      .slice(0, 3)
      .flatMap((wordId) => getPublicWord(wordId)?.term ?? []),
  }));
}
