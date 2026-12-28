export interface PhrasalVerbItem {
  id: number;
  root: string;
  word: string;
  ipa: string;
  mean: string;
  tip: string;
}

export interface UnitVocabItem {
  id: number;
  unit: number;
  word: string;
  ipa: string;
  mean: string;
}

export interface ExtendedVocabItem {
  id: number;
  tbl: number;
  word: string;
  pos: 'NP' | 'VP' | 'Phr.V' | 'Idm' | 'n';
  ipa: string;
  mean: string;
}

export const PHRASAL_VERBS: PhrasalVerbItem[] = [
  { id: 1, root: 'COME', word: 'come across', ipa: '/kʌm əˈkrɒs/', mean: 'tình cờ gặp / thấy', tip: 'Across (băng qua) → đi ngang qua tình cờ gặp.' },
  { id: 2, root: 'COME', word: 'come up with', ipa: '/kʌm ʌp wɪð/', mean: 'nghĩ ra (ý tưởng, giải pháp)', tip: 'Up → nảy ra ý tưởng trong đầu.' },
  { id: 3, root: 'PUT', word: 'put off', ipa: '/pʊt ɒf/', mean: 'trì hoãn (= delay)', tip: 'Off (dời đi) → dời lịch = trì hoãn.' },
  { id: 4, root: 'PUT', word: 'put out', ipa: '/pʊt aʊt/', mean: 'dập tắt (lửa)', tip: 'Out (tắt hết) → dập tắt lửa.' },
  { id: 5, root: 'PUT', word: 'put up with', ipa: '/pʊt ʌp wɪð/', mean: 'chịu đựng', tip: "Cụm 3 từ 'put up with' = nhẫn nhịn, chịu đựng." },
  { id: 6, root: 'TAKE', word: 'take part in', ipa: '/teɪk pɑːt ɪn/', mean: 'tham gia (= join)', tip: 'Part (một phần) → góp phần vào = tham gia.' },
  { id: 7, root: 'TAKE', word: 'take off', ipa: '/teɪk ɒf/', mean: 'cất cánh / cởi ra', tip: 'Off (rời khỏi) → máy bay rời đất / cởi áo.' },
  { id: 8, root: 'TAKE', word: 'take after', ipa: '/teɪk ˈɑːf.tə/', mean: 'giống ai (bố, mẹ)', tip: 'After (theo sau) → sinh sau và giống bố/mẹ.' },
  { id: 9, root: 'MAKE', word: 'make up', ipa: '/meɪk ʌp/', mean: 'bịa chuyện / làm hòa / trang điểm', tip: 'Quen nhất là trang điểm, thêm bịa chuyện & làm hòa.' },
  { id: 10, root: 'MAKE', word: 'make up for', ipa: '/meɪk ʌp fɔː/', mean: 'bù đắp', tip: "Có 'for' (cho) → làm bù cho = bù đắp." },
  { id: 11, root: 'GET', word: 'get over', ipa: '/ɡet ˈəʊ.və/', mean: 'vượt qua (bệnh tật, khó khăn)', tip: 'Over (qua khỏi) → vượt qua bệnh/khó khăn.' },
  { id: 12, root: 'GET', word: 'get along with', ipa: '/ɡet əˈlɒŋ wɪð/', mean: 'hòa thuận với', tip: 'Along with (đi cùng nhau) → hòa thuận.' },
  { id: 13, root: 'GET', word: 'get rid of', ipa: '/ɡet rɪd əv/', mean: 'loại bỏ', tip: 'Rid (dọn sạch) → loại bỏ thói quen xấu.' },
  { id: 14, root: 'PAY', word: 'pay back', ipa: '/peɪ bæk/', mean: 'trả lại tiền', tip: 'Pay (trả) + back (lại) = trả lại tiền.' },
  { id: 15, root: 'PAY', word: 'pay off', ipa: '/peɪ ɒf/', mean: 'thành công, có kết quả tốt', tip: 'Bỏ công sức ra và thu về kết quả tốt.' },
  { id: 16, root: 'ASK', word: 'ask for', ipa: '/ɑːsk fɔː/', mean: 'xin, yêu cầu', tip: 'Ask + for = hỏi xin, yêu cầu.' },
  { id: 17, root: 'TURN', word: 'turn up', ipa: '/tɜːn ʌp/', mean: 'xuất hiện / vặn to', tip: 'Up (lên) → vặn to lên / hiện diện.' },
  { id: 18, root: 'TURN', word: 'turn down', ipa: '/tɜːn daʊn/', mean: 'từ chối / vặn nhỏ', tip: 'Down (xuống) → vặn nhỏ / gạt từ chối.' },
  { id: 19, root: 'TURN', word: 'turn into', ipa: '/tɜːn ˈɪn.tuː/', mean: 'biến thành', tip: 'Into (thành) → chuyển hóa, biến thành.' },
  { id: 20, root: 'LOOK', word: 'look after', ipa: '/lʊk ˈɑːf.tə/', mean: 'chăm sóc (= take care of)', tip: 'Trông chừng, chăm sóc ai đó.' },
  { id: 21, root: 'LOOK', word: 'look up', ipa: '/lʊk ʌp/', mean: 'tra cứu (từ điển)', tip: 'Tra từ mới trong từ điển.' },
  { id: 22, root: 'LOOK', word: 'look forward to + V-ing', ipa: '/lʊk ˈfɔː.wəd tuː/', mean: 'mong chờ', tip: "QUAN TRỌNG: Sau 'look forward to' luôn + V-ing!" },
];

const UNIT10_RAW: [number, string, string, string][] = [
  // Unit 1
  [1, 'life expectancy', '/ˈlaɪf ɪkˌspektənsi/', 'tuổi thọ trung bình'],
  [1, 'balanced diet', '/ˌbælənst ˈdaɪət/', 'chế độ ăn cân bằng'],
  [1, 'work out', '/ˌwɜːk ˈaʊt/', 'tập thể dục'],
  [1, 'nutrient', '/ˈnjuːtriənt/', 'chất dinh dưỡng'],
  [1, 'muscle', '/ˈmʌsl/', 'cơ bắp'],
  [1, 'strength', '/streŋθ/', 'sức mạnh'],
  [1, 'germ', '/dʒɜːm/', 'mầm bệnh'],
  [1, 'infection', '/ɪnˈfekʃn/', 'sự nhiễm trùng'],
  [1, 'treatment', '/ˈtriːtmənt/', 'việc điều trị'],
  [1, 'stay healthy', '/ˌsteɪ ˈhelθi/', 'giữ sức khỏe'],
  // Unit 2
  [2, 'generation', '/ˌdʒenəˈreɪʃn/', 'thế hệ'],
  [2, 'conflict', '/ˈkɒnflɪkt/', 'xung đột'],
  [2, 'argument', '/ˈɑːɡjumənt/', 'cuộc tranh cãi'],
  [2, 'nuclear family', '/ˌnjuːkliə ˈfæməli/', 'gia đình hạt nhân'],
  [2, 'extended family', '/ɪkˌstendɪd ˈfæməli/', 'gia đình nhiều thế hệ'],
  [2, 'curfew', '/ˈkɜːfjuː/', 'giờ giới nghiêm'],
  [2, 'screen time', '/ˈskriːn taɪm/', 'thời gian dùng màn hình'],
  [2, 'value', '/ˈvæljuː/', 'giá trị'],
  [2, 'open-minded', '/ˌəʊpən ˈmaɪndɪd/', 'cởi mở'],
  [2, 'respect', '/rɪˈspekt/', 'tôn trọng'],
  // Unit 3
  [3, 'smart city', '/ˌsmɑːt ˈsɪti/', 'thành phố thông minh'],
  [3, 'infrastructure', '/ˈɪnfrəstrʌktʃə/', 'cơ sở hạ tầng'],
  [3, 'sustainable', '/səˈsteɪnəbl/', 'bền vững'],
  [3, 'pedestrian', '/pəˈdestriən/', 'người đi bộ'],
  [3, 'skyscraper', '/ˈskaɪskreɪpə/', 'nhà chọc trời'],
  [3, 'renewable energy', '/rɪˌnjuːəbl ˈenədʒi/', 'năng lượng tái tạo'],
  [3, 'sensor', '/ˈsensə/', 'cảm biến'],
  [3, 'traffic jam', '/ˈtræfɪk dʒæm/', 'tắc đường'],
  [3, 'liveable', '/ˈlɪvəbl/', 'đáng sống'],
  [3, 'urban planner', '/ˌɜːbən ˈplænə/', 'nhà quy hoạch đô thị'],
  // Unit 4
  [4, 'association', '/əˌsəʊsiˈeɪʃn/', 'hiệp hội'],
  [4, 'member state', '/ˌmembə ˈsteɪt/', 'quốc gia thành viên'],
  [4, 'cooperation', '/kəʊˌɒpəˈreɪʃn/', 'sự hợp tác'],
  [4, 'stability', '/stəˈbɪləti/', 'sự ổn định'],
  [4, 'solidarity', '/ˌsɒlɪˈdærəti/', 'tình đoàn kết'],
  [4, 'delegate', '/ˈdelɪɡət/', 'đại biểu'],
  [4, 'volunteer', '/ˌvɒlənˈtɪə/', 'tình nguyện viên'],
  [4, 'exchange programme', '/ɪksˈtʃeɪndʒ ˌprəʊɡræm/', 'chương trình trao đổi'],
  [4, 'leadership skills', '/ˈliːdəʃɪp skɪlz/', 'kỹ năng lãnh đạo'],
  [4, 'promote', '/prəˈməʊt/', 'thúc đẩy'],
  // Unit 5
  [5, 'global warming', '/ˌɡləʊbl ˈwɔːmɪŋ/', 'sự nóng lên toàn cầu'],
  [5, 'greenhouse gas', '/ˌɡriːnhaʊs ˈɡæs/', 'khí nhà kính'],
  [5, 'emission', '/ɪˈmɪʃn/', 'khí thải'],
  [5, 'fossil fuel', '/ˈfɒsl fjuːəl/', 'nhiên liệu hóa thạch'],
  [5, 'deforestation', '/ˌdiːˌfɒrɪˈsteɪʃn/', 'nạn phá rừng'],
  [5, 'carbon footprint', '/ˌkɑːbən ˈfʊtprɪnt/', 'dấu chân carbon'],
  [5, 'flood', '/flʌd/', 'lũ lụt'],
  [5, 'drought', '/draʊt/', 'hạn hán'],
  [5, 'release', '/rɪˈliːs/', 'thải ra'],
  [5, 'reduce', '/rɪˈdjuːs/', 'giảm'],
  // Unit 6
  [6, 'heritage', '/ˈherɪtɪdʒ/', 'di sản'],
  [6, 'preserve', '/prɪˈzɜːv/', 'gìn giữ'],
  [6, 'restore', '/rɪˈstɔː/', 'phục dựng, trùng tu'],
  [6, 'ancient', '/ˈeɪnʃənt/', 'cổ xưa'],
  [6, 'monument', '/ˈmɒnjumənt/', 'công trình tưởng niệm'],
  [6, 'citadel', '/ˈsɪtədəl/', 'thành cổ'],
  [6, 'folk song', '/ˈfəʊk sɒŋ/', 'dân ca'],
  [6, 'craft village', '/ˈkrɑːft ˌvɪlɪdʒ/', 'làng nghề'],
  [6, 'landscape', '/ˈlændskeɪp/', 'cảnh quan'],
  [6, 'damage', '/ˈdæmɪdʒ/', 'làm hư hại'],
  // Unit 7
  [7, 'higher education', '/ˌhaɪər edʒuˈkeɪʃn/', 'giáo dục đại học'],
  [7, 'vocational training', '/vəʊˌkeɪʃənl ˈtreɪnɪŋ/', 'đào tạo nghề'],
  [7, 'apprenticeship', '/əˈprentɪʃɪp/', 'học việc'],
  [7, 'school-leaver', '/ˌskuːl ˈliːvə/', 'học sinh tốt nghiệp'],
  [7, 'entrance exam', '/ˈentrəns ɪɡˌzæm/', 'kỳ thi đầu vào'],
  [7, 'qualification', '/ˌkwɒlɪfɪˈkeɪʃn/', 'bằng cấp, chứng chỉ'],
  [7, "bachelor's degree", '/ˌbætʃələz dɪˈɡriː/', 'bằng cử nhân'],
  [7, 'tuition fee', '/tjuˈɪʃn fiː/', 'học phí'],
  [7, 'scholarship', '/ˈskɒləʃɪp/', 'học bổng'],
  [7, 'career', '/kəˈrɪə/', 'nghề nghiệp'],
  // Unit 8
  [8, 'independent', '/ˌɪndɪˈpendənt/', 'tự lập'],
  [8, 'life skill', '/ˈlaɪf skɪl/', 'kỹ năng sống'],
  [8, 'time management', '/ˈtaɪm ˌmænɪdʒmənt/', 'quản lý thời gian'],
  [8, 'decision-making', '/dɪˈsɪʒn ˌmeɪkɪŋ/', 'ra quyết định'],
  [8, 'confidence', '/ˈkɒnfɪdəns/', 'sự tự tin'],
  [8, 'responsibility', '/rɪˌspɒnsəˈbɪləti/', 'trách nhiệm'],
  [8, 'budget', '/ˈbʌdʒɪt/', 'ngân sách'],
  [8, 'chore', '/tʃɔː/', 'việc nhà'],
  [8, 'deadline', '/ˈdedlaɪn/', 'hạn chót'],
  [8, 'self-study', '/ˌself ˈstʌdi/', 'tự học'],
  // Unit 9
  [9, 'social issue', '/ˌsəʊʃl ˈɪʃuː/', 'vấn đề xã hội'],
  [9, 'poverty', '/ˈpɒvəti/', 'nghèo đói'],
  [9, 'peer pressure', '/ˈpɪə ˌpreʃə/', 'áp lực đồng trang lứa'],
  [9, 'bullying', '/ˈbʊliɪŋ/', 'bắt nạt'],
  [9, 'cyberbullying', '/ˈsaɪbəbʊliɪŋ/', 'bắt nạt trên mạng'],
  [9, 'overpopulation', '/ˌəʊvəˌpɒpjuˈleɪʃn/', 'quá tải dân số'],
  [9, 'awareness', '/əˈweənəs/', 'nhận thức'],
  [9, 'campaign', '/kæmˈpeɪn/', 'chiến dịch'],
  [9, 'victim', '/ˈvɪktɪm/', 'người bị hại'],
  [9, 'support', '/səˈpɔːt/', 'hỗ trợ'],
  // Unit 10
  [10, 'ecosystem', '/ˈiːkəʊsɪstəm/', 'hệ sinh thái'],
  [10, 'biodiversity', '/ˌbaɪəʊdaɪˈvɜːsəti/', 'đa dạng sinh học'],
  [10, 'habitat', '/ˈhæbɪtæt/', 'môi trường sống'],
  [10, 'species', '/ˈspiːʃiːz/', 'loài'],
  [10, 'wildlife', '/ˈwaɪldlaɪf/', 'động vật hoang dã'],
  [10, 'food chain', '/ˈfuːd tʃeɪn/', 'chuỗi thức ăn'],
  [10, 'national park', '/ˌnæʃnəl ˈpɑːk/', 'vườn quốc gia'],
  [10, 'endangered', '/ɪnˈdeɪndʒəd/', 'bị đe dọa'],
  [10, 'conservation', '/ˌkɒnsəˈveɪʃn/', 'sự bảo tồn'],
  [10, 'mangrove forest', '/ˈmæŋɡrəʊv ˌfɒrɪst/', 'rừng ngập mặn'],
];

export const UNIT10_VOCAB: UnitVocabItem[] = UNIT10_RAW.map(([unit, word, ipa, mean], i) => ({
  id: i + 1,
  unit,
  word,
  ipa,
  mean,
}));

export const TEN_TABLES_META: Record<number, string> = {
  1: 'Bảng 1: Ngoại giao & Chính trị',
  2: 'Bảng 2: Kinh tế, Công nghệ & Xã hội',
  3: 'Bảng 3: Khí thải & Biến đổi khí hậu',
  4: 'Bảng 4: Sinh thái & Năng lượng bền vững',
  5: 'Bảng 5: Di sản Văn hóa & Truyền thống',
  6: 'Bảng 6: Di tích Lịch sử & Du lịch',
  7: 'Bảng 7: Phrasal Verbs & Cụm ĐT Ngoại giao',
  8: 'Bảng 8: Cụm ĐT Môi trường & Khí hậu',
  9: 'Bảng 9: Cụm ĐT & Thành ngữ Di sản',
  10: 'Bảng 10: Thành ngữ Hợp tác & Đời sống',
};

const TEN_TABLES_RAW: [number, string, ExtendedVocabItem['pos'], string, string][] = [
  // Bảng 1 (12)
  [1, 'political stability', 'NP', '/pəˈlɪt.ɪ.kəl stəˈbɪl.ə.ti/', 'sự ổn định chính trị'],
  [1, 'diplomatic relations', 'NP', '/ˌdɪp.ləˈmæt.ɪk rɪˈleɪ.ʃənz/', 'quan hệ ngoại giao'],
  [1, 'international reputation', 'NP', '/ˌɪn.təˈnæʃ.ə.nəl ˌrep.juˈteɪ.ʃən/', 'danh tiếng quốc tế'],
  [1, 'constructive dialogue', 'NP', '/kənˈstrʌk.tɪv ˈdaɪ.ə.lɒɡ/', 'đối thoại mang tính xây dựng'],
  [1, 'global influence', 'NP', '/ˈɡləʊ.bəl ˈɪn.flu.əns/', 'tầm ảnh hưởng toàn cầu'],
  [1, 'shared objectives', 'NP', '/ʃeəd əbˈdʒek.tɪvz/', 'các mục tiêu chung'],
  [1, 'regional cooperation', 'NP', '/ˈriː.dʒə.nəl kəʊˌɒp.əˈreɪ.ʃən/', 'hợp tác khu vực'],
  [1, 'bilateral ties', 'NP', '/ˌbaɪˈlæt.ər.əl taɪz/', 'quan hệ song phương'],
  [1, 'national interests', 'NP', '/ˈnæʃ.ə.nəl ˈɪn.trəsts/', 'lợi ích quốc gia'],
  [1, 'peacekeeping efforts', 'NP', '/ˈpiːsˌkiː.pɪŋ ˈef.əts/', 'những nỗ lực gìn giữ hòa bình'],
  [1, 'strategic partnership', 'NP', '/strəˈtiː.dʒɪk ˈpɑːt.nə.ʃɪp/', 'quan hệ đối tác chiến lược'],
  [1, 'concerted effort', 'NP', '/kənˈsɜː.tɪd ˈef.ət/', 'nỗ lực phối hợp, đồng bộ'],
  // Bảng 2 (12)
  [2, 'economic integration', 'NP', '/ˌiː.kəˈnɒm.ɪk ˌɪn.tɪˈɡreɪ.ʃən/', 'hội nhập kinh tế'],
  [2, 'regional prosperity', 'NP', '/ˈriː.dʒə.nəl prɒsˈper.ə.ti/', 'sự thịnh vượng khu vực'],
  [2, 'regional connectivity', 'NP', '/ˈriː.dʒə.nəl ˌkɒn.ekˈtɪv.ə.ti/', 'sự kết nối khu vực'],
  [2, 'trade partnerships', 'NP', '/treɪd ˈpɑːt.nə.ʃɪps/', 'quan hệ đối tác thương mại'],
  [2, 'foreign investment', 'NP', '/ˈfɒr.ən ɪnˈvest.mənt/', 'đầu tư nước ngoài'],
  [2, 'significant breakthrough', 'NP', '/sɪɡˈnɪf.ɪ.kənt ˈbreɪk.θruː/', 'bước đột phá đáng kể'],
  [2, 'technological innovation', 'NP', '/ˌtek.nəˈlɒdʒ.ɪ.kəl ˌɪn.əˈveɪ.ʃən/', 'đổi mới công nghệ'],
  [2, 'academic exchange', 'NP', '/ˌæk.əˈdem.ɪk ɪksˈtʃeɪndʒ/', 'trao đổi học thuật'],
  [2, 'digital divide', 'NP', '/ˈdɪdʒ.ɪ.təl dɪˈvaɪd/', 'khoảng cách số'],
  [2, 'mutual understanding', 'NP', '/ˈmjuː.tʃu.əl ˌʌn.dəˈstæn.dɪŋ/', 'sự hiểu biết lẫn nhau'],
  [2, 'social cohesion', 'NP', '/ˈsəʊ.ʃəl kəʊˈhiː.ʒən/', 'sự gắn kết xã hội'],
  [2, 'future generations', 'NP', '/ˈfjuː.tʃə ˌdʒen.əˈreɪ.ʃənz/', 'các thế hệ tương lai'],
  // Bảng 3 (12)
  [3, 'greenhouse gas emissions', 'NP', '/ˈɡriːn.haʊs ɡæs ɪˈmɪʃ.ənz/', 'khí thải nhà kính'],
  [3, 'fossil fuels', 'NP', '/ˈfɒs.əl fjʊəlz/', 'nhiên liệu hóa thạch'],
  [3, 'greenhouse effect', 'NP', '/ˈɡriːn.haʊs ɪˈfekt/', 'hiệu ứng nhà kính'],
  [3, 'deforestation', 'n', '/diːˌfɒr.ɪˈsteɪ.ʃən/', 'nạn phá rừng'],
  [3, 'carbon emissions', 'NP', '/ˈkɑː.bən ɪˈmɪʃ.ənz/', 'lượng khí thải carbon'],
  [3, 'environmental degradation', 'NP', '/ɪnˌvaɪ.rənˈmen.təl ˌdeɡ.rəˈdeɪ.ʃən/', 'sự suy thoái môi trường'],
  [3, 'methane', 'n', '/ˈmiː.θeɪn/', 'khí mê-tan'],
  [3, 'toxic waste', 'NP', '/ˈtɒk.sɪk weɪst/', 'chất thải độc hại'],
  [3, 'coal-fired power plants', 'NP', '/ˈkəʊlˌfaɪəd ˈpaʊə plɑːnts/', 'nhà máy điện chạy bằng than'],
  [3, 'tipping point', 'NP', '/ˈtɪp.ɪŋ pɔɪnt/', 'điểm tới hạn'],
  [3, 'single-use plastics', 'NP', '/ˌsɪŋ.ɡəlˈjuːs ˈplæs.tɪks/', 'nhựa dùng một lần'],
  [3, 'net-zero emissions', 'NP', '/ˌnetˈzɪə.rəʊ ɪˈmɪʃ.ənz/', 'mức phát thải ròng bằng không'],
  // Bảng 4 (12)
  [4, 'renewable energy sources', 'NP', '/rɪˈnjuː.ə.bəl ˈen.ə.dʒi ˈsɔː.sɪz/', 'các nguồn năng lượng tái tạo'],
  [4, 'extreme weather events', 'NP', '/ɪkˈstriːm ˈweð.ər ɪˈvents/', 'các hiện tượng thời tiết cực đoan'],
  [4, 'endangered species', 'NP', '/ɪnˈdeɪn.dʒəd ˈspiː.ʃiːz/', 'các loài có nguy cơ tuyệt chủng'],
  [4, 'natural habitats', 'NP', '/ˈnætʃ.ər.əl ˈhæb.ɪ.tæts/', 'môi trường sống tự nhiên'],
  [4, 'food security', 'NP', '/fuːd sɪˈkjʊə.rə.ti/', 'an ninh lương thực'],
  [4, 'sustainable development', 'NP', '/səˈsteɪ.nə.bəl dɪˈvel.əp.mənt/', 'phát triển bền vững'],
  [4, 'biodiversity loss', 'NP', '/ˌbaɪ.əʊ.daɪˈvɜː.sə.ti lɒs/', 'sự suy giảm đa dạng sinh học'],
  [4, 'carbon neutrality', 'NP', '/ˈkɑː.bən njuːˈtræl.ə.ti/', 'trạng thái trung hòa carbon'],
  [4, 'low-carbon economy', 'NP', '/ˌləʊˈkɑː.bən ɪˈkɒn.ə.mi/', 'nền kinh tế carbon thấp'],
  [4, 'low-lying islands', 'NP', '/ˌləʊˈlaɪ.ɪŋ ˈaɪ.ləndz/', 'các hòn đảo có địa hình thấp'],
  [4, 'energy-efficient appliances', 'NP', '/ˈen.ə.dʒi ɪˈfɪʃ.ənt əˈplaɪ.ən.sɪz/', 'thiết bị tiết kiệm năng lượng'],
  [4, 'circular economy', 'NP', '/ˌsɜː.kjə.lər ɪˈkɒn.ə.mi/', 'nền kinh tế tuần hoàn'],
  // Bảng 5 (12)
  [5, 'cultural diversity', 'NP', '/ˈkʌl.tʃər.əl daɪˈvɜː.sə.ti/', 'sự đa dạng văn hóa'],
  [5, 'cultural identity', 'NP', '/ˈkʌl.tʃər.əl aɪˈden.tə.ti/', 'bản sắc văn hóa'],
  [5, 'cultural awareness', 'NP', '/ˈkʌl.tʃər.əl əˈweə.nəs/', 'nhận thức về văn hóa'],
  [5, 'cultural heritage', 'NP', '/ˈkʌl.tʃər.əl ˈher.ɪ.tɪdʒ/', 'di sản văn hóa'],
  [5, 'traditional handicrafts', 'NP', '/trəˈdɪʃ.ə.nəl ˈhæn.di.krɑːfts/', 'nghề thủ công truyền thống'],
  [5, 'skilled artisans', 'NP', '/skɪld ˌɑː.tɪˈzænz/', 'những nghệ nhân lành nghề'],
  [5, 'intangible cultural heritage', 'NP', '/ɪnˈtæn.dʒə.bəl ˈkʌl.tʃər.əl ˈher.ɪ.tɪdʒ/', 'di sản văn hóa phi vật thể'],
  [5, 'performing arts', 'NP', '/pəˈfɔː.mɪŋ ɑːts/', 'nghệ thuật biểu diễn'],
  [5, 'oral traditions', 'NP', '/ˈɔː.rəl trəˈdɪʃ.ənz/', 'truyền thống truyền miệng'],
  [5, 'heritage conservation', 'NP', '/ˈher.ɪ.tɪdʒ ˌkɒn.səˈveɪ.ʃən/', 'bảo tồn di sản'],
  [5, 'cultural treasure trove', 'NP', '/ˈkʌl.tʃər.əl ˈtreʒ.ə trəʊv/', 'kho tàng văn hóa quý giá'],
  [5, 'traditional craft villages', 'NP', '/trəˈdɪʃ.ə.nəl krɑːft ˈvɪl.ɪ.dʒɪz/', 'các làng nghề truyền thống'],
  // Bảng 6 (12)
  [6, 'historical monuments', 'NP', '/hɪˈstɒr.ɪ.kəl ˈmɒn.ju.mənts/', 'các di tích lịch sử'],
  [6, 'historical artefacts', 'NP', '/hɪˈstɒr.ɪ.kəl ˈɑː.tɪ.fækts/', 'hiện vật lịch sử'],
  [6, 'architectural features', 'NP', '/ˌɑː.kɪˈtek.tʃər.əl ˈfiː.tʃəz/', 'các đặc điểm kiến trúc'],
  [6, 'ancient citadel', 'NP', '/ˈeɪn.ʃənt ˈsɪt.ə.dəl/', 'thành cổ'],
  [6, 'archaeological discovery', 'NP', '/ˌɑː.ki.əˈlɒdʒ.ɪ.kəl dɪˈskʌv.ər.i/', 'phát hiện khảo cổ học'],
  [6, 'ancient civilisation', 'NP', '/ˈeɪn.ʃənt ˌsɪv.ə.laɪˈzeɪ.ʃən/', 'nền văn minh cổ đại'],
  [6, 'heritage tourism', 'NP', '/ˈher.ɪ.tɪdʒ ˈtʊə.rɪ.zəm/', 'du lịch di sản'],
  [6, 'former glory', 'NP', '/ˈfɔː.mə ˈɡlɔː.ri/', 'vẻ huy hoàng trước đây'],
  [6, 'architectural authenticity', 'NP', '/ˌɑː.kɪˈtek.tʃər.əl ˌɔː.θenˈtɪs.ə.ti/', 'tính nguyên bản của kiến trúc'],
  [6, 'tourist overcrowding', 'NP', '/ˈtʊə.rɪst ˌəʊ.vəˈkraʊ.dɪŋ/', 'tình trạng quá tải khách du lịch'],
  [6, 'UNESCO World Heritage Site', 'NP', '/juːˈnes.kəʊ wɜːld ˈher.ɪ.tɪdʒ saɪt/', 'Di sản Thế giới UNESCO'],
  [6, 'a relic of the past', 'NP', '/ə ˈrel.ɪk əv ðə pɑːst/', 'tàn tích, dấu tích của quá khứ'],
  // Bảng 7 (12)
  [7, 'bring about', 'Phr.V', '/brɪŋ əˈbaʊt/', 'gây ra, mang lại'],
  [7, 'look into', 'Phr.V', '/lʊk ˈɪn.tuː/', 'điều tra, xem xét'],
  [7, 'put aside', 'Phr.V', '/pʊt əˈsaɪd/', 'gác lại, tạm bỏ qua'],
  [7, 'take over', 'Phr.V', '/teɪk ˈəʊ.və/', 'tiếp quản'],
  [7, 'pool resources', 'VP', '/puːl rɪˈzɔː.sɪz/', 'tập hợp, đóng góp chung nguồn lực'],
  [7, 'foster mutual understanding', 'VP', '/ˈfɒs.tə ˈmjuː.tʃu.əl ˌʌn.dəˈstæn.dɪŋ/', 'thúc đẩy sự hiểu biết lẫn nhau'],
  [7, 'achieve consensus', 'VP', '/əˈtʃiːv kənˈsen.səs/', 'đạt được sự đồng thuận'],
  [7, 'raise public awareness', 'VP', '/reɪz ˈpʌb.lɪk əˈweə.nəs/', 'nâng cao nhận thức cộng đồng'],
  [7, 'strengthen economic ties', 'VP', '/ˈstreŋ.θən ˌiː.kəˈnɒm.ɪk taɪz/', 'củng cố quan hệ kinh tế'],
  [7, 'break off diplomatic relations', 'VP', '/breɪk ɒf ˌdɪp.ləˈmæt.ɪk rɪˈleɪ.ʃənz/', 'cắt đứt quan hệ ngoại giao'],
  [7, 'settle disputes peacefully', 'VP', '/ˈset.əl dɪˈspjuːts ˈpiːs.fəl.i/', 'giải quyết tranh chấp hòa bình'],
  [7, 'remove trade barriers', 'VP', '/rɪˈmuːv treɪd ˈbær.i.əz/', 'xóa bỏ rào cản thương mại'],
  // Bảng 8 (12)
  [8, 'cut down on energy consumption', 'VP', '/kʌt daʊn ɒn ˈen.ə.dʒi kənˈsʌmp.ʃən/', 'cắt giảm tiêu thụ năng lượng'],
  [8, 'cope with consequences', 'VP', '/kəʊp wɪð ˈkɒn.sɪ.kwən.sɪz/', 'đối phó với hậu quả'],
  [8, 'phase out coal-fired power plants', 'VP', '/feɪz aʊt ˈkəʊlˌfaɪəd ˈpaʊə plɑːnts/', 'loại bỏ dần nhà máy điện than'],
  [8, 'make a substantial difference', 'VP', '/meɪk ə səbˈstæn.ʃəl ˈdɪf.ər.əns/', 'tạo ra sự khác biệt đáng kể'],
  [8, 'take immediate action', 'VP', '/teɪk ɪˈmiː.di.ət ˈæk.ʃən/', 'hành động ngay lập tức'],
  [8, 'absorb carbon dioxide', 'VP', '/əbˈzɔːb ˌkɑː.bən daɪˈɒk.saɪd/', 'hấp thụ khí carbon dioxide'],
  [8, 'switch to renewable energy', 'VP', '/swɪtʃ tuː rɪˈnjuː.ə.bəl ˈen.ə.dʒi/', 'chuyển sang năng lượng tái tạo'],
  [8, 'mitigate climate change', 'VP', '/ˈmɪt.ɪ.ɡeɪt ˈklaɪ.mət tʃeɪndʒ/', 'giảm nhẹ biến đổi khí hậu'],
  [8, 'exacerbate environmental degradation', 'VP', '/ɪɡˈzæs.ə.beɪt ɪnˌvaɪ.rənˈmen.təl ˌdeɡ.rəˈdeɪ.ʃən/', 'làm trầm trọng thêm suy thoái môi trường'],
  [8, 'take into account', 'VP', '/teɪk ˈɪn.tuː əˈkaʊnt/', 'tính đến, cân nhắc'],
  [8, 'pose a significant threat', 'VP', '/pəʊz ə sɪɡˈnɪf.ɪ.kənt θret/', 'gây ra mối đe dọa đáng kể'],
  [8, 'curb illegal deforestation', 'VP', '/kɜːb ɪˈliː.ɡəl diːˌfɒr.ɪˈsteɪ.ʃən/', 'kiềm chế nạn phá rừng trái phép'],
  // Bảng 9 (12)
  [9, 'restore historical buildings', 'VP', '/rɪˈstɔː hɪˈstɒr.ɪ.kəl ˈbɪl.dɪŋz/', 'khôi phục các công trình lịch sử'],
  [9, 'pass down traditions', 'VP', '/pɑːs daʊn trəˈdɪʃ.ənz/', 'truyền lại các truyền thống'],
  [9, 'fall into disrepair', 'VP', '/fɔːl ˈɪn.tuː ˌdɪs.rɪˈpeə/', 'rơi vào tình trạng xuống cấp'],
  [9, 'shed light on', 'Idm', '/ʃed laɪt ɒn/', 'làm sáng tỏ'],
  [9, 'keep a tradition alive', 'VP', '/kiːp ə trəˈdɪʃ.ən əˈlaɪv/', 'duy trì một truyền thống'],
  [9, 'take pride in', 'VP', '/teɪk praɪd ɪn/', 'tự hào về'],
  [9, 'originate from', 'Phr.V', '/əˈrɪdʒ.ɪ.neɪt frɒm/', 'bắt nguồn từ'],
  [9, 'go down in history', 'Idm', '/ɡəʊ daʊn ɪn ˈhɪs.tər.i/', 'đi vào lịch sử'],
  [9, 'stand the test of time', 'Idm', '/stænd ðə test əv taɪm/', 'trường tồn với thời gian'],
  [9, 'a blast from the past', 'Idm', '/ə blɑːst frɒm ðə pɑːst/', 'điều gợi nhớ về quá khứ'],
  [9, "lose touch with one's roots", 'Idm', '/luːz tʌtʃ wɪð wʌnz ruːts/', 'mất liên hệ với cội nguồn'],
  [9, 'bring history to life', 'Idm', '/brɪŋ ˈhɪs.tər.i tuː laɪf/', 'làm cho lịch sử trở nên sống động'],
  // Bảng 10 (12)
  [10, "broaden one's horizons", 'Idm', '/ˈbrɔː.dən wʌnz həˈraɪ.zənz/', 'mở rộng tầm hiểu biết'],
  [10, 'a melting pot of cultures', 'Idm', '/ə ˈmel.tɪŋ pɒt əv ˈkʌl.tʃəz/', 'nơi hội tụ nhiều nền văn hóa'],
  [10, 'bridge the gap', 'Idm', '/brɪdʒ ðə ɡæp/', 'thu hẹp khoảng cách'],
  [10, 'a level playing field', 'Idm', '/ə ˈlev.əl ˈpleɪ.ɪŋ fiːld/', 'một sân chơi bình đẳng'],
  [10, 'go green', 'Idm', '/ɡəʊ ɡriːn/', 'sống thân thiện với môi trường'],
  [10, 'the tip of the iceberg', 'Idm', '/ðə tɪp əv ði ˈaɪs.bɜːɡ/', 'phần nổi của tảng băng chìm'],
  [10, 'a double-edged sword', 'Idm', '/ə ˌdʌb.əl.edʒd ˈsɔːd/', 'con dao hai lưỡi'],
  [10, 'a win-win situation', 'Idm', '/ə ˌwɪnˈwɪn ˌsɪtʃ.uˈeɪ.ʃən/', 'tình huống đôi bên cùng có lợi'],
  [10, 'go hand in hand', 'Idm', '/ɡəʊ hænd ɪn hænd/', 'song hành, đi đôi với nhau'],
  [10, 'take something for granted', 'Idm', '/teɪk ˈsʌm.θɪŋ fɔː ˈɡrɑːn.tɪd/', 'coi điều gì là hiển nhiên'],
  [10, 'at the eleventh hour', 'Idm', '/æt ði ɪˈlev.ənθ ˈaʊə/', 'vào phút chót'],
  [10, 'pave the way for', 'Idm', '/peɪv ðə weɪ fɔː/', 'mở đường cho'],
];

export const TEN_TABLES_VOCAB: ExtendedVocabItem[] = TEN_TABLES_RAW.map(
  ([tbl, word, pos, ipa, mean], i) => ({
    id: i + 1,
    tbl,
    word,
    pos,
    ipa,
    mean,
  }),
);

export const ASEAN_ESSAY_VOCAB = {
  adv: [
    { en: 'grow the economy', vi: 'phát triển kinh tế' },
    { en: 'create more jobs', vi: 'tạo thêm việc làm' },
    { en: 'learn about other cultures', vi: 'học hỏi văn hóa nước bạn' },
    { en: 'keep peace', vi: 'giữ gìn hòa bình' },
    { en: 'study and work abroad', vi: 'học tập & làm việc ở nước ngoài' },
  ],
  dis: [
    { en: 'strong competition', vi: 'cạnh tranh gay gắt' },
    { en: 'language barrier', vi: 'rào cản ngôn ngữ' },
    { en: 'different laws and cultures', vi: 'khác biệt luật pháp & văn hóa' },
    { en: 'hard for small businesses', vi: 'khó khăn cho doanh nghiệp nhỏ' },
    { en: 'environmental problems', vi: 'vấn đề môi trường' },
  ],
};

export const TOTAL_ENGLISH_VOCAB_COUNT =
  PHRASAL_VERBS.length + UNIT10_VOCAB.length + TEN_TABLES_VOCAB.length;
