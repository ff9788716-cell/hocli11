/* =========================================================
   Toán 11 · Kết nối tri thức với cuộc sống (GDPT 2018)
   Cơ sở dữ liệu chuẩn: 9 chương · 33 bài (Bài 1 → Bài 33)
   45 Flashcard · 75 Câu hỏi (36 MCQ, 12 Đ/S, 18 TLN, 9 TL)
   18 Câu Kiểm tra nền tảng · Bí kíp Casio fx-580VN X / 880BTG
   Lưu ý: Mọi lệnh LaTeX trong chuỗi JS đều escape 2 dấu \\
   ========================================================= */
(function (global) {
  'use strict';

  var MATH11_DATA = [
    /* ===================== CHƯƠNG I (Bài 1 → 4) ===================== */
    {
      id: 'ch1',
      number: 'Chương I',
      semester: 'HK I',
      title: 'Hàm số lượng giác và phương trình lượng giác',
      category: 'Đại số & Giải tích',
      subtitle: 'Góc lượng giác, công thức biến đổi, đồ thị sóng và PT cơ bản',
      lessons: [
        {
          id: 'ch1_l1',
          lessonNumber: 1,
          title: 'Bài 1: Giá trị lượng giác của góc lượng giác',
          theoryHtml:
            '<p>Đổi đơn vị giữa độ và radian: $180^\\circ = \\pi\\text{ rad}$, suy ra $1^\\circ = \\frac{\\pi}{180}\\text{ rad}$ và $1\\text{ rad} = \\left(\\frac{180}{\\pi}\\right)^\\circ$.</p>' +
            '<div class="formula-block">$$\\sin^2\\alpha + \\cos^2\\alpha = 1,\\qquad 1 + \\tan^2\\alpha = \\frac{1}{\\cos^2\\alpha},\\qquad 1 + \\cot^2\\alpha = \\frac{1}{\\sin^2\\alpha}$$</div>' +
            '<p>Độ dài cung tròn bán kính $R$, số đo góc ở tâm $\\alpha$ (rad): $l = R|\\alpha|$.</p>' +
            '<p>Dấu theo góc phần tư: góc phần tư I (tất cả dương); II (chỉ $\\sin$ dương); III ($\\tan, \\cot$ dương); IV (chỉ $\\cos$ dương).</p>',
          methodsHtml:
            '<ul>' +
            '<li><strong>Tính GTLG khi biết 1 giá trị:</strong> Dùng $\\sin^2\\alpha + \\cos^2\\alpha = 1$, sau đó căn cứ khoảng của $\\alpha$ để chọn dấu $+$ hay $-$.</li>' +
            '<li><strong>Góc có liên quan đặc biệt:</strong> "Cos đối, sin bù, phụ chéo, hơn kém $\\pi$ thì $\\tan, \\cot$."</li>' +
            '<li><strong>Mẹo nhanh:</strong> $\\tan\\alpha \\cdot \\cot\\alpha = 1$ (khi $\\sin\\alpha \\neq 0, \\cos\\alpha \\neq 0$).</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Đổi sang chế độ Radian trên Casio fx-580VN X: <kbd>SHIFT</kbd> <kbd>MENU</kbd> <kbd>2</kbd> <kbd>2</kbd> (màn hình hiện chữ <strong>R</strong>).</p>' +
            '<p>Đổi $150^\\circ$ sang radian: nhập <code>150</code> <kbd>OPTN</kbd> <kbd>2</kbd> <kbd>1</kbd> <kbd>=</kbd> được $\\frac{5}{6}\\pi$.</p>',
          trap: 'Hay quên xét dấu $\\sin\\alpha, \\cos\\alpha$ theo góc phần tư sau khi khai căn, và quên điều kiện $\\cos\\alpha \\neq 0$ cho $\\tan\\alpha$, $\\sin\\alpha \\neq 0$ cho $\\cot\\alpha$.',
          labLink: { tab: 'graph2d', mode: 'unit', label: 'Mở vòng tròn lượng giác 2D' }
        },
        {
          id: 'ch1_l2',
          lessonNumber: 2,
          title: 'Bài 2: Công thức lượng giác',
          theoryHtml:
            '<div class="formula-block">$$\\cos(a \\mp b) = \\cos a\\cos b \\pm \\sin a\\sin b,\\qquad \\sin(a \\pm b) = \\sin a\\cos b \\pm \\cos a\\sin b$$</div>' +
            '<div class="formula-block">$$\\tan(a \\pm b) = \\frac{\\tan a \\pm \\tan b}{1 \\mp \\tan a\\tan b}$$</div>' +
            '<p><strong>Công thức nhân đôi & hạ bậc:</strong> $\\sin 2a = 2\\sin a\\cos a$; $\\cos 2a = \\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a$; $\\sin^2 a = \\frac{1 - \\cos 2a}{2}$; $\\cos^2 a = \\frac{1 + \\cos 2a}{2}$.</p>' +
            '<p><strong>Biến đổi tổng thành tích:</strong> $\\cos a + \\cos b = 2\\cos\\frac{a+b}{2}\\cos\\frac{a-b}{2}$; $\\cos a - \\cos b = -2\\sin\\frac{a+b}{2}\\sin\\frac{a-b}{2}$; $\\sin a \\pm \\sin b = 2\\sin\\frac{a\\pm b}{2}\\cos\\frac{a\\mp b}{2}$.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Gặp tích $\\sin a\\cos b$: dùng công thức biến đổi tích thành tổng để tách thành $\\frac{1}{2}[\\sin(a+b)+\\sin(a-b)]$.</li>' +
            '<li>Gặp bậc chẵn $\\sin^2 x, \\cos^2 x$: ưu tiên hạ bậc đưa về góc $2x$.</li>' +
            '<li>Rút gọn phân thức lượng giác: thường nhóm hạng tử để xuất hiện nhân tử chung bằng công thức tổng thành tích.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Thử đẳng thức nhanh bằng <kbd>CALC</kbd>: gán $a = 0{,}7$, $b = 1{,}2$ (chế độ <strong>R</strong>), tính $(\\text{VT}) - (\\text{VP})$. Nếu ra $0$ ở hai bộ số khác nhau thì đẳng thức đáng tin cậy.</p>',
          trap: 'Nhầm dấu ở công thức $\\cos a - \\cos b$ (có dấu trừ phía trước: $-2\\sin\\frac{a+b}{2}\\sin\\frac{a-b}{2}$) và quên $\\cos(a - b)$ có dấu $+$ ở giữa.'
        },
        {
          id: 'ch1_l3',
          lessonNumber: 3,
          title: 'Bài 3: Hàm số lượng giác',
          theoryHtml:
            '<ul>' +
            '<li>$y = \\sin x$: TXĐ $\\mathbb{R}$, TGT $[-1; 1]$, hàm lẻ, tuần hoàn chu kì $T = 2\\pi$.</li>' +
            '<li>$y = \\cos x$: TXĐ $\\mathbb{R}$, TGT $[-1; 1]$, hàm chẵn, tuần hoàn chu kì $T = 2\\pi$.</li>' +
            '<li>$y = \\tan x$: TXĐ $\\mathbb{R} \\setminus \\{\\frac{\\pi}{2} + k\\pi\\}$, TGT $\\mathbb{R}$, hàm lẻ, chu kì $T = \\pi$.</li>' +
            '<li>$y = \\cot x$: TXĐ $\\mathbb{R} \\setminus \\{k\\pi\\}$, TGT $\\mathbb{R}$, hàm lẻ, chu kì $T = \\pi$.</li>' +
            '</ul>' +
            '<div class="formula-block">$$y = A\\sin(\\omega x + \\varphi) \\implies T = \\frac{2\\pi}{|\\omega|},\\quad y_{\\max} = |A|,\\quad y_{\\min} = -|A|$$</div>',
          methodsHtml:
            '<ul>' +
            '<li><strong>Tìm tập xác định:</strong> Đặt điều kiện mẫu $\\neq 0$, trong căn $\\ge 0$, và nếu có $\\tan u(x)$ thì $u(x) \\neq \\frac{\\pi}{2} + k\\pi$; có $\\cot u(x)$ thì $u(x) \\neq k\\pi$.</li>' +
            '<li><strong>Tìm GTLN/GTNN:</strong> Xuất phát từ $-1 \\le \\sin u \\le 1$ hoặc $0 \\le \\sin^2 u \\le 1$ rồi nhân, cộng dần ra biểu thức $y$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng <kbd>MENU</kbd> <kbd>8</kbd> (<strong>TABLE</strong>) ở chế độ <strong>R</strong>: nhập $f(x)$, chọn Start $= 0$, End $= 2\\pi$, Step $= \\frac{\\pi}{6}$ để dò nhanh GTLN, GTNN và khoảng đồng biến/nghịch biến.</p>',
          trap: 'Quên điều kiện xác định của $\\tan x$ ($\\cos x \\neq 0$) và $\\cot x$ ($\\sin x \\neq 0$). Cũng hay nhầm chu kì của $\\tan x$ là $2\\pi$ (đúng là $\\pi$).',
          labLink: { tab: 'graph2d', mode: 'unit', label: 'Khảo sát đồ thị sóng 2D' }
        },
        {
          id: 'ch1_l4',
          lessonNumber: 4,
          title: 'Bài 4: Phương trình lượng giác cơ bản',
          theoryHtml:
            '<div class="formula-block">$$\\sin x = \\sin\\alpha \\Leftrightarrow x = \\alpha + k2\\pi \\text{ hoặc } x = \\pi - \\alpha + k2\\pi \\;(k \\in \\mathbb{Z})$$</div>' +
            '<div class="formula-block">$$\\cos x = \\cos\\alpha \\Leftrightarrow x = \\pm\\alpha + k2\\pi \\;(k \\in \\mathbb{Z})$$</div>' +
            '<div class="formula-block">$$\\tan x = \\tan\\alpha \\Leftrightarrow x = \\alpha + k\\pi,\\qquad \\cot x = \\cot\\alpha \\Leftrightarrow x = \\alpha + k\\pi$$</div>' +
            '<p><strong>Trường hợp đặc biệt:</strong> $\\sin x = 0 \\Leftrightarrow x = k\\pi$; $\\cos x = 0 \\Leftrightarrow x = \\frac{\\pi}{2} + k\\pi$; $\\sin x = 1 \\Leftrightarrow x = \\frac{\\pi}{2} + k2\\pi$; $\\cos x = -1 \\Leftrightarrow x = \\pi + k2\\pi$.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Với $\\sin x = m$ hoặc $\\cos x = m$: kiểm tra điều kiện có nghiệm $|m| \\le 1$ trước khi giải.</li>' +
            '<li><strong>Đếm số nghiệm trên đoạn $[a; b]$:</strong> Biểu diễn các họ nghiệm lên đường tròn lượng giác hoặc giải bất phương trình $a \\le x_k \\le b$ để tìm số giá trị nguyên $k$.</li>' +
            '<li>Luôn hợp nhất nghiệm cùng điểm ngọn (gộp nghiệm) khi kết luận gọn.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng <kbd>SHIFT</kbd> <kbd>sin</kbd> / <kbd>cos</kbd> / <kbd>tan</kbd> để tìm nhanh $\\alpha$. Khi kiểm tra đếm nghiệm trên đoạn $[a; b]$, có thể dùng <strong>TABLE</strong> xem số lần đổi dấu của $f(x)$.</p>',
          trap: 'Hay viết thiếu $\\pi - \\alpha$ ở họ nghiệm thứ 2 của phương trình $\\sin x = \\sin\\alpha$, hoặc nhầm đuôi $+k2\\pi$ thay vì $+k\\pi$ đối với $\\tan x, \\cot x$.',
          labLink: { tab: 'graph2d', mode: 'unit', label: 'Kéo y = m đếm nghiệm trực quan' }
        }
      ],
      flashcards: [
        { id: 'fc_ch1_1', front: '$\\cos 2a = ?$ (3 dạng)', back: '$\\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a$', note: 'Ví dụ: $\\cos 60^\\circ = 2\\cos^2 30^\\circ - 1 = 2\\cdot\\frac{3}{4}-1 = \\frac{1}{2}$.', trap: 'Đừng nhầm với $\\cos^2 a + \\sin^2 a = 1$.' },
        { id: 'fc_ch1_2', front: '$\\sin^2 a$ hạ bậc bằng?', back: '$\\frac{1 - \\cos 2a}{2}$', note: 'Còn $\\cos^2 a = \\frac{1 + \\cos 2a}{2}$ (sin dấu trừ, cos dấu cộng).', trap: 'Quên chia 2 là lỗi mất điểm rất phổ biến.' },
        { id: 'fc_ch1_3', front: 'Chu kì của $y = \\tan x$ và $y = \\cot x$', back: '$T = \\pi$', note: 'Còn $y = \\sin(\\omega x + \\varphi)$ có $T = \\frac{2\\pi}{|\\omega|}$.', trap: 'Không phải $2\\pi$ như $\\sin, \\cos$.' },
        { id: 'fc_ch1_4', front: 'Nghiệm của $\\cos x = \\cos\\alpha$', back: '$x = \\pm\\alpha + k2\\pi \\;(k \\in \\mathbb{Z})$', note: 'VD: $\\cos x = \\frac{1}{2} \\Leftrightarrow x = \\pm\\frac{\\pi}{3} + k2\\pi$.', trap: 'Nhớ là $\\pm\\alpha$, không phải $\\pi - \\alpha$.' },
        { id: 'fc_ch1_5', front: 'Điều kiện xác định của $y = \\tan x$', back: '$\\cos x \\neq 0 \\Leftrightarrow x \\neq \\frac{\\pi}{2} + k\\pi \\;(k \\in \\mathbb{Z})$', note: 'Còn $\\cot x$ cần $\\sin x \\neq 0 \\Leftrightarrow x \\neq k\\pi$.', trap: 'Bắt buộc đặt ĐKXĐ trước khi giải phương trình chứa $\\tan, \\cot$.' }
      ],
      questions: [
        {
          id: 'q_ch1_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Góc có số đo $\\frac{5\\pi}{6}$ rad đổi sang đơn vị độ bằng:',
          options: ['$120^\\circ$', '$150^\\circ$', '$135^\\circ$', '$210^\\circ$'],
          answer: 1,
          hint: 'Nhân với $\\frac{180^\\circ}{\\pi}$.',
          trap: 'Tránh nhầm $\\frac{5\\pi}{6}$ với $\\frac{5\\pi}{4} = 225^\\circ$.',
          explanation: 'Ta có $\\frac{5\\pi}{6} \\cdot \\frac{180^\\circ}{\\pi} = 5 \\cdot 30^\\circ = 150^\\circ$. Chọn **B**.'
        },
        {
          id: 'q_ch1_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho $\\sin\\alpha = \\frac{3}{5}$ và $\\frac{\\pi}{2} < \\alpha < \\pi$. Giá trị của $\\cos\\alpha$ bằng:',
          options: ['$\\frac{4}{5}$', '$-\\frac{4}{5}$', '$-\\frac{3}{4}$', '$\\frac{16}{25}$'],
          answer: 1,
          hint: 'Ở góc phần tư II, $\\cos\\alpha$ mang dấu âm.',
          trap: 'Sai lầm phổ biến: quên dấu âm khi $\\alpha \\in \\left(\\frac{\\pi}{2}; \\pi\\right)$.',
          explanation: '$\\cos^2\\alpha = 1 - \\left(\\frac{3}{5}\\right)^2 = \\frac{16}{25}$. Vì $\\frac{\\pi}{2} < \\alpha < \\pi$ nên $\\cos\\alpha < 0 \\Rightarrow \\cos\\alpha = -\\frac{4}{5}$. Chọn **B**.'
        },
        {
          id: 'q_ch1_m3', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Tập xác định của hàm số $y = \\tan\\left(x - \\frac{\\pi}{4}\\right)$ là:',
          options: [
            '$\\mathbb{R} \\setminus \\left\\{\\frac{3\\pi}{4} + k\\pi \\mid k \\in \\mathbb{Z}\\right\\}$',
            '$\\mathbb{R} \\setminus \\left\\{\\frac{\\pi}{4} + k\\pi \\mid k \\in \\mathbb{Z}\\right\\}$',
            '$\\mathbb{R} \\setminus \\left\\{\\frac{3\\pi}{4} + k2\\pi \\mid k \\in \\mathbb{Z}\\right\\}$',
            '$\\mathbb{R} \\setminus \\left\\{\\frac{\\pi}{2} + k\\pi \\mid k \\in \\mathbb{Z}\\right\\}$'
          ],
          answer: 0,
          hint: 'Điều kiện $\\tan u$ xác định là $u \\neq \\frac{\\pi}{2} + k\\pi$.',
          trap: 'Đừng viết đuôi $+k2\\pi$ cho điều kiện của $\\tan$.',
          explanation: '$x - \\frac{\\pi}{4} \\neq \\frac{\\pi}{2} + k\\pi \\Leftrightarrow x \\neq \\frac{3\\pi}{4} + k\\pi \\;(k \\in \\mathbb{Z})$. Chọn **A**.'
        },
        {
          id: 'q_ch1_m4', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Phương trình $\\cos x = \\frac{\\sqrt{3}}{2}$ có tập nghiệm là:',
          options: [
            '$x = \\pm\\frac{\\pi}{3} + k2\\pi$',
            '$x = \\pm\\frac{\\pi}{6} + k2\\pi$',
            '$x = \\frac{\\pi}{6} + k\\pi$',
            '$x = \\frac{\\pi}{3} + k\\pi$'
          ],
          answer: 1,
          hint: 'Nhớ $\\cos\\frac{\\pi}{6} = \\frac{\\sqrt{3}}{2}$.',
          trap: 'Nhầm giá trị của $\\cos\\frac{\\pi}{6}$ với $\\cos\\frac{\\pi}{3}$.',
          explanation: '$\\cos x = \\cos\\frac{\\pi}{6} \\Leftrightarrow x = \\pm\\frac{\\pi}{6} + k2\\pi \\;(k \\in \\mathbb{Z})$. Chọn **B**.'
        },
        {
          id: 'q_ch1_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hàm số $f(x) = 2\\sin\\left(2x - \\frac{\\pi}{3}\\right) + 1$. Xét tính đúng sai của các mệnh đề sau:',
          statements: [
            { label: 'a', text: 'Tập xác định của hàm số là $D = \\mathbb{R}$.', answer: true, explain: 'Hàm sin xác định với mọi $x \\in \\mathbb{R}$.' },
            { label: 'b', text: 'Chu kì tuần hoàn của hàm số là $T = 2\\pi$.', answer: false, explain: 'Vì $\\omega = 2$ nên $T = \\frac{2\\pi}{2} = \\pi$, không phải $2\\pi$.' },
            { label: 'c', text: 'Giá trị lớn nhất của hàm số bằng $3$ và giá trị nhỏ nhất bằng $-1$.', answer: true, explain: '$-1 \\le \\sin(\\cdot) \\le 1 \\Rightarrow -2 + 1 \\le f(x) \\le 2 + 1 \\Rightarrow -1 \\le f(x) \\le 3$.' },
            { label: 'd', text: 'Trên đoạn $[0; \\pi]$, phương trình $f(x) = 1$ có đúng $3$ nghiệm.', answer: false, explain: '$\\sin(2x - \\frac{\\pi}{3}) = 0 \\Leftrightarrow x = \\frac{\\pi}{6} + k\\frac{\\pi}{2}$. Trong $[0; \\pi]$ chỉ có $x = \\frac{\\pi}{6}$ và $x = \\frac{2\\pi}{3}$ (2 nghiệm).' }
          ],
          trap: 'Với $y = A\\sin(\\omega x + \\varphi) + B$, nhớ $T = \\frac{2\\pi}{|\\omega|}$ và đừng quên cộng $B$ khi tìm GTLN/GTNN.',
          explanation: 'Kết quả: a Đúng, b Sai, c Đúng, d Sai.'
        },
        {
          id: 'q_ch1_tf2', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho góc lượng giác $\\alpha$ thỏa mãn $\\cos\\alpha = -\\frac{3}{5}$ và $\\pi < \\alpha < \\frac{3\\pi}{2}$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: '$\\sin\\alpha > 0$.', answer: false, explain: 'Với $\\pi < \\alpha < \\frac{3\\pi}{2}$ (góc phần tư III), cả $\\sin\\alpha$ và $\\cos\\alpha$ đều âm.' },
            { label: 'b', text: '$\\sin\\alpha = -\\frac{4}{5}$.', answer: true, explain: '$\\sin\\alpha = -\\sqrt{1 - \\frac{9}{25}} = -\\frac{4}{5}$.' },
            { label: 'c', text: '$\\tan\\alpha = \\frac{4}{3}$.', answer: true, explain: '$\\tan\\alpha = \\frac{-4/5}{-3/5} = \\frac{4}{3}$.' },
            { label: 'd', text: '$\\sin 2\\alpha = -\\frac{24}{25}$.', answer: false, explain: '$\\sin 2\\alpha = 2\\left(-\\frac{4}{5}\\right)\\left(-\\frac{3}{5}\\right) = +\\frac{24}{25}$.' }
          ],
          trap: 'Nhân hai số âm cho kết quả dương: $\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha > 0$ khi $\\alpha$ ở góc phần tư III.',
          explanation: 'Kết quả: a Sai, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch1_s1', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Tìm giá trị lớn nhất của hàm số $y = 3\\cos 2x - 1$.',
          answer: 2, tolerance: 0.01,
          hint: 'Thay $\\cos 2x = 1$.',
          trap: 'Đừng quên trừ $1$ ở cuối biểu thức.',
          explanation: 'Vì $\\cos 2x \\le 1$ nên $y \\le 3\\cdot 1 - 1 = 2$. Đáp số: **2**.'
        },
        {
          id: 'q_ch1_s2', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Cho $\\tan\\alpha = 2$. Tính giá trị biểu thức $P = \\frac{2\\sin\\alpha - \\cos\\alpha}{\\sin\\alpha + 2\\cos\\alpha}$ (nhập dạng số thập phân).',
          answer: 0.75, tolerance: 0.01,
          hint: 'Chia cả tử và mẫu cho $\\cos\\alpha$ (khác $0$).',
          trap: 'Khi chia cho $\\cos\\alpha$, nhớ $\\frac{\\cos\\alpha}{\\cos\\alpha} = 1$, đừng làm mất số hạng này.',
          explanation: '$P = \\frac{2\\tan\\alpha - 1}{\\tan\\alpha + 2} = \\frac{4 - 1}{2 + 2} = \\frac{3}{4} = 0{,}75$. Khi thi thật tô **0,75**.'
        },
        {
          id: 'q_ch1_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Giải phương trình $\\sin\\left(2x - \\frac{\\pi}{4}\\right) = \\frac{\\sqrt{2}}{2}$ trên đoạn $[0; \\pi]$.',
          hint: 'Viết $\\frac{\\sqrt{2}}{2} = \\sin\\frac{\\pi}{4}$, tìm 2 họ nghiệm rồi chặn $0 \\le x \\le \\pi$.',
          trap: 'Đừng quên chia $2$ cho cả đuôi $+k2\\pi$ thành $+k\\pi$ khi rút $x$.',
          rubric: [
            'Đưa phương trình về $\\sin(2x - \\frac{\\pi}{4}) = \\sin\\frac{\\pi}{4}$ (0,25đ)',
            'Tìm đúng 2 họ nghiệm: $x = \\frac{\\pi}{4} + k\\pi$ và $x = \\frac{\\pi}{2} + k\\pi$ (0,5đ)',
            'Kết luận đúng 2 nghiệm thuộc $[0; \\pi]$: $x = \\frac{\\pi}{4}, \\; x = \\frac{\\pi}{2}$ (0,25đ)'
          ],
          explanation: 'Ta có $2x - \\frac{\\pi}{4} = \\frac{\\pi}{4} + k2\\pi \\Rightarrow x = \\frac{\\pi}{4} + k\\pi$; hoặc $2x - \\frac{\\pi}{4} = \\frac{3\\pi}{4} + k2\\pi \\Rightarrow x = \\frac{\\pi}{2} + k\\pi$. Xét $x \\in [0; \\pi]$ được $k = 0$, vậy $S = \\left\\{\\frac{\\pi}{4}; \\frac{\\pi}{2}\\right\\}$.'
        }
      ]
    },

    /* ===================== CHƯƠNG II (Bài 5 → 7) ===================== */
    {
      id: 'ch2',
      number: 'Chương II',
      semester: 'HK I',
      title: 'Dãy số. Cấp số cộng và cấp số nhân',
      category: 'Đại số & Giải tích',
      subtitle: 'Tính tăng/giảm, bị chặn, số hạng tổng quát và tổng n số hạng đầu',
      lessons: [
        {
          id: 'ch2_l5',
          lessonNumber: 5,
          title: 'Bài 5: Dãy số',
          theoryHtml:
            '<p>Dãy số $(u_n)$ là hàm số xác định trên $\\mathbb{N}^*$.</p>' +
            '<ul>' +
            '<li><strong>Dãy tăng:</strong> $u_{n+1} > u_n$ với mọi $n \\ge 1$. <strong>Dãy giảm:</strong> $u_{n+1} < u_n$ với mọi $n \\ge 1$.</li>' +
            '<li><strong>Bị chặn trên:</strong> $\\exists M: u_n \\le M$; <strong>Bị chặn dưới:</strong> $\\exists m: u_n \\ge m$; <strong>Bị chặn:</strong> vừa bị chặn trên vừa bị chặn dưới.</li>' +
            '</ul>',
          methodsHtml:
            '<ul>' +
            '<li>Để xét tăng/giảm: xét hiệu $u_{n+1} - u_n$; nếu mọi $u_n > 0$ có thể xét thương $\\frac{u_{n+1}}{u_n}$ so với $1$.</li>' +
            '<li>Để chứng minh bị chặn: biến đổi tách phần nguyên hoặc dùng đánh giá phân thức dương.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng <kbd>MENU</kbd> <kbd>8</kbd> (<strong>TABLE</strong>), nhập công thức $u_n$ theo $x$, đặt Start $= 1$, End $= 20$, Step $= 1$ để quan sát ngay xu hướng tăng, giảm và ngưỡng bị chặn.</p>',
          trap: 'Không được chỉ thử 2–3 số hạng đầu rồi kết luận dãy tăng/giảm; phải chứng minh với mọi $n \\in \\mathbb{N}^*$.'
        },
        {
          id: 'ch2_l6',
          lessonNumber: 6,
          title: 'Bài 6: Cấp số cộng',
          theoryHtml:
            '<p>Dãy $(u_n)$ là cấp số cộng công sai $d$ nếu $u_{n+1} = u_n + d$ với mọi $n \\ge 1$.</p>' +
            '<div class="formula-block">$$u_n = u_1 + (n - 1)d,\\qquad S_n = \\frac{n(u_1 + u_n)}{2} = \\frac{n[2u_1 + (n - 1)d]}{2}$$</div>' +
            '<p>Tính chất đặc trưng: $u_k = \\frac{u_{k-1} + u_{k+1}}{2}$ ($k \\ge 2$).</p>',
          methodsHtml:
            '<ul>' +
            '<li>Đưa mọi giả thiết về hệ 2 phương trình theo 2 ẩn $(u_1, d)$, sau đó giải hệ.</li>' +
            '<li>Lưu ý mẹo số hạng giữa: tổng 3 số hạng liên tiếp $u_{k-1} + u_k + u_{k+1} = 3u_k$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Giải hệ phương trình tìm $(u_1, d)$ bằng <kbd>MENU</kbd> <kbd>9</kbd> <kbd>1</kbd> <kbd>2</kbd>. Hoặc mở <strong>Trạm Toán Cụ</strong> trên thanh header để tính nhanh $u_n, S_n$ kèm các bước thay số.</p>',
          trap: 'Nhầm hệ số của $d$ trong $u_n$: phải là $(n-1)d$, KHÔNG phải $n\\cdot d$.'
        },
        {
          id: 'ch2_l7',
          lessonNumber: 7,
          title: 'Bài 7: Cấp số nhân',
          theoryHtml:
            '<p>Dãy $(u_n)$ là cấp số nhân công bội $q$ nếu $u_{n+1} = u_n \\cdot q$ với mọi $n \\ge 1$.</p>' +
            '<div class="formula-block">$$u_n = u_1 \\cdot q^{n-1},\\qquad S_n = \\frac{u_1(1 - q^n)}{1 - q}\\;(q \\neq 1),\\qquad u_k^2 = u_{k-1}\\cdot u_{k+1}$$</div>' +
            '<p>Khi $q = 1$: $S_n = n\\cdot u_1$. Khi $|q| < 1$: tổng CSN lùi vô hạn $S = \\frac{u_1}{1 - q}$.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Đưa các điều kiện về $(u_1, q)$, chia hai phương trình để khử $u_1$ rồi giải tìm $q$.</li>' +
            '<li>Khi tìm $q$ từ phương trình bậc chẵn ($q^2 = 4$), nhớ xét cả hai trường hợp $q = 2$ và $q = -2$ nếu đề không cho CSN tăng/dương.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng phím tổng <kbd>SHIFT</kbd> <kbd>x</kbd> ($\\sum$) để kiểm chứng nhanh tổng $S_n = \\sum_{k=1}^{n} u_1 q^{k-1}$.</p>',
          trap: 'Quên xét trường hợp $q = 1$ (khi chia cho $1 - q$), hoặc bỏ sót giá trị $q$ âm khi giải $q^2 = a$.'
        }
      ],
      flashcards: [
        { id: 'fc_ch2_1', front: 'Số hạng tổng quát cấp số cộng $(u_n)$', back: '$u_n = u_1 + (n - 1)d$', note: 'VD: $u_1 = 3, d = 2 \\Rightarrow u_{10} = 3 + 9\\cdot 2 = 21$.', trap: 'Hệ số của $d$ là $(n-1)$, không phải $n$.' },
        { id: 'fc_ch2_2', front: 'Tổng $n$ số hạng đầu cấp số cộng', back: '$S_n = \\frac{n(u_1 + u_n)}{2} = \\frac{n[2u_1 + (n-1)d]}{2}$', note: 'Lấy trung bình đầu cuối nhân số lượng $n$.', trap: 'Quên chia 2.' },
        { id: 'fc_ch2_3', front: 'Số hạng tổng quát cấp số nhân $(u_n)$', back: '$u_n = u_1 \\cdot q^{n-1}$', note: 'VD: $u_1 = 2, q = 3 \\Rightarrow u_4 = 2\\cdot 3^3 = 54$.', trap: 'Số mũ của $q$ là $n-1$.' },
        { id: 'fc_ch2_4', front: 'Tổng $n$ số hạng đầu CSN ($q \\neq 1$)', back: '$S_n = \\frac{u_1(1 - q^n)}{1 - q}$', note: 'Nếu $q = 1$ thì $S_n = n\\cdot u_1$.', trap: 'Quên xét $q = 1$.' },
        { id: 'fc_ch2_5', front: 'Tổng CSN lùi vô hạn ($|q| < 1$)', back: '$S = \\frac{u_1}{1 - q}$', note: 'VD: $1 + \\frac{1}{2} + \\frac{1}{4} + \\cdots = \\frac{1}{1 - 1/2} = 2$.', trap: 'Chỉ áp dụng khi $|q| < 1$.' }
      ],
      questions: [
        {
          id: 'q_ch2_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Cho cấp số cộng $(u_n)$ có $u_1 = 3$ và công sai $d = 4$. Số hạng $u_5$ bằng:',
          options: ['$19$', '$23$', '$15$', '$12$'],
          answer: 0,
          hint: '$u_5 = u_1 + 4d$.',
          trap: 'Đừng tính nhầm $u_1 + 5d = 23$.',
          explanation: '$u_5 = 3 + (5 - 1)\\cdot 4 = 3 + 16 = 19$. Chọn **A**.'
        },
        {
          id: 'q_ch2_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho cấp số nhân $(u_n)$ với $u_1 = 2$ và $q = -3$. Giá trị của $u_4$ là:',
          options: ['$54$', '$-54$', '$18$', '$-18$'],
          answer: 1,
          hint: '$u_4 = u_1\\cdot q^3$.',
          trap: 'Cẩn thận dấu: $(-3)^3 = -27$, không phải $+27$.',
          explanation: '$u_4 = 2\\cdot (-3)^3 = 2\\cdot (-27) = -54$. Chọn **B**.'
        },
        {
          id: 'q_ch2_m3', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Dãy số nào dưới đây là cấp số cộng?',
          options: ['$u_n = 2^n$', '$u_n = 3n - 1$', '$u_n = n^2$', '$u_n = \\frac{1}{n}$'],
          answer: 1,
          hint: 'Cấp số cộng có dạng bậc nhất $u_n = an + b$.',
          trap: '$2^n$ là cấp số nhân, không phải cấp số cộng.',
          explanation: '$u_{n+1} - u_n = [3(n+1)-1] - (3n-1) = 3$ (không đổi). Chọn **B**.'
        },
        {
          id: 'q_ch2_m4', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Tổng của cấp số nhân lùi vô hạn $S = 2 + 1 + \\frac{1}{2} + \\frac{1}{4} + \\cdots$ bằng:',
          options: ['$3$', '$4$', '$5$', '$2$'],
          answer: 1,
          hint: 'Xác định $u_1 = 2, q = \\frac{1}{2}$ rồi dùng $S = \\frac{u_1}{1-q}$.',
          trap: 'Đừng quên kiểm tra $|q| < 1$ trước khi áp dụng.',
          explanation: '$S = \\frac{2}{1 - \\frac{1}{2}} = 4$. Chọn **B**.'
        },
        {
          id: 'q_ch2_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho cấp số cộng $(u_n)$ thỏa mãn $u_2 = 5$ và $u_5 = 14$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Công sai của cấp số cộng là $d = 3$.', answer: true, explain: '$u_5 - u_2 = 3d \\Rightarrow 14 - 5 = 3d \\Rightarrow d = 3$.' },
            { label: 'b', text: 'Số hạng đầu $u_1 = 2$.', answer: true, explain: '$u_1 = u_2 - d = 5 - 3 = 2$.' },
            { label: 'c', text: 'Số $32$ là số hạng thứ $10$ của dãy.', answer: false, explain: '$u_n = 2 + 3(n-1) = 32 \\Rightarrow 3(n-1) = 30 \\Rightarrow n = 11$, không phải $10$.' },
            { label: 'd', text: 'Tổng $10$ số hạng đầu $S_{10} = 155$.', answer: true, explain: '$S_{10} = \\frac{10[2\\cdot 2 + 9\\cdot 3]}{2} = 5\\cdot 31 = 155$.' }
          ],
          trap: 'Nhầm $n - 1 = 10$ thành $n = 10$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Sai, d Đúng.'
        },
        {
          id: 'q_ch2_s1', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Tính tổng $S_{10}$ của cấp số cộng có $u_1 = 1$ và $d = 2$.',
          answer: 100, tolerance: 0.01,
          hint: 'Tổng $n$ số lẻ đầu tiên là $n^2$.',
          trap: 'Kiểm tra $u_{10} = 1 + 9\\cdot 2 = 19$, không phải $21$.',
          explanation: '$S_{10} = \\frac{10(1 + 19)}{2} = 100$. Đáp số: **100**.'
        },
        {
          id: 'q_ch2_s2', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Cho cấp số nhân $(u_n)$ có $u_1 = 3$ và $q = 2$. Tính $S_5$.',
          answer: 93, tolerance: 0.01,
          hint: 'Dùng $S_5 = \\frac{u_1(q^5 - 1)}{q - 1}$.',
          trap: '$2^5 = 32$, trừ $1$ được $31$ rồi nhân $3$.',
          explanation: '$S_5 = \\frac{3(2^5 - 1)}{2 - 1} = 3\\cdot 31 = 93$. Đáp số: **93**.'
        },
        {
          id: 'q_ch2_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Tìm $u_1$ và $d$ của cấp số cộng $(u_n)$ biết $u_1 + u_3 = 10$ và $u_2 + u_5 = 17$.',
          hint: 'Biểu diễn mọi số hạng qua $u_1$ và $d$ để lập hệ phương trình bậc nhất 2 ẩn.',
          trap: 'Kiểm tra lại $u_1, u_2, u_3, u_5$ sau khi giải xong.',
          rubric: [
            'Lập đúng hệ: $\\begin{cases} 2u_1 + 2d = 10 \\\\ 2u_1 + 5d = 17 \\end{cases}$ (0,5đ)',
            'Trừ vế theo vế tìm $d = \\frac{7}{3}$ và $u_1 = \\frac{8}{3}$ (0,5đ)'
          ],
          explanation: 'Trừ phương trình thứ nhất khỏi phương trình thứ hai được $3d = 7 \\Rightarrow d = \\frac{7}{3}$. Thế vào $u_1 + d = 5 \\Rightarrow u_1 = 5 - \\frac{7}{3} = \\frac{8}{3}$.'
        }
      ]
    },

    /* ===================== CHƯƠNG III (Bài 8 → 9) ===================== */
    {
      id: 'ch3',
      number: 'Chương III',
      semester: 'HK I',
      title: 'Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm',
      category: 'Thống kê & Xác suất',
      subtitle: 'Số trung bình, trung vị, tứ phân vị và mốt trên bảng tần số',
      lessons: [
        {
          id: 'ch3_l8',
          lessonNumber: 8,
          title: 'Bài 8: Mẫu số liệu ghép nhóm',
          theoryHtml:
            '<p>Mẫu số liệu ghép nhóm gồm các nhóm nửa khoảng $[a_i; a_{i+1})$ với tần số $n_i$ (nhóm cuối có thể đóng $[a_k; a_{k+1}]$).</p>' +
            '<ul>' +
            '<li><strong>Giá trị đại diện</strong> của nhóm $[a_i; b_i)$: $x_i = \\frac{a_i + b_i}{2}$.</li>' +
            '<li><strong>Độ dài nhóm:</strong> $h_i = b_i - a_i$.</li>' +
            '<li><strong>Cỡ mẫu:</strong> $n = n_1 + n_2 + \\cdots + n_k$.</li>' +
            '</ul>',
          methodsHtml:
            '<ul>' +
            '<li>Hiệu chỉnh ranh giới nhóm nếu đề bài cho dữ liệu rời rạc dạng $[1; 5], [6; 10]$: lấy mốc giữa $5{,}5$ thành $[0{,}5; 5{,}5), [5{,}5; 10{,}5)$.</li>' +
            '<li>Luôn lập thêm cột <strong>tần số tích lũy</strong> $cf_i = n_1 + \\cdots + n_i$ để tìm nhanh nhóm chứa $M_e, Q_1, Q_3$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Bật cột tần số: <kbd>SHIFT</kbd> <kbd>MENU</kbd> mũi tên xuống <kbd>3</kbd> <kbd>1</kbd> (Frequency ON). Sau đó vào <kbd>MENU</kbd> <kbd>6</kbd> <kbd>1</kbd> nhập $x_i$ và $n_i$.</p>',
          trap: 'Hay quên tính lại giá trị đại diện $x_i = \\frac{a_i + b_i}{2}$ và lấy nhầm đầu mút trái $a_i$ để nhân $n_i$.'
        },
        {
          id: 'ch3_l9',
          lessonNumber: 9,
          title: 'Bài 9: Các số đặc trưng đo xu thế trung tâm',
          theoryHtml:
            '<div class="formula-block">$$\\bar{x} = \\frac{1}{n}\\sum_{i=1}^{k} n_i x_i,\\qquad M_e = u_m + \\frac{\\frac{n}{2} - C}{n_m}\\cdot(u_{m+1} - u_m)$$</div>' +
            '<div class="formula-block">$$Q_p = u_m + \\frac{\\frac{pn}{4} - C}{n_m}\\cdot(u_{m+1} - u_m)\\;(p=1,3),\\qquad M_o = u_m + \\frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})}\\cdot h$$</div>' +
            '<p>Trong đó $C$ là tổng tần số của <strong>các nhóm đứng trước</strong> nhóm chứa $M_e$ (hoặc $Q_p$), $n_m$ là tần số của chính nhóm đó, $u_m$ là đầu mút trái.</p>',
          methodsHtml:
            '<ul>' +
            '<li><strong>Tìm nhóm chứa $M_e$:</strong> Nhóm đầu tiên có tần số tích lũy $\\ge \\frac{n}{2}$ (tương tự $\\frac{n}{4}$ cho $Q_1$, $\\frac{3n}{4}$ cho $Q_3$).</li>' +
            '<li><strong>Tìm nhóm chứa Mốt $M_o$:</strong> Nhóm có tần số $n_m$ lớn nhất. Nếu nhóm đầu/cuối có tần số lớn nhất thì quy ước $n_0 = 0$ hoặc $n_{k+1} = 0$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Mở <strong>Trạm Toán Cụ → Tab A → Bộ tính Mẫu số liệu ghép nhóm</strong> để nhập bảng và xem toàn bộ bước thay số cho $\\bar{x}, M_e, Q_1, Q_3, M_o$.</p>',
          trap: 'Lỗi mất điểm thường gặp: lấy $C$ bao gồm luôn tần số của nhóm chứa $M_e$ (đúng là chỉ cộng các nhóm <strong>đứng trước</strong> nhóm đó)!'
        }
      ],
      flashcards: [
        { id: 'fc_ch3_1', front: 'Giá trị đại diện của nhóm $[a_i; b_i)$', back: '$x_i = \\frac{a_i + b_i}{2}$', note: 'VD: nhóm $[10; 20)$ có $x_i = 15$.', trap: 'Không lấy đầu mút trái.' },
        { id: 'fc_ch3_2', front: 'Công thức số trung bình $\\bar{x}$', back: '$\\bar{x} = \\frac{n_1x_1 + n_2x_2 + \\cdots + n_kx_k}{n}$', note: 'Với $n = \\sum n_i$ là cỡ mẫu.', trap: 'Nhớ chia cho cỡ mẫu $n$, không phải chia số nhóm $k$.' },
        { id: 'fc_ch3_3', front: 'Công thức trung vị $M_e$ ghép nhóm', back: '$M_e = u_m + \\frac{\\frac{n}{2} - C}{n_m}(u_{m+1} - u_m)$', note: '$C$ là tần số tích lũy trước nhóm $m$.', trap: 'Tuyệt đối không cộng $n_m$ vào $C$.' },
        { id: 'fc_ch3_4', front: 'Vị trí $Q_1, Q_2, Q_3$', back: 'Lần lượt ứng với $\\frac{n}{4}, \\; \\frac{n}{2}, \\; \\frac{3n}{4}$', note: 'Luôn có $Q_2 = M_e$.', trap: 'Nhớ đổi đúng $\\frac{n}{4}$ và $\\frac{3n}{4}$.' },
        { id: 'fc_ch3_5', front: 'Công thức Mốt $M_o$ ghép nhóm', back: '$M_o = u_m + \\frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})}\\cdot h$', note: '$u_m$ là đầu trái của nhóm có tần số cao nhất $n_m$.', trap: 'Tử số là $n_m - n_{m-1}$ (bên trái), không phải $n_m - n_{m+1}$.' }
      ],
      questions: [
        {
          id: 'q_ch3_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Giá trị đại diện của nhóm $[20; 30)$ là:',
          options: ['$20$', '$25$', '$30$', '$10$'],
          answer: 1,
          hint: 'Lấy trung bình cộng 2 đầu mút.',
          trap: '$10$ là độ dài nhóm, không phải giá trị đại diện.',
          explanation: '$x_i = \\frac{20 + 30}{2} = 25$. Chọn **B**.'
        },
        {
          id: 'q_ch3_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Mẫu số liệu có 3 nhóm: $[0; 10)$ tần số $4$, $[10; 20)$ tần số $10$, $[20; 30)$ tần số $6$. Nhóm chứa trung vị $M_e$ là:',
          options: ['$[0; 10)$', '$[10; 20)$', '$[20; 30)$', 'Không xác định'],
          answer: 1,
          hint: 'Tính $n = 20$, tìm nhóm đầu tiên có tần số tích lũy $\\ge \\frac{n}{2} = 10$.',
          trap: 'Đừng nhầm trung vị với nhóm cuối.',
          explanation: 'Cỡ mẫu $n = 4 + 10 + 6 = 20$, $\\frac{n}{2} = 10$. Tích lũy: $4, 14, 20 \\Rightarrow M_e \\in [10; 20)$. Chọn **B**.'
        },
        {
          id: 'q_ch3_m3', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Trong mẫu số liệu ở câu trên ($n=20$: $[0;10):4, [10;20):10, [20;30):6$), số trung bình $\\bar{x}$ bằng:',
          options: ['$15$', '$16$', '$17$', '$18$'],
          answer: 1,
          hint: 'Giá trị đại diện lần lượt là $5, 15, 25$.',
          trap: 'Chia cho $n = 20$, không phải chia cho $3$.',
          explanation: '$\\bar{x} = \\frac{4\\cdot 5 + 10\\cdot 15 + 6\\cdot 25}{20} = \\frac{20 + 150 + 150}{20} = \\frac{320}{20} = 16$. Chọn **B**.'
        },
        {
          id: 'q_ch3_m4', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Với cùng bảng tần số $[0;10):4, [10;20):10, [20;30):6$, mốt $M_o$ của mẫu số liệu bằng:',
          options: ['$14$', '$15$', '$16$', '$18$'],
          answer: 2,
          hint: 'Nhóm mốt là $[10; 20)$ với $n_m = 10, n_{m-1} = 4, n_{m+1} = 6$.',
          trap: 'Tử số là $10 - 4 = 6$, mẫu là $(10-4)+(10-6) = 10$.',
          explanation: '$M_o = 10 + \\frac{10 - 4}{(10 - 4) + (10 - 6)}\\cdot 10 = 10 + \\frac{6}{10}\\cdot 10 = 16$. Chọn **C**.'
        },
        {
          id: 'q_ch3_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Thời gian chờ khám bệnh (phút) của 40 bệnh nhân: $[0;5): 6$, $[5;10): 14$, $[10;15): 12$, $[15;20): 8$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Nhóm chứa mốt là $[5; 10)$.', answer: true, explain: 'Tần số lớn nhất là $14$ thuộc nhóm $[5; 10)$.' },
            { label: 'b', text: 'Nhóm chứa trung vị $M_e$ là $[10; 15)$.', answer: false, explain: 'Tần số tích lũy đến hết nhóm $[5;10)$ là $6+14 = 20 = \\frac{n}{2}$, nên $M_e \\in [5; 10)$.' },
            { label: 'c', text: 'Tứ phân vị thứ nhất $Q_1$ thuộc nhóm $[5; 10)$.', answer: true, explain: '$\\frac{n}{4} = 10$, tích lũy $6 < 10 \\le 20 \\Rightarrow Q_1 \\in [5; 10)$.' },
            { label: 'd', text: 'Giá trị $Q_3 = 15$.', answer: false, explain: '$\\frac{3n}{4} = 30$, tích lũy $20 < 30 \\le 32 \\Rightarrow Q_3 = 10 + \\frac{30-20}{12}\\cdot 5 \\approx 14{,}17$.' }
          ],
          trap: 'Khi tần số tích lũy vừa bằng $\\frac{n}{2}$ thì $M_e$ thuộc nhóm đó (lấy đầu mút phải $= 10$).',
          explanation: 'Kết quả: a Đúng, b Sai, c Đúng, d Sai.'
        },
        {
          id: 'q_ch3_s1', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Cho mẫu: $[0;10): 4$, $[10;20): 10$, $[20;30): 6$. Tính trung vị $M_e$.',
          answer: 16, tolerance: 0.01,
          hint: '$n = 20$, $\\frac{n}{2} = 10$, nhóm chứa $M_e$ là $[10; 20)$, $C = 4, n_m = 10$.',
          trap: 'Không cộng $10$ vào $C$; $C$ chỉ bằng $4$.',
          explanation: '$M_e = 10 + \\frac{10 - 4}{10}\\cdot 10 = 16$. Đáp số: **16**.'
        },
        {
          id: 'q_ch3_s2', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Cho mẫu: $[0;4): 2$, $[4;8): 6$, $[8;12): 2$. Tính số trung bình $\\bar{x}$.',
          answer: 6, tolerance: 0.01,
          hint: 'Bảng đối xứng quanh nhóm giữa $[4; 8)$ có giá trị đại diện bằng $6$.',
          trap: 'Đừng quên nhân với $n_i$ trước khi chia $n=10$.',
          explanation: '$\\bar{x} = \\frac{2\\cdot 2 + 6\\cdot 6 + 2\\cdot 10}{10} = \\frac{60}{10} = 6$. Đáp số: **6**.'
        },
        {
          id: 'q_ch3_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Tính $Q_1, M_e, M_o$ của bảng: $[10;20): 4$, $[20;30): 8$, $[30;40): 4$.',
          hint: 'Cỡ mẫu $n = 16$, tích lũy: $4, 12, 16$.',
          trap: 'Khi tần số tích lũy đúng bằng $\\frac{n}{4} = 4$, thay vào công thức cho $Q_1 = 20$.',
          rubric: [
            'Tính $n = 16$, xác định đúng các nhóm chứa $Q_1, M_e, M_o$ (0,25đ)',
            'Tính đúng $Q_1 = 20$ và $M_e = 25$ (0,5đ)',
            'Tính đúng $M_o = 25$ (0,25đ)'
          ],
          explanation: '$Q_1 = 10 + \\frac{4-0}{4}\\cdot 10 = 20$; $M_e = 20 + \\frac{8-4}{8}\\cdot 10 = 25$; $M_o = 20 + \\frac{8-4}{(8-4)+(8-4)}\\cdot 10 = 25$.'
        }
      ]
    },

    /* ===================== CHƯƠNG IV (Bài 10 → 14) ===================== */
    {
      id: 'ch4',
      number: 'Chương IV',
      semester: 'HK I',
      title: 'Quan hệ song song trong không gian',
      category: 'Hình học & Đo lường',
      subtitle: 'Giao tuyến, hai đường thẳng/mặt phẳng song song, thiết diện và phép chiếu song song',
      lessons: [
        {
          id: 'ch4_l10',
          lessonNumber: 10,
          title: 'Bài 10: Đường thẳng và mặt phẳng trong không gian',
          theoryHtml:
            '<p>Các cách xác định một mặt phẳng duy nhất: (1) Ba điểm không thẳng hàng; (2) Một điểm và một đường thẳng không đi qua nó; (3) Hai đường thẳng cắt nhau; (4) Hai đường thẳng song song.</p>' +
            '<p><strong>Giao tuyến của 2 mặt phẳng:</strong> Muốn tìm $d = (P) \\cap (Q)$, ta tìm 2 điểm chung phân biệt $A, B$; khi đó $d = AB$.</p>',
          methodsHtml:
            '<ul>' +
            '<li><strong>Tìm giao điểm $I = d \\cap (P)$:</strong> Chọn mặt phẳng phụ $(Q) \\supset d$, tìm giao tuyến $\\Delta = (Q) \\cap (P)$, khi đó $I = d \\cap \\Delta$.</li>' +
            '<li><strong>Chứng minh 3 điểm thẳng hàng:</strong> Chứng minh cả 3 điểm cùng thuộc 2 mặt phẳng phân biệt (nên cùng thuộc giao tuyến).</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Mở <strong>Phòng Hình Không Gian 3D</strong> trong tab Học để xoay hình chóp và xem từng bước kẻ giao tuyến, mặt phẳng phụ.</p>',
          trap: 'Trong không gian, không được cho hai đường thẳng tự ý cắt nhau nếu chúng <strong>không cùng nằm trong một mặt phẳng</strong> (chéo nhau).',
          labLink: { tab: 'solid3d', mode: 'intersection', label: 'Mở mô hình 3D Giao tuyến' }
        },
        {
          id: 'ch4_l11',
          lessonNumber: 11,
          title: 'Bài 11: Hai đường thẳng song song',
          theoryHtml:
            '<p>Hai đường thẳng $a, b$ trong không gian có 4 vị trí tương đối: <strong>trùng nhau, cắt nhau, song song, chéo nhau</strong>.</p>' +
            '<p><strong>Định lí về giao tuyến của 3 mặt phẳng:</strong> Nếu 3 mặt phẳng đôi một cắt nhau theo 3 giao tuyến phân biệt $a, b, c$ thì $a, b, c$ <em>hoặc đồng quy, hoặc đôi một song song</em>.</p>',
          methodsHtml:
            '<ul>' +
            '<li><strong>Hệ quả tìm giao tuyến:</strong> Nếu $(P)$ chứa $a$, $(Q)$ chứa $b$, $a \\parallel b$ và $(P) \\cap (Q) = c$ thì $c \\parallel a \\parallel b$ (hoặc trùng).</li>' +
            '<li>Dùng đường trung bình trong tam giác hoặc định lí Thalès để chứng minh hai đường song song.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Khi kẻ hình không gian: cạnh nhìn thấy vẽ nét liền, cạnh bị khuất vẽ nét đứt — đối chiếu trực tiếp bằng thuật toán pháp tuyến trong Phòng 3D.</p>',
          trap: 'Ngộ nhận kinh điển: "Hai đường thẳng không cắt nhau trong không gian thì song song" — <strong>SAI</strong>, vì chúng có thể <strong>chéo nhau</strong>!'
        },
        {
          id: 'ch4_l12',
          lessonNumber: 12,
          title: 'Bài 12: Đường thẳng và mặt phẳng song song',
          theoryHtml:
            '<p><strong>Định lí dấu hiệu:</strong> Nếu $d \\not\\subset (P)$ và $d \\parallel d\'$ với $d\' \\subset (P)$ thì $d \\parallel (P)$.</p>' +
            '<p><strong>Tính chất:</strong> Nếu $d \\parallel (P)$, mặt phẳng $(Q) \\supset d$ cắt $(P)$ theo giao tuyến $\\Delta$ thì $\\Delta \\parallel d$.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Dựng thiết diện song song với đường thẳng $d$: qua điểm $M$ thuộc thiết diện, kẻ đường thẳng song song với $d$ nằm trong mặt phẳng tương ứng.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng <strong>Mô hình 2 (Thiết diện)</strong> trong Phòng 3D để quan sát các cạnh thiết diện song song.</p>',
          trap: 'Quên điều kiện $d \\not\\subset (P)$ khi kết luận $d \\parallel (P)$.',
          labLink: { tab: 'solid3d', mode: 'section', label: 'Mở mô hình 3D Thiết diện' }
        },
        {
          id: 'ch4_l13',
          lessonNumber: 13,
          title: 'Bài 13: Hai mặt phẳng song song',
          theoryHtml:
            '<p><strong>Dấu hiệu:</strong> Nếu $(P)$ chứa <strong>hai đường thẳng cắt nhau</strong> $a, b$ cùng song song với $(Q)$ thì $(P) \\parallel (Q)$.</p>' +
            '<p><strong>Tính chất:</strong> Một mặt phẳng thứ ba $(R)$ cắt hai mặt phẳng song song $(P), (Q)$ theo hai giao tuyến song song với nhau.</p>' +
            '<p><strong>Định lí Thalès trong không gian:</strong> Ba mặt phẳng đôi một song song chắn trên hai cát tuyến bất kì những đoạn thẳng tương ứng tỉ lệ.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Chứng minh $a \\parallel (Q)$ bằng cách suy ra từ $(P) \\parallel (Q)$ và $a \\subset (P)$ (rất nhanh trong bài thi!).</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Nhớ kiểm tra 2 đường thẳng trong $(P)$ phải <strong>cắt nhau</strong> (không được lấy 2 đường song song).</p>',
          trap: 'Chỉ cần $a, b \\subset (P)$ cùng song song $(Q)$ là kết luận $(P) \\parallel (Q)$ — <strong>SAI</strong> nếu thiếu điều kiện $a, b$ <strong>cắt nhau</strong>!'
        },
        {
          id: 'ch4_l14',
          lessonNumber: 14,
          title: 'Bài 14: Phép chiếu song song',
          theoryHtml:
            '<p>Phép chiếu song song theo phương $l$ lên mặt phẳng $(P)$ (với $l$ cắt $(P)$):</p>' +
            '<ul>' +
            '<li>Bảo toàn: sự thẳng hàng, thứ tự điểm, tính song song, và <strong>tỉ số độ dài của 2 đoạn thẳng cùng nằm trên một đường thẳng hoặc song song</strong>.</li>' +
            '<li>Không bảo toàn: góc, độ dài đoạn thẳng (nói chung), tính vuông góc.</li>' +
            '</ul>',
          methodsHtml:
            '<ul>' +
            '<li>Hình biểu diễn của hình vuông, chữ nhật, thoi, bình hành đều là <strong>hình bình hành</strong>.</li>' +
            '<li>Hình biểu diễn của đường tròn là <strong>đường elip</strong>.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Phép chiếu trực giao trong Phòng 3D chính là một phép chiếu song song với phương chiếu vuông góc với màn hình!</p>',
          trap: 'Tưởng rằng phép chiếu song song bảo toàn góc vuông hoặc tỉ số hai đoạn thẳng không song song.'
        }
      ],
      flashcards: [
        { id: 'fc_ch4_1', front: 'Hai đường thẳng không có điểm chung trong không gian thì?', back: 'Song song hoặc chéo nhau', note: 'Hai đường thẳng chéo nhau không cùng thuộc một mặt phẳng.', trap: 'Đừng quên trường hợp chéo nhau.' },
        { id: 'fc_ch4_2', front: 'Điều kiện để $(P) \\parallel (Q)$', back: '$(P)$ chứa hai đường thẳng **cắt nhau** cùng song song với $(Q)$', note: 'Đủ 2 yếu tố: cắt nhau + song song $(Q)$.', trap: 'Hai đường song song thì không đủ!' },
        { id: 'fc_ch4_3', front: 'Điều kiện để $d \\parallel (P)$', back: '$d \\not\\subset (P)$ và $d \\parallel d\'$ với $d\' \\subset (P)$', note: 'Ba điều kiện ngắn gọn.', trap: 'Quên ghi $d \\not\\subset (P)$.' },
        { id: 'fc_ch4_4', front: 'Phép chiếu song song bảo toàn đại lượng nào?', back: 'Tính thẳng hàng, song song, và tỉ số đoạn thẳng cùng phương', note: 'Không bảo toàn góc vuông nói chung.', trap: 'Hình vuông chiếu song song thành hình bình hành.' },
        { id: 'fc_ch4_5', front: 'Giao tuyến của $(P) \\supset a, (Q) \\supset b$ khi $a \\parallel b$', back: 'Giao tuyến $c$ (nếu có) song song với cả $a$ và $b$', note: 'Rất hay dùng để dựng thiết diện hình chóp.', trap: 'Hai mặt phẳng phải có ít nhất 1 điểm chung thì mới có giao tuyến.' }
      ],
      questions: [
        {
          id: 'q_ch4_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Trong không gian, hai đường thẳng không có điểm chung thì:',
          options: ['Luôn song song', 'Chéo nhau hoặc song song', 'Cắt nhau', 'Trùng nhau'],
          answer: 1,
          hint: 'Nhớ có 4 vị trí tương đối trong không gian.',
          trap: 'Bẫy kinh điển: quên trường hợp chéo nhau.',
          explanation: 'Hai đường thẳng không có điểm chung có thể đồng phẳng (song song) hoặc không đồng phẳng (chéo nhau). Chọn **B**.'
        },
        {
          id: 'q_ch4_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho hình chóp $S.ABCD$ đáy $ABCD$ là hình bình hành. Giao tuyến của hai mặt phẳng $(SAB)$ và $(SCD)$ là đường thẳng:',
          options: ['Đi qua $S$ và song song với $AB$', 'Đi qua $S$ và song song với $AD$', 'Là đường thẳng $SO$', 'Là đường thẳng $AC$'],
          answer: 0,
          hint: 'Ta có $S$ chung, $AB \\parallel CD$, $AB \\subset (SAB), CD \\subset (SCD)$.',
          trap: 'Đừng nhầm với giao tuyến $(SAD)$ và $(SBC)$ là đường song song $AD$.',
          explanation: 'Theo hệ quả định lí giao tuyến: giao tuyến qua $S$ và song song với $AB, CD$. Chọn **A**.'
        },
        {
          id: 'q_ch4_m3', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình bình hành tâm $O$. Gọi $M, N$ lần lượt là trung điểm $SA, SD$. Đường thẳng $MN$ song song với mặt phẳng nào dưới đây?',
          options: ['$(SAD)$', '$(SBC)$', '$(SAC)$', '$(SBD)$'],
          answer: 1,
          hint: '$MN$ là đường trung bình của $\\triangle SAD \\Rightarrow MN \\parallel AD$.',
          trap: '$MN$ nằm trong $(SAD)$ nên không song song $(SAD)$.',
          explanation: '$MN \\parallel AD \\parallel BC$ và $BC \\subset (SBC)$, $MN \\not\\subset (SBC) \\Rightarrow MN \\parallel (SBC)$. Chọn **B**.'
        },
        {
          id: 'q_ch4_m4', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Khẳng định nào sau đây là **SAI** về phép chiếu song song?',
          options: [
            'Biến ba điểm thẳng hàng thành ba điểm thẳng hàng.',
            'Biến hai đường thẳng song song thành hai đường thẳng song song (hoặc trùng).',
            'Biến hình vuông thành hình vuông.',
            'Giữ nguyên tỉ số độ dài hai đoạn thẳng cùng nằm trên một đường thẳng.'
          ],
          answer: 2,
          hint: 'Phép chiếu song song không bảo toàn góc vuông.',
          trap: 'Chỉ hình bình hành mới chắc chắn bảo toàn.',
          explanation: 'Hình biểu diễn của hình vuông qua phép chiếu song song là hình bình hành. Chọn **C**.'
        },
        {
          id: 'q_ch4_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình thang $ABCD$ ($AD \\parallel BC$, $AD = 2BC$). Gọi $M, N$ lần lượt là trung điểm của $SA, SD$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Đường thẳng $MN$ song song với $BC$.', answer: true, explain: '$MN \\parallel AD$ và $AD \\parallel BC \\Rightarrow MN \\parallel BC$.' },
            { label: 'b', text: 'Tứ giác $BCNM$ là hình bình hành.', answer: true, explain: '$MN = \\frac{1}{2}AD = BC$ và $MN \\parallel BC$ nên $BCNM$ là hình bình hành.' },
            { label: 'c', text: 'Giao tuyến của $(MBC)$ và $(SAD)$ là đường thẳng $MN$.', answer: true, explain: '$M, N$ đều thuộc cả $(SAD)$ và mặt phẳng chứa $BC, M$ vì $MN \\parallel BC$.' },
            { label: 'd', text: 'Hai đường thẳng $MB$ và $CD$ song song nhau.', answer: false, explain: '$MB$ và $CD$ không đồng phẳng nên chéo nhau (vì $MN$ cắt $SD$ không cho $MB \\parallel CD$).' }
          ],
          trap: 'Luôn kiểm tra cả 2 điều kiện song song và bằng nhau khi chứng minh hình bình hành.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch4_s1', type: 'short_answer', difficulty: 'Nhận biết',
          stem: 'Một hình tứ diện $S.ABC$ có tất cả bao nhiêu cạnh?',
          answer: 6, tolerance: 0.01,
          hint: 'Đếm 3 cạnh đáy + 3 cạnh bên.',
          trap: 'Không đếm trùng cạnh.',
          explanation: 'Tứ diện có 4 đỉnh, số cạnh là $C_4^2 = 6$. Đáp số: **6**.'
        },
        {
          id: 'q_ch4_s2', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Cho hình chóp $S.ABCD$ đáy là hình thang có $AD = 8, BC = 4$ ($AD \\parallel BC$). Gọi $M, N$ là trung điểm $SA, SD$. Tính độ dài đoạn $MN$.',
          answer: 4, tolerance: 0.01,
          hint: '$MN$ là đường trung bình của $\\triangle SAD$.',
          trap: 'Độ dài $MN$ phụ thuộc $AD$, không phải $BC+AD$.',
          explanation: '$MN = \\frac{1}{2}AD = \\frac{8}{2} = 4$. Đáp số: **4**.'
        },
        {
          id: 'q_ch4_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Gọi $M, N$ lần lượt là trung điểm của $SA, SB$. Chứng minh rằng $(OMN) \\parallel (SCD)$.',
          hint: 'Chứng minh $MN \\parallel (SCD)$ và $MO \\parallel (SCD)$ (hoặc $NO \\parallel (SCD)$).',
          trap: 'Ghi đủ điều kiện $MN, MO$ cắt nhau tại $M$ và cùng nằm trong $(OMN)$.',
          rubric: [
            'Chứng minh $MN \\parallel AB \\parallel CD \\Rightarrow MN \\parallel (SCD)$ (0,4đ)',
            'Chứng minh $MO \\parallel SC$ (đường trung bình $\\triangle SAC$) $\\Rightarrow MO \\parallel (SCD)$ (0,4đ)',
            'Nêu $MN \\cap MO = M$ suy ra $(OMN) \\parallel (SCD)$ (0,2đ)'
          ],
          explanation: 'Trong $\\triangle SAB$, $MN \\parallel AB \\parallel CD \\Rightarrow MN \\parallel (SCD)$. Trong $\\triangle SAC$, $O$ là trung điểm $AC$, $M$ là trung điểm $SA$ nên $MO \\parallel SC \\Rightarrow MO \\parallel (SCD)$. Vì $MN, MO \\subset (OMN)$ và cắt nhau tại $M$ nên $(OMN) \\parallel (SCD)$.'
        }
      ]
    },

    /* ===================== CHƯƠNG V (Bài 15 → 17) ===================== */
    {
      id: 'ch5',
      number: 'Chương V',
      semester: 'HK I',
      title: 'Giới hạn. Hàm số liên tục',
      category: 'Đại số & Giải tích',
      subtitle: 'Giới hạn dãy số, giới hạn hàm số, dạng vô định và tính liên tục',
      lessons: [
        {
          id: 'ch5_l15',
          lessonNumber: 15,
          title: 'Bài 15: Giới hạn của dãy số',
          theoryHtml:
            '<div class="formula-block">$$\\lim\\frac{1}{n^k} = 0\\;(k \\in \\mathbb{N}^*),\\qquad \\lim q^n = 0\\;(|q| < 1),\\qquad \\lim\\frac{a n^k + \\cdots}{b n^m + \\cdots}$$</div>' +
            '<ul>' +
            '<li>Nếu $k < m$: giới hạn bằng $0$.</li>' +
            '<li>Nếu $k = m$: giới hạn bằng $\\frac{a}{b}$.</li>' +
            '<li>Nếu $k > m$: giới hạn là $+\\infty$ hoặc $-\\infty$ (tùy dấu $\\frac{a}{b}$).</li>' +
            '</ul>',
          methodsHtml:
            '<ul>' +
            '<li>Dạng $\\frac{\\infty}{\\infty}$: chia cả tử và mẫu cho $n$ lũy thừa cao nhất.</li>' +
            '<li>Dạng $\\infty - \\infty$ chứa căn: nhân và chia với biểu thức liên hợp.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Nhập biểu thức theo $x$, nhấn <kbd>CALC</kbd>, gán <code>x = 10^6</code> (hoặc <code>1000</code> nếu có $q^n$) để kiểm tra kết quả giới hạn.</p>',
          trap: 'Với dãy chứa $a^n, b^n$, chia cả tử và mẫu cho cơ số lớn nhất (tuyệt đối $|q|$ lớn nhất).'
        },
        {
          id: 'ch5_l16',
          lessonNumber: 16,
          title: 'Bài 16: Giới hạn của hàm số',
          theoryHtml:
            '<p>Các dạng vô định thường gặp: $\\frac{0}{0}, \\frac{\\infty}{\\infty}, \\infty - \\infty, 0\\cdot\\infty$.</p>' +
            '<div class="formula-block">$$\\sqrt{x^2} = |x| = \\begin{cases} x & \\text{khi } x \\to +\\infty \\\\ -x & \\text{khi } x \\to -\\infty \\end{cases}$$</div>' +
            '<p>Giới hạn tồn tại tại $x_0$ khi và chỉ khi $\\lim_{x\\to x_0^+} f(x) = \\lim_{x\\to x_0^-} f(x)$.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Dạng $\\frac{0}{0}$: phân tích đa thức thành nhân tử $(x - x_0)$ hoặc nhân liên hợp rồi rút gọn.</li>' +
            '<li>Dạng $\\frac{\\infty}{\\infty}$ khi $x \\to -\\infty$: rút $x$ ra khỏi căn PHẢI thêm dấu trừ ($\\sqrt{x^2} = -x$).</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng <kbd>CALC</kbd>: khi $x \\to 2^+$ nhập <code>2 + 10^-6</code>; khi $x \\to 2^-$ nhập <code>2 - 10^-6</code>; khi $x \\to -\\infty$ nhập <code>-10^6</code>.</p>',
          trap: 'Cực kì hay sai: đưa $x$ ra ngoài căn khi $x \\to -\\infty$ mà quên dấu trừ $\\sqrt{x^2} = -x$!'
        },
        {
          id: 'ch5_l17',
          lessonNumber: 17,
          title: 'Bài 17: Hàm số liên tục',
          theoryHtml:
            '<p>Hàm số $f(x)$ liên tục tại $x_0$ khi và chỉ khi: (1) $f(x)$ xác định tại $x_0$; (2) $\\lim_{x\\to x_0} f(x)$ tồn tại; (3) $\\lim_{x\\to x_0} f(x) = f(x_0)$.</p>' +
            '<p><strong>Định lí giá trị trung gian:</strong> Nếu $f$ liên tục trên $[a; b]$ và $f(a)\\cdot f(b) < 0$ thì phương trình $f(x) = 0$ có <strong>ít nhất một nghiệm</strong> trong khoảng $(a; b)$.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Tìm tham số $m$ để hàm từng nhánh liên tục tại $x_0$: cho $\\lim_{x\\to x_0^+} f(x) = \\lim_{x\\to x_0^-} f(x) = f(x_0)$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Chứng minh PT có nghiệm trong $(a;b)$: dùng <strong>TABLE</strong> quét tìm hai giá trị $f(c)$ và $f(d)$ trái dấu.</p>',
          trap: 'Quên kiểm tra hàm số có xác định tại $x_0$ trước khi xét giới hạn, hoặc ghi sai dấu ngoặc (nghiêm nằm trong khoảng mở $(a; b)$).'
        }
      ],
      flashcards: [
        { id: 'fc_ch5_1', front: '$\\lim_{x \\to -\\infty} \\frac{\\sqrt{x^2 + 1}}{x} = ?$', back: '$-1$', note: 'Vì $x < 0$ nên $\\sqrt{x^2} = |x| = -x$.', trap: 'Rất nhiều bạn nhầm ra $+1$!' },
        { id: 'fc_ch5_2', front: 'Điều kiện $f(x)$ liên tục tại $x_0$', back: '$\\lim_{x\\to x_0} f(x) = f(x_0)$', note: 'Nếu hàm 2 nhánh thì cần giới hạn trái = phải = $f(x_0)$.', trap: 'Đủ 3 bước: xác định, giới hạn, bằng nhau.' },
        { id: 'fc_ch5_3', front: '$\\lim_{n\\to\\infty} \\frac{a n^k + \\cdots}{b n^k + \\cdots}$', back: '$\\frac{a}{b}$', note: 'Bậc tử bằng bậc mẫu: lấy tỉ số hệ số cao nhất.', trap: 'Chỉ áp dụng khi cùng bậc cao nhất.' },
        { id: 'fc_ch5_4', front: '$\\lim q^n$ khi $|q| < 1$', back: '$0$', note: 'VD: $\\lim (0{,}5)^n = 0$, $\\lim (-\\frac{2}{3})^n = 0$.', trap: 'Nếu $q = -1$ thì dãy không có giới hạn.' },
        { id: 'fc_ch5_5', front: 'Định lí chứng minh PT $f(x)=0$ có nghiệm trong $(a;b)$', back: '$f(x)$ liên tục trên $[a;b]$ và $f(a)\\cdot f(b) < 0$', note: 'Khi đó tồn tại ít nhất 1 nghiệm $c \\in (a;b)$.', trap: 'Phải nêu rõ câu "hàm số liên tục trên $[a;b]$".' }
      ],
      questions: [
        {
          id: 'q_ch5_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Giá trị của $\\lim\\frac{3n^2 - n + 1}{2n^2 + 5}$ bằng:',
          options: ['$\\frac{3}{2}$', '$0$', '$\\frac{1}{5}$', '$+\\infty$'],
          answer: 0,
          hint: 'Bậc tử bằng bậc mẫu ($n^2$).',
          trap: 'Không nhìn vào hệ số tự do $\\frac{1}{5}$.',
          explanation: 'Chia cả tử và mẫu cho $n^2$, được $\\frac{3 - 1/n + 1/n^2}{2 + 5/n^2} \\to \\frac{3}{2}$. Chọn **A**.'
        },
        {
          id: 'q_ch5_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Giá trị của $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$ bằng:',
          options: ['$0$', '$2$', '$4$', '$+\\infty$'],
          answer: 2,
          hint: 'Phân tích $x^2 - 4 = (x - 2)(x + 2)$.',
          trap: 'Dạng $\\frac{0}{0}$ phải khử nhân tử chung trước khi thay số.',
          explanation: '$\\lim_{x\\to 2}(x + 2) = 4$. Chọn **C**.'
        },
        {
          id: 'q_ch5_m3', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Giá trị của $\\lim_{x \\to -\\infty} \\frac{\\sqrt{4x^2 + 1}}{x - 3}$ bằng:',
          options: ['$2$', '$-2$', '$4$', '$-4$'],
          answer: 1,
          hint: 'Khi $x \\to -\\infty$, $\\sqrt{x^2} = -x$.',
          trap: 'Bẫy cực nặng: quên dấu âm khi rút $x$ ra khỏi căn!',
          explanation: '$\\frac{|x|\\sqrt{4 + 1/x^2}}{x(1 - 3/x)} = \\frac{-x\\sqrt{4 + 1/x^2}}{x(1 - 3/x)} \\to -2$. Chọn **B**.'
        },
        {
          id: 'q_ch5_m4', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Tìm $m$ để hàm số $f(x) = \\begin{cases} \\frac{x^2 - 1}{x - 1} & \\text{khi } x \\neq 1 \\\\ m & \\text{khi } x = 1 \\end{cases}$ liên tục tại $x = 1$.',
          options: ['$m = 0$', '$m = 1$', '$m = 2$', '$m = -1$'],
          answer: 2,
          hint: 'Cho $m = \\lim_{x\\to 1} f(x)$.',
          trap: 'Đừng thay trực tiếp $x=1$ vào $\\frac{x^2-1}{x-1}$.',
          explanation: '$\\lim_{x\\to 1} \\frac{(x-1)(x+1)}{x-1} = \\lim_{x\\to 1}(x+1) = 2 \\Rightarrow m = 2$. Chọn **C**.'
        },
        {
          id: 'q_ch5_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hàm số $f(x) = \\frac{x^2 - 3x + 2}{x - 1}$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Hàm số xác định tại $x = 1$.', answer: false, explain: 'Mẫu số bằng $0$ tại $x = 1$.' },
            { label: 'b', text: '$\\lim_{x \\to 1} f(x) = -1$.', answer: true, explain: '$\\frac{(x-1)(x-2)}{x-1} = x - 2 \\to 1 - 2 = -1$.' },
            { label: 'c', text: 'Hàm số liên tục trên khoảng $(1; +\\infty)$.', answer: true, explain: 'Trên $(1; +\\infty)$ hàm là phân thức có mẫu khác $0$ nên liên tục.' },
            { label: 'd', text: '$\\lim_{x \\to +\\infty} f(x) = 1$.', answer: false, explain: 'Bậc tử lớn hơn bậc mẫu ($x-2$) nên $\\lim_{x\\to+\\infty} f(x) = +\\infty$.' }
          ],
          trap: 'Hàm rút gọn thành $x-2$ chỉ đúng khi $x \\neq 1$.',
          explanation: 'Kết quả: a Sai, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch5_s1', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Tính $\\lim\\frac{6n - 5}{2n + 3}$.',
          answer: 3, tolerance: 0.01,
          hint: 'Lấy tỉ số hệ số của $n$.',
          trap: 'Bỏ qua hằng số $-5$ và $+3$.',
          explanation: '$\\lim\\frac{6 - 5/n}{2 + 3/n} = \\frac{6}{2} = 3$. Đáp số: **3**.'
        },
        {
          id: 'q_ch5_s2', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Tính $\\lim_{x \\to -\\infty} \\frac{\\sqrt{9x^2 + x}}{2x}$.',
          answer: -1.5, tolerance: 0.01,
          hint: 'Chú ý dấu âm khi $x \\to -\\infty$.',
          trap: 'Đáp án là $-1{,}5$, KHÔNG phải $+1{,}5$.',
          explanation: '$\\frac{-x\\sqrt{9 + 1/x}}{2x} \\to -\\frac{3}{2} = -1{,}5$. Khi thi thật tô **-1,5**.'
        },
        {
          id: 'q_ch5_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Chứng minh phương trình $x^3 + x - 1 = 0$ có ít nhất một nghiệm thuộc khoảng $(0; 1)$.',
          hint: 'Đặt $f(x) = x^3 + x - 1$, tính $f(0)$ và $f(1)$.',
          trap: 'Phải khẳng định $f(x)$ là hàm đa thức nên liên tục trên $[0; 1]$.',
          rubric: [
            'Nêu $f(x)$ liên tục trên $[0; 1]$ (0,25đ)',
            'Tính $f(0) = -1 < 0$ và $f(1) = 1 > 0$ (0,5đ)',
            'Kết luận $f(0)\\cdot f(1) < 0 \\Rightarrow$ PT có ít nhất 1 nghiệm trong $(0; 1)$ (0,25đ)'
          ],
          explanation: 'Vì $f(x) = x^3 + x - 1$ là hàm đa thức nên liên tục trên $[0; 1]$. Ta có $f(0) = -1$, $f(1) = 1 \\Rightarrow f(0)\\cdot f(1) = -1 < 0$. Theo định lí giá trị trung gian, phương trình có ít nhất 1 nghiệm trong $(0; 1)$.'
        }
      ]
    },

    /* ===================== CHƯƠNG VI (Bài 18 → 21) ===================== */
    {
      id: 'ch6',
      number: 'Chương VI',
      semester: 'HK II',
      title: 'Hàm số mũ và hàm số lôgarit',
      category: 'Đại số & Giải tích',
      subtitle: 'Lũy thừa thực, lôgarit, đồ thị đối xứng y = x và phương trình/BPT',
      lessons: [
        {
          id: 'ch6_l18',
          lessonNumber: 18,
          title: 'Bài 18: Lũy thừa với số mũ thực',
          theoryHtml:
            '<div class="formula-block">$$a^m \\cdot a^n = a^{m+n},\\qquad \\frac{a^m}{a^n} = a^{m-n},\\qquad (a^m)^n = a^{m\\cdot n},\\qquad \\sqrt[n]{a^m} = a^{\\frac{m}{n}}\\;(a > 0)$$</div>' +
            '<p>Điều kiện cơ số: mũ nguyên dương ($a \\in \\mathbb{R}$); mũ $0$ hoặc nguyên âm ($a \\neq 0$); mũ không nguyên ($a > 0$).</p>',
          methodsHtml:
            '<ul>' +
            '<li>Đưa các căn thức về dạng lũy thừa số mũ hữu tỉ rồi cộng/trừ số mũ cùng cơ số.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Kiểm tra nhanh rút gọn biểu thức chứa $a$ bằng cách gán $a = 2$ (hoặc $3$) rồi bấm $(\\text{Đề}) - (\\text{Đáp án})$.</p>',
          trap: 'Quên điều kiện $a > 0$ khi viết căn bậc $n$ thành lũy thừa $a^{m/n}$.'
        },
        {
          id: 'ch6_l19',
          lessonNumber: 19,
          title: 'Bài 19: Lôgarit',
          theoryHtml:
            '<p>Với $a > 0, a \\neq 1, b > 0$: $\\log_a b = c \\Leftrightarrow a^c = b$.</p>' +
            '<div class="formula-block">$$\\log_a(xy) = \\log_a x + \\log_a y,\\qquad \\log_a\\left(\\frac{x}{y}\\right) = \\log_a x - \\log_a y,\\qquad \\log_a(b^\\alpha) = \\alpha\\log_a b$$</div>' +
            '<div class="formula-block">$$\\log_{a^\\beta} b = \\frac{1}{\\beta}\\log_a b,\\qquad \\log_a b = \\frac{\\log_c b}{\\log_c a}$$</div>',
          methodsHtml:
            '<ul>' +
            '<li>Chuyển mọi lôgarit về cùng một cơ số chung bằng công thức đổi cơ số.</li>' +
            '<li>Nhớ: $\\ln x = \\log_e x$ và $\\lg x = \\log_{10} x$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Phím <kbd>log</kbd> cơ số bất kì trên Casio fx-580VN X tính trực tiếp $\\log_a b$. Có thể kiểm tra biểu thức bằng <kbd>CALC</kbd> với số dương bất kì.</p>',
          trap: 'Nhầm $\\log_a(x + y) = \\log_a x + \\log_a y$ — <strong>SAI NGHIÊM TRỌNG</strong>! Phép cộng bên ngoài là phép <strong>nhân</strong> bên trong.'
        },
        {
          id: 'ch6_l20',
          lessonNumber: 20,
          title: 'Bài 20: Hàm số mũ và hàm số lôgarit',
          theoryHtml:
            '<ul>' +
            '<li>$y = a^x$: TXĐ $\\mathbb{R}$, TGT $(0; +\\infty)$, đi qua $(0; 1)$.</li>' +
            '<li>$y = \\log_a x$: TXĐ $(0; +\\infty)$, TGT $\\mathbb{R}$, đi qua $(1; 0)$.</li>' +
            '<li>Nếu $a > 1$: cả hai hàm <strong>đồng biến</strong>. Nếu $0 < a < 1$: cả hai hàm <strong>nghịch biến</strong>.</li>' +
            '<li>Đồ thị $y = a^x$ và $y = \\log_a x$ đối xứng nhau qua đường phân giác $y = x$.</li>' +
            '</ul>',
          methodsHtml:
            '<ul>' +
            '<li>Tìm TXĐ của $y = \\log_a[u(x)]$: giải $u(x) > 0$.</li>' +
            '<li>So sánh cơ số trên đồ thị: vẽ đường ngang $y = 1$ (cho $\\log$) hoặc đường dọc $x = 1$ (cho mũ).</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Kéo thanh trượt cơ số $a$ trong <strong>Xưởng Đồ Thị 2D</strong> để thấy ngay sự đảo chiều khi $a$ vượt qua mốc $1$.</p>',
          trap: 'Nhầm cơ số $0 < a < 1$ vẫn đồng biến như $a > 1$.',
          labLink: { tab: 'graph2d', mode: 'explog', label: 'Mở đồ thị đối xứng Mũ & Lôgarit' }
        },
        {
          id: 'ch6_l21',
          lessonNumber: 21,
          title: 'Bài 21: Phương trình, bất phương trình mũ và lôgarit',
          theoryHtml:
            '<div class="formula-block">$$a^{f(x)} = a^{g(x)} \\Leftrightarrow f(x) = g(x),\\qquad \\log_a f(x) = \\log_a g(x) \\Leftrightarrow \\begin{cases} f(x) > 0 \\\\ f(x) = g(x) \\end{cases}$$</div>' +
            '<p><strong>Bất phương trình:</strong> Khi $a > 1$: <em>giữ nguyên chiều</em> bất đẳng thức. Khi $0 < a < 1$: <strong>đảo chiều</strong> bất đẳng thức!</p>',
          methodsHtml:
            '<ul>' +
            '<li>Đưa về cùng cơ số hoặc đặt ẩn phụ $t = a^x$ ($t > 0$), $t = \\log_a x$ ($t \\in \\mathbb{R}$).</li>' +
            '<li>Luôn đặt ĐKXĐ <strong>TRƯỚC</strong> khi bỏ $\\log_a$ và đối chiếu lại khi kết luận tập nghiệm!</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng <kbd>SHIFT</kbd> <kbd>CALC</kbd> (SOLVE) để thử nhanh nghiệm PT mũ/lôgarit, nhưng luôn kiểm tra lại ĐKXĐ.</p>',
          trap: 'Hai bẫy kinh điển: (1) Quên ĐKXĐ biểu thức trong $\\log$ phải $> 0$; (2) Quên <strong>đảo chiều</strong> BPT khi cơ số $0 < a < 1$ (như $\\frac{1}{2}, \\frac{1}{3}, 0{,}5$).'
        }
      ],
      flashcards: [
        { id: 'fc_ch6_1', front: '$\\log_a(x\\cdot y) = ?$ ($x, y > 0$)', back: '$\\log_a x + \\log_a y$', note: 'Tích bên trong = tổng bên ngoài.', trap: 'Không áp dụng cho $\\log_a(x + y)$.' },
        { id: 'fc_ch6_2', front: 'Đổi cơ số $\\log_a b$ sang cơ số $c$', back: '$\\log_a b = \\frac{\\log_c b}{\\log_c a}$', note: 'VD: $\\log_4 8 = \\frac{\\log_2 8}{\\log_2 4} = \\frac{3}{2}$.', trap: 'Nhớ $b$ trên tử, $a$ dưới mẫu.' },
        { id: 'fc_ch6_3', front: 'Quy tắc chiều BPT $\\log_{0,5} x > 2$', back: '$0 < x < (0{,}5)^2 = 0{,}25$', note: 'Cơ số $0{,}5 \\in (0;1)$ nên đổi chiều $>$ thành $<$.', trap: 'Đừng quên kèm $x > 0$!' },
        { id: 'fc_ch6_4', front: 'Tính đối xứng đồ thị $y = a^x$ và $y = \\log_a x$', back: 'Đối xứng qua đường thẳng $y = x$', note: 'Điểm $(0;1)$ đối xứng với $(1;0)$.', trap: 'Không đối xứng qua trục $Oy$.' },
        { id: 'fc_ch6_5', front: 'ĐKXĐ của $y = \\log_a(x - 3)$', back: '$x - 3 > 0 \\Leftrightarrow x > 3$', note: 'Biểu thức lấy lôgarit phải dương chặt.', trap: 'Không được lấy dấu $\\ge$!' }
      ],
      questions: [
        {
          id: 'q_ch6_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Với $a > 0, a \\neq 1$, giá trị của $\\log_a(a^3)$ bằng:',
          options: ['$3$', '$\\frac{1}{3}$', '$a^3$', '$1$'],
          answer: 0,
          hint: 'Dùng $\\log_a(a^\\alpha) = \\alpha$.',
          trap: 'Đừng nhầm với $\\log_{a^3} a = \\frac{1}{3}$.',
          explanation: '$\\log_a(a^3) = 3\\log_a a = 3$. Chọn **A**.'
        },
        {
          id: 'q_ch6_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Tập xác định của hàm số $y = \\log_2(3 - x)$ là:',
          options: ['$(-\\infty; 3)$', '$(-\\infty; 3]$', '$(3; +\\infty)$', '$\\mathbb{R} \\setminus \\{3\\}$'],
          answer: 0,
          hint: 'Đặt $3 - x > 0$.',
          trap: 'Chú ý dấu ngoặc tròn vì biểu thức trong log phải dương chặt.',
          explanation: '$3 - x > 0 \\Leftrightarrow x < 3 \\Rightarrow D = (-\\infty; 3)$. Chọn **A**.'
        },
        {
          id: 'q_ch6_m3', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Nghiệm của phương trình $2^{x-1} = 8$ là:',
          options: ['$x = 2$', '$x = 3$', '$x = 4$', '$x = 5$'],
          answer: 2,
          hint: 'Viết $8 = 2^3$.',
          trap: 'Đừng quên cộng $1$ sau khi giải $x - 1 = 3$.',
          explanation: '$2^{x-1} = 2^3 \\Leftrightarrow x - 1 = 3 \\Leftrightarrow x = 4$. Chọn **C**.'
        },
        {
          id: 'q_ch6_m4', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Tập nghiệm của bất phương trình $\\left(\\frac{1}{2}\\right)^x \\ge \\frac{1}{8}$ là:',
          options: ['$[3; +\\infty)$', '$(-\\infty; 3]$', '$(0; 3]$', '$(-\\infty; 3)$'],
          answer: 1,
          hint: 'Cơ số $\\frac{1}{2} \\in (0; 1)$ nên BPT ĐẢO chiều!',
          trap: 'Bẫy mất điểm hàng đầu: quên đảo chiều khi $0 < a < 1$.',
          explanation: '$\\left(\\frac{1}{2}\\right)^x \\ge \\left(\\frac{1}{2}\\right)^3 \\Leftrightarrow x \\le 3$. Chọn **B**.'
        },
        {
          id: 'q_ch6_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hàm số $y = \\log_{0,5} x$. Xét tính đúng sai của các mệnh đề sau:',
          statements: [
            { label: 'a', text: 'Tập xác định của hàm số là $(0; +\\infty)$.', answer: true, explain: 'Hàm lôgarit luôn xác định khi $x > 0$.' },
            { label: 'b', text: 'Hàm số đồng biến trên $(0; +\\infty)$.', answer: false, explain: 'Cơ số $0{,}5 \\in (0; 1)$ nên hàm số nghịch biến.' },
            { label: 'c', text: 'Đồ thị hàm số đi qua điểm $(1; 0)$.', answer: true, explain: '$\\log_{0,5} 1 = 0$.' },
            { label: 'd', text: 'Đồ thị nhận trục $Ox$ làm tiệm cận đứng.', answer: false, explain: 'Tiệm cận đứng là trục $Oy$ ($x = 0$).' }
          ],
          trap: 'Nhầm lẫn giữa $y = a^x$ (tiệm cận ngang $Ox$) và $y = \\log_a x$ (tiệm cận đứng $Oy$).',
          explanation: 'Kết quả: a Đúng, b Sai, c Đúng, d Sai.'
        },
        {
          id: 'q_ch6_tf2', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Xét phương trình $\\log_2(x - 1) + \\log_2(x + 1) = 3$. Các khẳng định sau đúng hay sai?',
          statements: [
            { label: 'a', text: 'Điều kiện xác định của phương trình là $x > 1$.', answer: true, explain: '$x - 1 > 0$ và $x + 1 > 0 \\Leftrightarrow x > 1$.' },
            { label: 'b', text: 'Sau khi đưa về dạng tích ta được $x^2 - 1 = 8$.', answer: true, explain: '$\\log_2[(x-1)(x+1)] = 3 \\Leftrightarrow x^2 - 1 = 2^3 = 8$.' },
            { label: 'c', text: 'Phương trình có hai nghiệm phân biệt $x = 3$ và $x = -3$.', answer: false, explain: '$x = -3$ bị loại vì không thỏa mãn điều kiện $x > 1$!' },
            { label: 'd', text: 'Tổng tất cả các nghiệm của phương trình bằng $3$.', answer: true, explain: 'Chỉ có nghiệm duy nhất $x = 3$.' }
          ],
          trap: 'Quên đối chiếu ĐKXĐ $x > 1$ để loại nghiệm $x = -3$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Sai, d Đúng.'
        },
        {
          id: 'q_ch6_s1', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Tính giá trị $A = \\log_2 8 + \\log_3 9$.',
          answer: 5, tolerance: 0.01,
          hint: '$8 = 2^3$, $9 = 3^2$.',
          trap: 'Không cộng cơ số.',
          explanation: '$A = 3 + 2 = 5$. Đáp số: **5**.'
        },
        {
          id: 'q_ch6_s2', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Giải phương trình $\\log_3(2x - 1) = 2$. Nhập nghiệm $x$.',
          answer: 5, tolerance: 0.01,
          hint: '$2x - 1 = 3^2 = 9$.',
          trap: 'Đừng viết $2x - 1 = 2\\cdot 3 = 6$!',
          explanation: '$2x - 1 = 9 \\Leftrightarrow 2x = 10 \\Leftrightarrow x = 5$ (thỏa $x > \\frac{1}{2}$). Đáp số: **5**.'
        },
        {
          id: 'q_ch6_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Giải bất phương trình $\\log_{\\frac{1}{3}}(2x - 1) > -2$.',
          hint: 'Đặt ĐKXĐ $2x - 1 > 0$, sau đó đổi chiều bất đẳng thức khi bỏ cơ số $\\frac{1}{3}$.',
          trap: 'Rất dễ quên vế $2x - 1 > 0$ dẫn đến tập nghiệm thiếu chặn dưới $\\frac{1}{2}$.',
          rubric: [
            'Đặt ĐKXĐ: $2x - 1 > 0 \\Leftrightarrow x > \\frac{1}{2}$ (0,25đ)',
            'Đổi chiều BPT đúng: $2x - 1 < \\left(\\frac{1}{3}\\right)^{-2} = 9 \\Leftrightarrow x < 5$ (0,5đ)',
            'Kết hợp ĐKXĐ kết luận $S = \\left(\\frac{1}{2}; 5\\right)$ (0,25đ)'
          ],
          explanation: 'ĐKXĐ: $x > \\frac{1}{2}$. Vì $0 < \\frac{1}{3} < 1$, ta có $2x - 1 < \\left(\\frac{1}{3}\\right)^{-2} = 9 \\Leftrightarrow x < 5$. Kết hợp ĐKXĐ được $S = \\left(\\frac{1}{2}; 5\\right)$.'
        }
      ]
    },

    /* ===================== CHƯƠNG VII (Bài 22 → 27) ===================== */
    {
      id: 'ch7',
      number: 'Chương VII',
      semester: 'HK II',
      title: 'Quan hệ vuông góc trong không gian',
      category: 'Hình học & Đo lường',
      subtitle: 'Vuông góc, góc đường-mặt, nhị diện, khoảng cách và thể tích khối chóp/lăng trụ',
      lessons: [
        {
          id: 'ch7_l22',
          lessonNumber: 22,
          title: 'Bài 22: Hai đường thẳng vuông góc',
          theoryHtml:
            '<p>Góc giữa hai đường thẳng $a, b$ trong không gian luôn thỏa mãn $0^\\circ \\le (a, b) \\le 90^\\circ$.</p>' +
            '<p>Muốn tính $(a, b)$, lấy điểm $O$ bất kì, kẻ $a\' \\parallel a, b\' \\parallel b$ cùng qua $O$; khi đó $(a, b) = (a\', b\')$. Nếu góc nhọn/vuông thì lấy chính nó; nếu góc tù thì lấy $180^\\circ$ trừ đi.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Định lí cô-sin trong tam giác phụ thường dùng khi góc không vuông.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Gặp góc tù $\\cos\\alpha < 0$, góc giữa 2 đường thẳng là $\\arccos|\\cos\\alpha| \\le 90^\\circ$.</p>',
          trap: 'Bẫy mất điểm: kết luận góc giữa hai đường thẳng là góc tù (VD $120^\\circ$)! Góc giữa 2 đường thẳng <strong>luôn $\\le 90^\\circ$</strong>.'
        },
        {
          id: 'ch7_l23',
          lessonNumber: 23,
          title: 'Bài 23: Đường thẳng vuông góc với mặt phẳng',
          theoryHtml:
            '<p><strong>Định lí dấu hiệu:</strong> Nếu $d$ vuông góc với <strong>hai đường thẳng cắt nhau</strong> $a, b$ cùng nằm trong $(P)$ thì $d \\perp (P)$.</p>' +
            '<p><strong>Định lí ba đường vuông góc:</strong> Cho $a \\subset (P)$, $b \\not\\subset (P)$ có hình chiếu $b\'$ trên $(P)$: $a \\perp b \\Leftrightarrow a \\perp b\'$.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Để chứng minh $d \\perp c$, thường chứng minh $d \\perp (P)$ chứa $c$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Mở <strong>Phòng Hình 3D</strong> và bật công tắc <em>Đường cao &amp; góc vuông</em> để quan sát trực quan $SA \\perp (ABCD)$ và $SO \\perp (ABCD)$.</p>',
          trap: 'Chỉ chứng minh $d$ vuông góc 1 đường trong $(P)$ là không đủ; bắt buộc phải là <strong>2 đường thẳng cắt nhau</strong>.',
          labLink: { tab: 'solid3d', mode: 'angle', label: 'Mở mô hình 3D Góc & đường cao' }
        },
        {
          id: 'ch7_l24',
          lessonNumber: 24,
          title: 'Bài 24: Phép chiếu vuông góc. Góc giữa đường thẳng và mặt phẳng',
          theoryHtml:
            '<p>Nếu $d$ không vuông góc với $(P)$, góc giữa $d$ và $(P)$ là góc giữa $d$ và hình chiếu vuông góc $d\'$ của nó lên $(P)$: $0^\\circ \\le (d, (P)) \\le 90^\\circ$.</p>' +
            '<div class="formula-block">$$\\sin(d, (P)) = \\frac{h}{l},\\qquad \\tan(d, (P)) = \\frac{h}{r}$$</div>',
          methodsHtml:
            '<ul>' +
            '<li>Tìm giao điểm $A = d \\cap (P)$.</li>' +
            '<li>Chọn $S \\in d$, hạ đường cao $SH \\perp (P)$ tại $H$.</li>' +
            '<li>Góc cần tìm chính là $\\widehat{SAH}$ trong tam giác vuông $SHA$!</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng <strong>Mô hình 3</strong> trong Phòng 3D để xem từng bước dựng tam giác vuông $SAH$.</p>',
          trap: 'Nhầm lẫn giữa góc $\\widehat{SAH}$ (góc với đáy) và $\\widehat{ASH}$ (phụ với góc cần tìm).',
          labLink: { tab: 'solid3d', mode: 'angle', label: 'Xem dựng góc cạnh bên – đáy' }
        },
        {
          id: 'ch7_l25',
          lessonNumber: 25,
          title: 'Bài 25: Hai mặt phẳng vuông góc',
          theoryHtml:
            '<p><strong>Dấu hiệu:</strong> $(P) \\perp (Q) \\Leftrightarrow$ $(P)$ chứa một đường thẳng $a$ vuông góc với $(Q)$.</p>' +
            '<p><strong>Góc phẳng nhị diện $[P, d, Q]$:</strong> Chọn $O \\in d$, kẻ $Ox \\subset (P), Oy \\subset (Q)$ cùng vuông góc với giao tuyến $d$; góc đó là $\\widehat{xOy} \\in [0^\\circ; 180^\\circ]$ (còn góc giữa 2 mặt phẳng luôn $\\le 90^\\circ$).</p>',
          methodsHtml:
            '<ul>' +
            '<li>Nếu $(P) \\perp (Q)$ theo giao tuyến $d$ thì mọi đường thẳng nằm trong $(P)$ vuông góc với $d$ đều vuông góc với $(Q)$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Xem <strong>Mô hình 4 (Nhị diện)</strong> trong Phòng 3D để hiểu trực quan 2 tia vuông góc giao tuyến.</p>',
          trap: 'Hai tia tạo góc giữa 2 mặt phẳng phải <strong>cùng vuông góc với giao tuyến tại cùng một điểm</strong>.',
          labLink: { tab: 'solid3d', mode: 'dihedral', label: 'Xem mô hình 3D Nhị diện' }
        },
        {
          id: 'ch7_l26',
          lessonNumber: 26,
          title: 'Bài 26: Khoảng cách',
          theoryHtml:
            '<p>Bài toán gốc: tìm khoảng cách $d$ từ chân đường cao $H$ đến mặt bên $(SBC)$ (với $SH = h \\perp (ABC)$).</p>' +
            '<div class="formula-block">$$\\frac{1}{d^2} = \\frac{1}{h^2} + \\frac{1}{k^2} \\implies d = \\frac{h\\cdot k}{\\sqrt{h^2 + k^2}}$$</div>' +
            '<p>Trong đó $k = HE$ là khoảng cách từ $H$ đến cạnh đáy $BC$, và $d = HF \\perp SE$.</p>',
          methodsHtml:
            '<ul>' +
            '<li><strong>Quy tắc 3 nét kẻ:</strong> (1) Kẻ $HE \\perp BC$ tại đáy; (2) Nối $SE$; (3) Kẻ $HF \\perp SE$ thì $HF = d(H, (SBC))$.</li>' +
            '<li>Nếu cần tìm khoảng cách từ điểm khác $M$, dùng tỉ số giao điểm của $MH$ với mặt phẳng $(SBC)$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Mở <strong>Mô hình 5 (Khoảng cách 3 nét kẻ)</strong> trong Phòng 3D để xoay và nhớ ngay vị trí $H, E, F$.</p>',
          trap: 'Kẻ thẳng từ $H$ vào trung điểm $BC$ khi $\\triangle HBC$ không cân tại $H$ là <strong>SAI</strong>!',
          labLink: { tab: 'solid3d', mode: 'distance', label: 'Xem 3 nét kẻ khoảng cách 3D' }
        },
        {
          id: 'ch7_l27',
          lessonNumber: 27,
          title: 'Bài 27: Thể tích',
          theoryHtml:
            '<div class="formula-block">$$V_{\\text{chóp}} = \\frac{1}{3} S_{\\text{đáy}} \\cdot h,\\qquad V_{\\text{lăng trụ}} = S_{\\text{đáy}} \\cdot h,\\qquad V_{\\text{chóp cụt đều}} = \\frac{1}{3} h (S_1 + S_2 + \\sqrt{S_1 S_2})$$</div>',
          methodsHtml:
            '<ul>' +
            '<li><strong>Hình chóp đều $S.ABC$ hoặc $S.ABCD$:</strong> Chân đường cao trùng tâm $O$ của đáy.</li>' +
            '<li><strong>Khối chóp $S.ABCD$ có mặt bên $(SAB) \\perp$ đáy:</strong> Đường cao $SH$ chính là đường cao của $\\triangle SAB$ hạ xuống giao tuyến $AB$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Nhớ gõ hệ số $\\frac{1}{3}$ cho khối chóp và kiểm tra diện tích đáy ($\\triangle$ đều cạnh $a$: $S = \\frac{a^2\\sqrt{3}}{4}$).</p>',
          trap: 'Quên nhân $\\frac{1}{3}$ khi tính thể tích khối chóp, hoặc tính nhầm $S_{\\text{đáy}}$ của tam giác đều.'
        }
      ],
      flashcards: [
        { id: 'fc_ch7_1', front: 'Góc giữa hai đường thẳng trong không gian thuộc đoạn nào?', back: '$[0^\\circ; 90^\\circ]$', note: 'Góc giữa đường và mặt cũng thuộc $[0^\\circ; 90^\\circ]$.', trap: 'Không bao giờ lấy góc tù.' },
        { id: 'fc_ch7_2', front: 'Công thức khoảng cách từ chân đường cao $H$ đến mặt bên', back: '$\\frac{1}{d^2} = \\frac{1}{h^2} + \\frac{1}{k^2}$', note: '$h = SH$, $k = d(H, \\text{cạnh đáy})$.', trap: 'Nhớ lấy căn khi tìm $d$, đừng quên nghịch đảo.' },
        { id: 'fc_ch7_3', front: 'Thể tích khối chóp $V_{\\text{chóp}}$', back: '$V = \\frac{1}{3} S_{\\text{đáy}} \\cdot h$', note: 'Còn khối lăng trụ: $V = S_{\\text{đáy}} \\cdot h$.', trap: 'Rất hay quên số $\\frac{1}{3}$.' },
        { id: 'fc_ch7_4', front: 'Điều kiện đường thẳng $d \\perp (P)$', back: '$d$ vuông góc với **2 đường thẳng cắt nhau** nằm trong $(P)$', note: 'Giúp suy ra $d$ vuông góc mọi đường trong $(P)$.', trap: '1 đường vuông góc là chưa đủ.' },
        { id: 'fc_ch7_5', front: 'Diện tích tam giác đều cạnh $a$', back: '$S = \\frac{a^2\\sqrt{3}}{4}$', note: 'Đường cao tam giác đều cạnh $a$: $h = \\frac{a\\sqrt{3}}{2}$.', trap: 'Nhầm mẫu $2$ với $4$.' }
      ],
      questions: [
        {
          id: 'q_ch7_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Cho khối chóp có diện tích đáy $B = 12\\text{ cm}^2$ và chiều cao $h = 5\\text{ cm}$. Thể tích khối chóp là:',
          options: ['$60\\text{ cm}^3$', '$20\\text{ cm}^3$', '$30\\text{ cm}^3$', '$17\\text{ cm}^3$'],
          answer: 1,
          hint: '$V = \\frac{1}{3}Bh$.',
          trap: 'Đừng quên nhân $\\frac{1}{3}$.',
          explanation: '$V = \\frac{1}{3}\\cdot 12\\cdot 5 = 20\\text{ cm}^3$. Chọn **B**.'
        },
        {
          id: 'q_ch7_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $a$, $SA \\perp (ABCD)$ và $SA = a$. Góc giữa $SC$ và mặt phẳng $(ABCD)$ thỏa mãn $\\tan\\alpha$ bằng:',
          options: ['$1$', '$\\frac{\\sqrt{2}}{2}$', '$\\sqrt{2}$', '$\\frac{1}{2}$'],
          answer: 1,
          hint: 'Hình chiếu của $SC$ lên $(ABCD)$ là $AC = a\\sqrt{2}$.',
          trap: 'Lấy nhầm cạnh đáy $AB = a$ thay vì đường chéo $AC = a\\sqrt{2}$.',
          explanation: '$\\tan\\widehat{SCA} = \\frac{SA}{AC} = \\frac{a}{a\\sqrt{2}} = \\frac{\\sqrt{2}}{2}$. Chọn **B**.'
        },
        {
          id: 'q_ch7_m3', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho hình lập phương $ABCD.A\'B\'C\'D\'$. Góc giữa hai đường thẳng $AC$ và $A\'D\'$ bằng:',
          options: ['$30^\\circ$', '$45^\\circ$', '$60^\\circ$', '$90^\\circ$'],
          answer: 1,
          hint: 'Vì $A\'D\' \\parallel AD$ nên $(AC, A\'D\') = (AC, AD)$.',
          trap: 'Phải tịnh tiến 2 đường chéo nhau về cùng 1 mặt phẳng.',
          explanation: '$(AC, A\'D\') = \\widehat{CAD} = 45^\\circ$ (góc đường chéo hình vuông). Chọn **B**.'
        },
        {
          id: 'q_ch7_m4', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $a$, $SA \\perp (ABCD)$ và $SA = a\\sqrt{3}$. Khoảng cách từ $A$ đến mặt phẳng $(SBD)$ được tính theo công thức $\\frac{1}{d^2} = \\frac{1}{SA^2} + \\frac{1}{AO^2}$. Với $a = 2$, $SA = 2\\sqrt{3}$, $AO = \\sqrt{2}$, $d$ gần nhất với:',
          options: ['$1{,}31$', '$1{,}73$', '$2{,}00$', '$0{,}95$'],
          answer: 0,
          hint: '$\\frac{1}{d^2} = \\frac{1}{12} + \\frac{1}{2} = \\frac{7}{12}$.',
          trap: 'Chân đường cao từ $A$ tới $BD$ là $O$, không phải $B$.',
          explanation: '$d = \\sqrt{\\frac{12}{7}} \\approx 1{,}31$. Chọn **A**.'
        },
        {
          id: 'q_ch7_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, $SA \\perp (ABCD)$ và $SA = a\\sqrt{2}$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: '$BC \\perp (SAB)$.', answer: true, explain: '$BC \\perp AB$ và $BC \\perp SA \\Rightarrow BC \\perp (SAB)$.' },
            { label: 'b', text: 'Góc giữa $SB$ và $(ABCD)$ bằng $\\widehat{SBA}$.', answer: true, explain: 'Hình chiếu của $SB$ lên $(ABCD)$ là $AB$.' },
            { label: 'c', text: 'Góc giữa $SC$ và $(ABCD)$ bằng $45^\\circ$.', answer: true, explain: '$\\tan\\widehat{SCA} = \\frac{SA}{AC} = \\frac{a\\sqrt{2}}{a\\sqrt{2}} = 1 \\Rightarrow 45^\\circ$.' },
            { label: 'd', text: 'Thể tích khối chóp $S.ABCD$ bằng $a^3\\sqrt{2}$.', answer: false, explain: '$V = \\frac{1}{3}a^2\\cdot a\\sqrt{2} = \\frac{a^3\\sqrt{2}}{3}$ (quên $\\frac{1}{3}$!).' }
          ],
          trap: 'Gặp thể tích khối chóp luôn tự hỏi: đã nhân $\\frac{1}{3}$ chưa?',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch7_tf2', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho lăng trụ đứng $ABC.A\'B\'C\'$ có đáy là tam giác vuông cân tại $A$ ($AB = AC = 2$) và chiều cao $AA\' = 5$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Diện tích đáy $\\triangle ABC$ bằng $2$.', answer: true, explain: '$S = \\frac{1}{2}\\cdot 2\\cdot 2 = 2$.' },
            { label: 'b', text: 'Thể tích khối lăng trụ bằng $10$.', answer: true, explain: '$V = S_{\\text{đáy}}\\cdot h = 2\\cdot 5 = 10$.' },
            { label: 'c', text: 'Góc giữa mặt phẳng $(A\'BC)$ và đáy là góc $\\widehat{A\'HA}$ với $H$ là trung điểm $BC$.', answer: true, explain: 'Vì $\\triangle ABC$ cân tại $A$ nên $AH \\perp BC$ và $A\'H \\perp BC$.' },
            { label: 'd', text: 'Thể tích khối chóp $A\'.ABC$ bằng $5$.', answer: false, explain: '$V_{A\'.ABC} = \\frac{1}{3}V_{\\text{lăng trụ}} = \\frac{10}{3}$, không phải $5$.' }
          ],
          trap: 'Nhớ $V_{\\text{chóp}} = \\frac{1}{3}V_{\\text{lăng trụ}}$ khi chung đáy và chung chiều cao.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch7_s1', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Cho khối chóp $S.ABCD$ đáy hình vuông cạnh $3$, đường cao $SO = 4$. Tính thể tích khối chóp.',
          answer: 12, tolerance: 0.01,
          hint: '$S_{\\text{đáy}} = 3^2 = 9$.',
          trap: 'Không lấy $V = 9\\cdot 4 = 36$.',
          explanation: '$V = \\frac{1}{3}\\cdot 9\\cdot 4 = 12$. Đáp số: **12**.'
        },
        {
          id: 'q_ch7_s2', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Trong hình chóp có $SA = 3 \\perp (ABC)$, khoảng cách từ $A$ đến $BC$ bằng $4$. Tính khoảng cách $d$ từ $A$ đến $(SBC)$.',
          answer: 2.4, tolerance: 0.01,
          hint: 'Bộ ba Pitago $(3; 4; 5)$: $d = \\frac{3\\cdot 4}{\\sqrt{3^2+4^2}}$.',
          trap: 'Không cộng $3$ và $4$.',
          explanation: '$d = \\frac{3\\cdot 4}{5} = \\frac{12}{5} = 2{,}4$. Khi thi thật tô **2,4**.'
        },
        {
          id: 'q_ch7_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, $SA \\perp (ABCD)$, $SA = a$. Tính khoảng cách từ $A$ đến $(SCD)$ và thể tích khối chóp $S.ABCD$.',
          hint: 'Trong $\\triangle SAD$ vuông cân tại $A$, hạ $AH \\perp SD$; chứng minh $CD \\perp (SAD) \\Rightarrow CD \\perp AH$.',
          trap: 'Nêu đủ 2 đường vuông góc để kết luận $AH \\perp (SCD)$.',
          rubric: [
            'Chứng minh $CD \\perp (SAD)$ nên $AH \\perp (SCD)$ (0,4đ)',
            'Tính đúng $d(A, (SCD)) = AH = \\frac{a\\sqrt{2}}{2}$ (0,3đ)',
            'Tính đúng $V_{S.ABCD} = \\frac{a^3}{3}$ (0,3đ)'
          ],
          explanation: 'Vì $CD \\perp AD, CD \\perp SA \\Rightarrow CD \\perp (SAD)$. Hạ $AH \\perp SD$ thì $AH \\perp (SCD)$. Vì $\\triangle SAD$ vuông cân cạnh $a$ nên $AH = \\frac{a\\sqrt{2}}{2}$. Thể tích $V = \\frac{1}{3}a^2\\cdot a = \\frac{a^3}{3}$.'
        }
      ]
    },

    /* ===================== CHƯƠNG VIII (Bài 28 → 30) ===================== */
    {
      id: 'ch8',
      number: 'Chương VIII',
      semester: 'HK II',
      title: 'Các quy tắc tính xác suất',
      category: 'Thống kê & Xác suất',
      subtitle: 'Biến cố hợp, giao, độc lập, công thức cộng và công thức nhân',
      lessons: [
        {
          id: 'ch8_l28',
          lessonNumber: 28,
          title: 'Bài 28: Biến cố hợp, biến cố giao, biến cố độc lập',
          theoryHtml:
            '<ul>' +
            '<li><strong>Biến cố hợp $A \\cup B$:</strong> $A$ hoặc $B$ xảy ra.</li>' +
            '<li><strong>Biến cố giao $AB$ ($A \\cap B$):</strong> cả $A$ và $B$ đồng thời xảy ra.</li>' +
            '<li><strong>Hai biến cố xung khắc:</strong> $AB = \\emptyset$ (không thể đồng thời xảy ra).</li>' +
            '<li><strong>Hai biến cố độc lập:</strong> việc xảy ra của biến cố này không ảnh hưởng đến xác suất xảy ra của biến cố kia $\\Leftrightarrow P(AB) = P(A)\\cdot P(B)$.</li>' +
            '</ul>',
          methodsHtml:
            '<ul>' +
            '<li>Để kiểm tra $A, B$ có độc lập không, tính riêng $P(A), P(B), P(AB)$ rồi so sánh $P(AB)$ với $P(A)\\cdot P(B)$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Nhấn phím <kbd>nCr</kbd> (<kbd>SHIFT</kbd> <kbd>÷</kbd>) để tính tổ hợp $C_n^k$ nhanh khi đếm không gian mẫu.</p>',
          trap: 'Bẫy tư duy lớn nhất chương: đánh đồng <strong>Xung khắc</strong> ($AB = \\emptyset$) với <strong>Độc lập</strong> ($P(AB) = P(A)P(B)$)! Thực tế hai biến cố có xác suất $> 0$ mà xung khắc thì <strong>không bao giờ độc lập</strong>.'
        },
        {
          id: 'ch8_l29',
          lessonNumber: 29,
          title: 'Bài 29: Công thức cộng xác suất',
          theoryHtml:
            '<div class="formula-block">$$P(A \\cup B) = P(A) + P(B) - P(AB)$$</div>' +
            '<p>Trường hợp đặc biệt ($A, B$ <strong>xung khắc</strong>): $P(A \\cup B) = P(A) + P(B)$.</p>' +
            '<p>Biến cố đối: $P(\\overline{A}) = 1 - P(A)$.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Mẹo gặp từ khóa "ít nhất 1": tính $1 - P(\\text{không có cái nào})$.</li>' +
            '<li>Với bài toán chia hết, nhớ trừ phần giao (bội chung nhỏ nhất!).</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng nút phân số trên Casio để giữ kết quả chính xác dạng phân số tối giản trước khi đổi thập phân 4 ký tự.</p>',
          trap: 'Cộng thẳng $P(A) + P(B)$ mà quên trừ phần giao $P(AB)$ khi $A, B$ không xung khắc!'
        },
        {
          id: 'ch8_l30',
          lessonNumber: 30,
          title: 'Bài 30: Công thức nhân xác suất cho hai biến cố độc lập',
          theoryHtml:
            '<div class="formula-block">$$P(AB) = P(A) \\cdot P(B)$$</div>' +
            '<p>Nếu $A, B$ độc lập thì các cặp $(A, \\overline{B})$, $(\\overline{A}, B)$, $(\\overline{A}, \\overline{B})$ cũng độc lập.</p>',
          methodsHtml:
            '<ul>' +
            '<li><strong>Bài toán 2 người bắn trúng / 2 máy hoạt động tốt:</strong> Xác suất cả hai trúng $= p_1 p_2$; ít nhất một người trúng $= 1 - (1 - p_1)(1 - p_2)$; đúng một người trúng $= p_1(1-p_2) + (1-p_1)p_2$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Kiểm tra tổng xác suất tất cả các trường hợp rời nhau (0 trúng + 1 trúng + 2 trúng) luôn phải đúng bằng $1$.</p>',
          trap: 'Quên xét trường hợp đối (cả hai cùng trượt) khi gặp câu hỏi "có ít nhất một".'
        }
      ],
      flashcards: [
        { id: 'fc_ch8_1', front: 'Công thức cộng tổng quát $P(A \\cup B)$', back: '$P(A) + P(B) - P(AB)$', note: 'Chỉ bỏ $-P(AB)$ khi $A, B$ xung khắc.', trap: 'Đừng quên trừ phần giao!' },
        { id: 'fc_ch8_2', front: 'Công thức nhân khi $A, B$ độc lập', back: '$P(AB) = P(A) \\cdot P(B)$', note: 'Ví dụ tung 2 đồng xu độc lập: $P(SS) = 0{,}5\\cdot 0{,}5 = 0{,}25$.', trap: 'Không áp dụng khi 2 biến cố phụ thuộc nhau.' },
        { id: 'fc_ch8_3', front: 'Phân biệt Xung khắc vs Độc lập', back: 'Xung khắc: $AB = \\emptyset$. Độc lập: $P(AB) = P(A)P(B)$.', note: 'Hai khái niệm hoàn toàn khác nhau!', trap: 'Nếu $P(A), P(B) > 0$ thì xung khắc $\\Rightarrow$ không độc lập.' },
        { id: 'fc_ch8_4', front: 'Xác suất "ít nhất 1" khi 2 biến cố độc lập', back: '$1 - (1 - P(A))(1 - P(B))$', note: 'Lấy $1$ trừ đi trường hợp cả hai cùng không xảy ra.', trap: 'Đừng tính nhầm là $P(A) + P(B)$.' },
        { id: 'fc_ch8_5', front: 'Xác suất "đúng 1 trong 2" ($A, B$ độc lập)', back: '$P(A)(1 - P(B)) + (1 - P(A))P(B)$', note: 'Cộng 2 trường hợp xung khắc: ($A$ được, $B$ trượt) và ngược lại.', trap: 'Thiếu 1 trong 2 số hạng.' }
      ],
      questions: [
        {
          id: 'q_ch8_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Cho hai biến cố độc lập $A, B$ với $P(A) = 0{,}4$ và $P(B) = 0{,}5$. Xác suất $P(AB)$ bằng:',
          options: ['$0{,}9$', '$0{,}2$', '$0{,}1$', '$0{,}7$'],
          answer: 1,
          hint: 'Dùng công thức nhân $P(AB) = P(A)P(B)$.',
          trap: 'Đừng cộng $0{,}4 + 0{,}5$.',
          explanation: '$P(AB) = 0{,}4 \\cdot 0{,}5 = 0{,}2$. Chọn **B**.'
        },
        {
          id: 'q_ch8_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Với cùng giả thiết $A, B$ độc lập, $P(A) = 0{,}4, P(B) = 0{,}5$, xác suất $P(A \\cup B)$ bằng:',
          options: ['$0{,}9$', '$0{,}7$', '$0{,}6$', '$0{,}2$'],
          answer: 1,
          hint: '$P(A \\cup B) = P(A) + P(B) - P(AB)$.',
          trap: 'Quên trừ $P(AB) = 0{,}2$.',
          explanation: '$P(A \\cup B) = 0{,}4 + 0{,}5 - 0{,}2 = 0{,}7$. Chọn **B**.'
        },
        {
          id: 'q_ch8_m3', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Hai xạ thủ độc lập bắn vào bia. Xác suất bắn trúng lần lượt là $0{,}8$ và $0{,}7$. Xác suất có **ít nhất một** người bắn trúng là:',
          options: ['$0{,}56$', '$0{,}94$', '$0{,}06$', '$0{,}38$'],
          answer: 1,
          hint: 'Lấy $1$ trừ xác suất cả hai cùng trượt.',
          trap: 'Không cộng $0{,}8 + 0{,}7 = 1{,}5$ (xác suất không thể $> 1$!).',
          explanation: '$P = 1 - (1 - 0{,}8)(1 - 0{,}7) = 1 - 0{,}2\\cdot 0{,}3 = 1 - 0{,}06 = 0{,}94$. Chọn **B**.'
        },
        {
          id: 'q_ch8_m4', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Khẳng định nào sau đây là **ĐÚNG** về hai biến cố $A, B$ có $P(A) > 0, P(B) > 0$?',
          options: [
            'Nếu $A, B$ xung khắc thì $A, B$ độc lập.',
            'Nếu $A, B$ độc lập thì $A, B$ không xung khắc.',
            'Luôn có $P(A \\cup B) = P(A) + P(B)$.',
            'Luôn có $P(AB) = P(A)P(B)$.'
          ],
          answer: 1,
          hint: 'Nếu độc lập thì $P(AB) = P(A)P(B) > 0$, nên $AB \\neq \\emptyset$.',
          trap: 'Xung khắc và độc lập là hai khái niệm đối lập khi $P(A), P(B) > 0$!',
          explanation: 'Vì $P(AB) = P(A)P(B) > 0$ nên $A \\cap B \\neq \\emptyset$, do đó $A, B$ không xung khắc. Chọn **B**.'
        },
        {
          id: 'q_ch8_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Một lớp có 40 học sinh: 25 bạn thích Toán, 20 bạn thích Lý và 10 bạn thích cả Toán và Lý. Chọn ngẫu nhiên 1 học sinh ($A$: thích Toán, $B$: thích Lý). Xét tính đúng sai:',
          statements: [
            { label: 'a', text: '$P(A) = 0{,}625$ và $P(B) = 0{,}5$.', answer: true, explain: '$\\frac{25}{40} = 0{,}625$, $\\frac{20}{40} = 0{,}5$.' },
            { label: 'b', text: '$P(AB) = 0{,}25$.', answer: true, explain: '$\\frac{10}{40} = 0{,}25$.' },
            { label: 'c', text: 'Xác suất học sinh thích ít nhất 1 trong 2 môn là $0{,}875$.', answer: true, explain: '$P(A \\cup B) = 0{,}625 + 0{,}5 - 0{,}25 = 0{,}875$.' },
            { label: 'd', text: 'Hai biến cố $A$ và $B$ độc lập nhau.', answer: false, explain: '$P(A)P(B) = 0{,}625\\cdot 0{,}5 = 0{,}3125 \\neq 0{,}25 = P(AB)$.' }
          ],
          trap: 'Phải so sánh $P(AB)$ với $P(A)\\cdot P(B)$ mới kết luận được độc lập.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch8_s1', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Hai xạ thủ độc lập có xác suất bắn trúng là $0{,}6$ và $0{,}4$. Tính xác suất cả hai cùng bắn trúng.',
          answer: 0.24, tolerance: 0.005,
          hint: 'Nhân hai xác suất.',
          trap: 'Không cộng hai số lại.',
          explanation: '$P(AB) = 0{,}6\\cdot 0{,}4 = 0{,}24$. Khi thi thật tô **0,24**.'
        },
        {
          id: 'q_ch8_s2', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Hai xạ thủ độc lập có xác suất bắn trúng là $0{,}6$ và $0{,}5$. Tính xác suất có đúng 1 người bắn trúng.',
          answer: 0.5, tolerance: 0.005,
          hint: '$0{,}6\\cdot 0{,}5 + 0{,}4\\cdot 0{,}5$.',
          trap: 'Đừng quên cộng cả 2 trường hợp.',
          explanation: '$P = 0{,}6\\cdot(1-0{,}5) + (1-0{,}6)\\cdot 0{,}5 = 0{,}3 + 0{,}2 = 0{,}5$. Khi thi thật tô **0,5**.'
        },
        {
          id: 'q_ch8_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Hai bạn An và Bình thi giải một bài toán độc lập. Xác suất giải được của An là $0{,}7$, của Bình là $0{,}6$. Tính xác suất: (a) Cả hai đều giải được; (b) Bài toán được giải.',
          hint: 'Bài toán được giải $\\Leftrightarrow$ ít nhất một trong hai bạn giải được.',
          trap: 'Nhầm "bài toán được giải" là cộng $0{,}7 + 0{,}6$.',
          rubric: [
            'Ý (a): $P(AB) = 0{,}7\\cdot 0{,}6 = 0{,}42$ (0,4đ)',
            'Ý (b): $P(A \\cup B) = 0{,}7 + 0{,}6 - 0{,}42 = 0{,}88$ (hoặc $1 - 0{,}3\\cdot 0{,}4 = 0{,}88$) (0,6đ)'
          ],
          explanation: '(a) $P(AB) = 0{,}7 \\cdot 0{,}6 = 0{,}42$. (b) $P(A \\cup B) = 1 - (1-0{,}7)(1-0{,}6) = 1 - 0{,}12 = 0{,}88$.'
        }
      ]
    },

    /* ===================== CHƯƠNG IX (Bài 31 → 33) ===================== */
    {
      id: 'ch9',
      number: 'Chương IX',
      semester: 'HK II',
      title: 'Đạo hàm',
      category: 'Đại số & Giải tích',
      subtitle: 'Ý nghĩa hình học/cơ học, quy tắc tính đạo hàm, tiếp tuyến và đạo hàm cấp hai',
      lessons: [
        {
          id: 'ch9_l31',
          lessonNumber: 31,
          title: 'Bài 31: Định nghĩa và ý nghĩa của đạo hàm',
          theoryHtml:
            '<div class="formula-block">$$f\'(x_0) = \\lim_{x \\to x_0} \\frac{f(x) - f(x_0)}{x - x_0}$$</div>' +
            '<p><strong>Ý nghĩa hình học:</strong> $f\'(x_0)$ là hệ số góc $k$ của tiếp tuyến với đồ thị $y = f(x)$ tại $M(x_0; y_0)$. Phương trình tiếp tuyến:</p>' +
            '<div class="formula-block">$$y = f\'(x_0)(x - x_0) + y_0$$</div>' +
            '<p><strong>Ý nghĩa vật lí:</strong> Vận tốc tức thời $v(t) = s\'(t)$.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Viết phương trình tiếp tuyến tại điểm $(x_0; y_0)$: tính $y_0 = f(x_0)$, tính $f\'(x_0)$, thế vào $y = f\'(x_0)(x - x_0) + y_0$.</li>' +
            '<li>Nếu đề cho "tiếp tuyến song song với đường thẳng $y = ax + b$": giải $f\'(x_0) = a$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng phím <kbd>SHIFT</kbd> <kbd>∫</kbd> ($\\left.\\frac{d}{dx}\\right|_{x=x_0}$) để kiểm tra ngay hệ số góc tiếp tuyến $f\'(x_0)$!',
          trap: 'Khi viết PT tiếp tuyến tại $x_0$, nhớ thay $x_0$ vào hàm gốc $f$ tìm $y_0$, KHÔNG thay vào $f\'$.',
          labLink: { tab: 'graph2d', mode: 'tangent', label: 'Mở đồ thị Tiếp tuyến Đạo hàm' }
        },
        {
          id: 'ch9_l32',
          lessonNumber: 32,
          title: 'Bài 32: Các quy tắc tính đạo hàm',
          theoryHtml:
            '<div class="formula-block">$$(uv)\' = u\'v + uv\',\\qquad \\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2},\\qquad [f(u(x))]\' = u\'(x)\\cdot f\'(u)$$</div>' +
            '<p><strong>Bảng đạo hàm nhanh:</strong> $(x^n)\' = nx^{n-1}$; $(\\sqrt{x})\' = \\frac{1}{2\\sqrt{x}}$; $(\\sin x)\' = \\cos x$; $(\\cos x)\' = -\\sin x$; $(\\tan x)\' = \\frac{1}{\\cos^2 x}$; $(e^x)\' = e^x$; $(\\ln x)\' = \\frac{1}{x}$; $(\\log_a x)\' = \\frac{1}{x\\ln a}$.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Với hàm hợp: LUÔN nhân thêm $u\'(x)$ ở cuối (VD: $(\\sin 2x)\' = 2\\cos 2x$, $(e^{3x})\' = 3e^{3x}$).</li>' +
            '<li>Phân thức bậc 1/bậc 1: $\\left(\\frac{ax+b}{cx+d}\\right)\' = \\frac{ad - bc}{(cx+d)^2}$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Kiểm tra đạo hàm bằng Casio: tính $\\left.\\frac{d}{dx}(f(x))\\right|_{x=1{,}2} - g(1{,}2)$ với $g(x)$ là kết quả đạo hàm em vừa tính; ra $0$ là chuẩn.</p>',
          trap: 'Hay quên dấu trừ của $(\\cos x)\' = -\\sin x$, và hay quên nhân thêm $u\'(x)$ khi đạo hàm hàm hợp!'
        },
        {
          id: 'ch9_l33',
          lessonNumber: 33,
          title: 'Bài 33: Đạo hàm cấp hai',
          theoryHtml:
            '<div class="formula-block">$$f\'\'(x) = (f\'(x))\',\\qquad a(t) = v\'(t) = s\'\'(t)$$</div>' +
            '<p>Trong cơ học, đạo hàm cấp hai của quãng đường $s(t)$ theo thời gian chính là <strong>gia tốc tức thời</strong> $a(t)$.</p>',
          methodsHtml:
            '<ul>' +
            '<li>Muốn tìm gia tốc tại thời điểm $t_0$: tính $v(t) = s\'(t)$, sau đó tính $a(t) = v\'(t)$, cuối cùng thế $t = t_0$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Có thể lấy đạo hàm bậc nhất tại $t_0$ của hàm $v(t)$ bằng <kbd>SHIFT</kbd> <kbd>∫</kbd> để đối chiếu kết quả $a(t_0)$.</p>',
          trap: 'Đạo hàm 2 lần liên tiếp bị sót hằng số hoặc nhầm dấu ở $(\\sin(\\omega t))\' = \\omega\\cos(\\omega t)$ và $(\\cos(\\omega t))\' = -\\omega\\sin(\\omega t)$.'
        }
      ],
      flashcards: [
        { id: 'fc_ch9_1', front: 'Đạo hàm của $u = \\frac{ax+b}{cx+d}$', back: '$\\frac{ad - bc}{(cx + d)^2}$', note: 'Quy tắc đường chéo huyền trừ sắc chia bình phương mẫu.', trap: 'Đừng viết $ad + bc$.' },
        { id: 'fc_ch9_2', front: 'Đạo hàm của $\\cos(3x)$', back: '$-3\\sin(3x)$', note: 'Nhân $u\' = 3$ và giữ dấu trừ của $(\\cos)\'$.', trap: 'Hay quên dấu trừ hoặc số $3$.' },
        { id: 'fc_ch9_3', front: 'Đạo hàm của $\\ln(2x + 1)$', back: '$\\frac{2}{2x + 1}$', note: '$(\\ln u)\' = \\frac{u\'}{u}$.', trap: 'Quên nhân $u\' = 2$ trên tử.' },
        { id: 'fc_ch9_4', front: 'Phương trình tiếp tuyến tại $M(x_0; y_0)$', back: '$y = f\'(x_0)(x - x_0) + y_0$', note: 'Hệ số góc $k = f\'(x_0)$.', trap: 'Nhớ tính $y_0 = f(x_0)$, không phải $f\'(x_0)$.' },
        { id: 'fc_ch9_5', front: 'Ý nghĩa cơ học của $s\'(t)$ và $s\'\'(t)$', back: '$v(t) = s\'(t)$, $a(t) = s\'\'(t)$', note: 'Vận tốc = đạo hàm cấp 1; Gia tốc = đạo hàm cấp 2.', trap: 'Đừng thế $t_0$ vào $s\'$ khi đề hỏi gia tốc!' }
      ],
      questions: [
        {
          id: 'q_ch9_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Đạo hàm của hàm số $y = x^3 - 3x^2 + 2$ là:',
          options: ['$y\' = 3x^2 - 6x$', '$y\' = 3x^2 - 3x$', '$y\' = x^2 - 6x$', '$y\' = 3x^2 - 6x + 2$'],
          answer: 0,
          hint: '$(x^n)\' = nx^{n-1}$ và $(2)\' = 0$.',
          trap: 'Đạo hàm của hằng số $2$ bằng $0$, đừng giữ lại.',
          explanation: '$y\' = 3x^2 - 6x$. Chọn **A**.'
        },
        {
          id: 'q_ch9_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Đạo hàm của hàm số $y = \\sin(2x + 1)$ là:',
          options: ['$\\cos(2x + 1)$', '$2\\cos(2x + 1)$', '$-2\\cos(2x + 1)$', '$2\\sin(2x + 1)$'],
          answer: 1,
          hint: 'Dùng quy tắc hàm hợp $(\\sin u)\' = u\'\\cos u$.',
          trap: 'Hay quên nhân $u\' = 2$.',
          explanation: '$y\' = (2x + 1)\'\\cos(2x + 1) = 2\\cos(2x + 1)$. Chọn **B**.'
        },
        {
          id: 'q_ch9_m3', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Đạo hàm của hàm số $y = \\frac{2x - 1}{x + 1}$ là:',
          options: ['$\\frac{3}{(x+1)^2}$', '$\\frac{1}{(x+1)^2}$', '$\\frac{-3}{(x+1)^2}$', '$\\frac{2}{(x+1)^2}$'],
          answer: 0,
          hint: '$ad - bc = 2\\cdot 1 - (-1)\\cdot 1 = 3$.',
          trap: 'Cẩn thận dấu trừ khi $b = -1$.',
          explanation: '$y\' = \\frac{2(1) - (-1)(1)}{(x+1)^2} = \\frac{3}{(x+1)^2}$. Chọn **A**.'
        },
        {
          id: 'q_ch9_m4', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Phương trình tiếp tuyến của đồ thị $(C): y = x^2 - 2x + 3$ tại điểm có hoành độ $x_0 = 2$ là:',
          options: ['$y = 2x - 1$', '$y = 2x + 1$', '$y = 4x - 5$', '$y = x + 1$'],
          answer: 0,
          hint: 'Tính $y_0 = f(2) = 3$ và $f\'(2) = 2$.',
          trap: 'Đừng quên cộng $y_0 = 3$ ở cuối.',
          explanation: '$f\'(x) = 2x - 2 \\Rightarrow f\'(2) = 2, f(2) = 3$. PT: $y = 2(x - 2) + 3 = 2x - 1$. Chọn **A**.'
        },
        {
          id: 'q_ch9_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Một chất điểm chuyển động có phương trình $s(t) = t^3 - 3t^2 + 9t + 2$ ($s$ tính bằng mét, $t$ tính bằng giây). Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Vận tốc tức thời tại thời điểm $t$ là $v(t) = 3t^2 - 6t + 9$.', answer: true, explain: '$v(t) = s\'(t) = 3t^2 - 6t + 9$.' },
            { label: 'b', text: 'Gia tốc tức thời tại thời điểm $t = 2$ giây là $a(2) = 6\\text{ m/s}^2$.', answer: true, explain: '$a(t) = v\'(t) = 6t - 6 \\Rightarrow a(2) = 12 - 6 = 6$.' },
            { label: 'c', text: 'Vận tốc nhỏ nhất của chất điểm bằng $6\\text{ m/s}$.', answer: true, explain: '$v(t) = 3(t - 1)^2 + 6 \\ge 6$, đạt tại $t = 1$ giây.' },
            { label: 'd', text: 'Vận tốc tại thời điểm $t = 0$ bằng $0$.', answer: false, explain: '$v(0) = 9\\text{ m/s}$ (số $2$ mới là vị trí ban đầu $s(0)$).' }
          ],
          trap: 'Phân biệt $s(0)$ (vị trí), $v(0) = s\'(0)$ (vận tốc) và $a(0) = s\'\'(0)$ (gia tốc).',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch9_s1', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Cho hàm số $f(x) = x^3 - 2x + 5$. Tính $f\'(2)$.',
          answer: 10, tolerance: 0.01,
          hint: '$f\'(x) = 3x^2 - 2$.',
          trap: 'Thay $x = 2$ vào $f\'$, không phải $f$.',
          explanation: '$f\'(2) = 3\\cdot 2^2 - 2 = 12 - 2 = 10$. Đáp số: **10**.'
        },
        {
          id: 'q_ch9_s2', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Một vật rơi có $s(t) = 2t^3 + 3t$. Tính gia tốc $a(1)$ (đạo hàm cấp 2 tại $t = 1$).',
          answer: 12, tolerance: 0.01,
          hint: '$s\'(t) = 6t^2 + 3 \\Rightarrow s\'\'(t) = 12t$.',
          trap: 'Đừng dừng lại ở $s\'(1) = 9$.',
          explanation: '$s\'\'(1) = 12\\cdot 1 = 12$. Đáp số: **12**.'
        },
        {
          id: 'q_ch9_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Viết phương trình tiếp tuyến của đồ thị hàm số $y = x^3 - 3x + 1$ biết tiếp tuyến song song với đường thẳng $d: y = 9x + 2$.',
          hint: 'Hệ số góc tiếp tuyến bằng $9$, giải $y\'(x_0) = 9$.',
          trap: 'Kiểm tra tiếp tuyến tìm được có bị <strong>trùng</strong> với đường thẳng $d$ hay không để loại!',
          rubric: [
            'Tính $y\' = 3x^2 - 3$, giải $3x_0^2 - 3 = 9 \\Leftrightarrow x_0 = 2$ hoặc $x_0 = -2$ (0,4đ)',
            'Tại $x_0 = 2, y_0 = 3$: $y = 9(x-2)+3 = 9x - 15$ (thỏa mãn) (0,3đ)',
            'Tại $x_0 = -2, y_0 = -1$: $y = 9(x+2)-1 = 9x + 17$ (thỏa mãn) (0,3đ)'
          ],
          explanation: 'Cả hai đường thẳng $y = 9x - 15$ và $y = 9x + 17$ đều khác $d: y = 9x + 2$, nên nhận cả hai tiếp tuyến.'
        }
      ]
    }
  ];

  /* 18 câu Kiểm tra nền tảng (2 câu / chương × 9 chương) */
  var MATH11_DIAGNOSTIC = [
    { id: 'dg_1', chapterId: 'ch1', chapterLabel: 'Ch.I Lượng giác', prompt: 'Đổi góc $180^\\circ$ sang đơn vị radian:', options: ['$\\pi$', '$\\frac{\\pi}{2}$', '$2\\pi$', '$\\frac{\\pi}{4}$'], answer: 0 },
    { id: 'dg_2', chapterId: 'ch1', chapterLabel: 'Ch.I Lượng giác', prompt: 'Giá trị của $\\sin^2 30^\\circ + \\cos^2 30^\\circ$ bằng:', options: ['$0$', '$\\frac{1}{2}$', '$1$', '$2$'], answer: 2 },
    { id: 'dg_3', chapterId: 'ch2', chapterLabel: 'Ch.II Dãy số', prompt: 'Cho CSC có $u_1 = 2, d = 3$. Số hạng $u_2$ bằng:', options: ['$6$', '$5$', '$-1$', '$1$'], answer: 1 },
    { id: 'dg_4', chapterId: 'ch2', chapterLabel: 'Ch.II Dãy số', prompt: 'Cho CSN có $u_1 = 2, q = 3$. Số hạng $u_2$ bằng:', options: ['$5$', '$6$', '$9$', '$8$'], answer: 1 },
    { id: 'dg_5', chapterId: 'ch3', chapterLabel: 'Ch.III Thống kê', prompt: 'Giá trị đại diện của nhóm $[10; 20)$ là:', options: ['$10$', '$20$', '$15$', '$30$'], answer: 2 },
    { id: 'dg_6', chapterId: 'ch3', chapterLabel: 'Ch.III Thống kê', prompt: 'Cỡ mẫu $n$ bằng:', options: ['Số nhóm $k$', 'Tổng các tần số $\\sum n_i$', 'Độ dài nhóm', 'Tần số lớn nhất'], answer: 1 },
    { id: 'dg_7', chapterId: 'ch4', chapterLabel: 'Ch.IV Song song', prompt: 'Trong không gian, có bao nhiêu mặt phẳng đi qua 3 điểm không thẳng hàng?', options: ['$0$', '$1$', '$2$', 'Vô số'], answer: 1 },
    { id: 'dg_8', chapterId: 'ch4', chapterLabel: 'Ch.IV Song song', prompt: 'Hai đường thẳng không cùng nằm trên một mặt phẳng gọi là:', options: ['Song song', 'Cắt nhau', 'Chéo nhau', 'Trùng nhau'], answer: 2 },
    { id: 'dg_9', chapterId: 'ch5', chapterLabel: 'Ch.V Giới hạn', prompt: 'Giá trị của $\\lim\\frac{1}{n}$ bằng:', options: ['$1$', '$0$', '$+\\infty$', '$-1$'], answer: 1 },
    { id: 'dg_10', chapterId: 'ch5', chapterLabel: 'Ch.V Giới hạn', prompt: 'Giá trị của $\\lim_{x \\to 2}(3x - 1)$ bằng:', options: ['$5$', '$6$', '$2$', '$1$'], answer: 0 },
    { id: 'dg_11', chapterId: 'ch6', chapterLabel: 'Ch.VI Mũ & Log', prompt: 'Giá trị của $2^3$ bằng:', options: ['$6$', '$8$', '$9$', '$5$'], answer: 1 },
    { id: 'dg_12', chapterId: 'ch6', chapterLabel: 'Ch.VI Mũ & Log', prompt: 'Giá trị của $\\log_2 8$ bằng:', options: ['$2$', '$3$', '$4$', '$8$'], answer: 1 },
    { id: 'dg_13', chapterId: 'ch7', chapterLabel: 'Ch.VII Vuông góc', prompt: 'Thể tích khối lập phương cạnh $2$ bằng:', options: ['$4$', '$6$', '$8$', '$12$'], answer: 2 },
    { id: 'dg_14', chapterId: 'ch7', chapterLabel: 'Ch.VII Vuông góc', prompt: 'Góc giữa hai đường thẳng trong không gian luôn:', options: ['Nhỏ hơn $45^\\circ$', 'Không vượt quá $90^\\circ$', 'Bằng $90^\\circ$', 'Từ $90^\\circ$ đến $180^\\circ$'], answer: 1 },
    { id: 'dg_15', chapterId: 'ch8', chapterLabel: 'Ch.VIII Xác suất', prompt: 'Nếu $P(A) = 0{,}3$ thì xác suất biến cố đối $P(\\overline{A})$ bằng:', options: ['$0{,}3$', '$0{,}7$', '$1{,}3$', '$0{,}09$'], answer: 1 },
    { id: 'dg_16', chapterId: 'ch8', chapterLabel: 'Ch.VIII Xác suất', prompt: 'Xác suất của mọi biến cố $A$ luôn thỏa mãn:', options: ['$0 \\le P(A) \\le 1$', '$P(A) > 1$', '$-1 \\le P(A) \\le 1$', '$P(A) > 0$'], answer: 0 },
    { id: 'dg_17', chapterId: 'ch9', chapterLabel: 'Ch.IX Đạo hàm', prompt: 'Đạo hàm của hằng số $c$ bằng:', options: ['$1$', '$c$', '$0$', '$-1$'], answer: 2 },
    { id: 'dg_18', chapterId: 'ch9', chapterLabel: 'Ch.IX Đạo hàm', prompt: 'Đạo hàm của hàm số $y = x^2$ là:', options: ['$x$', '$2x$', '$x^2$', '$2$'], answer: 1 }
  ];

  /* Bí kíp Casio fx-580VN X / 880BTG thực chiến */
  var MATH11_CASIO_GUIDES = [
    {
      id: 'casio_table',
      title: '1. TABLE (MENU 8) — Tìm GTLN, GTNN & xét dãy số',
      chapter: 'Chương I, II, VI',
      keys: ['MENU', '8', 'Nhập f(x)', '=', 'Start', 'End', 'Step'],
      steps: [
        'Bấm <kbd>MENU</kbd> <kbd>8</kbd> (trên Casio 880BTG: <kbd>HOME</kbd> → chọn <strong>Table</strong>).',
        'Nhập biểu thức hàm số (hoặc công thức $u_n$ thay $n$ bằng $x$).',
        'Với hàm lượng giác: nhớ bật chế độ <strong>Radian</strong> (<kbd>SHIFT</kbd> <kbd>MENU</kbd> <kbd>2</kbd> <kbd>2</kbd>), chọn Step $= \\frac{\\pi}{12}$ hoặc $\\frac{\\text{End} - \\text{Start}}{20}$.',
        'Với dãy số $(u_n)$: đặt Start $= 1$, End $= 25$, Step $= 1$ để thấy dãy tăng/giảm và ngưỡng bị chặn.'
      ],
      tip: 'Cẩn thận khi thấy hàm có tiệm cận (như $\\tan x$): giá trị lớn bất thường quanh $\\frac{\\pi}{2}$ không phải GTLN.'
    },
    {
      id: 'casio_calc_lim',
      title: '2. CALC — Dò giới hạn lim tại điểm, một bên và ±∞',
      chapter: 'Chương V',
      keys: ['Nhập f(x)', 'CALC', 'x = x0 + 10^-6'],
      steps: [
        'Khi $x \\to x_0^+$: bấm <kbd>CALC</kbd>, nhập <code>x0 + 0.00001</code> (hoặc <code>x0 + 10^-6</code>).',
        'Khi $x \\to x_0^-$: nhập <code>x0 - 0.00001</code>. Nếu 2 kết quả khác nhau thì không tồn tại giới hạn tại $x_0$.',
        'Khi $x \\to +\\infty$: nhập <code>10^6</code>. Khi $x \\to -\\infty$: nhập <code>-10^6</code> (lưu ý bẫy $\\sqrt{x^2} = -x$).',
        'Với bài toán có tham số $m$: thử từng giá trị $m$ ở đáp án A, B, C, D.'
      ],
      tip: 'Đừng nhập số quá lớn (như $10^{20}$) kẻo máy bị tràn số hoặc triệt tiêu sai ở dạng $\\infty - \\infty$ chứa căn.'
    },
    {
      id: 'casio_deriv',
      title: '3. SHIFT + ∫ (d/dx) — Kiểm tra đạo hàm & tiếp tuyến',
      chapter: 'Chương IX',
      keys: ['SHIFT', '∫', 'Nhập f(x)', 'x = 1.2'],
      steps: [
        'Bấm <kbd>SHIFT</kbd> <kbd>∫</kbd> để gọi toán tử đạo hàm $\\left.\\frac{d}{dx}(\\square)\\right|_{x=\\square}$.',
        'Nhập hàm gốc $f(x)$ và chọn $x_0$ bất kì (VD: $x_0 = 1{,}2$ hoặc $x_0 = 0{,}7$).',
        'Trừ đi biểu thức đạo hàm em vừa tự tính thay tại cùng $x_0$: nếu kết quả xấp xỉ $0$ (dạng $10^{-10}$) thì đạo hàm đúng.',
        'Muốn tìm hệ số góc tiếp tuyến $k = f\'(x_0)$: bấm trực tiếp tại $x_0$ đề bài cho.'
      ],
      tip: 'Hàm lượng giác bắt buộc để chế độ <strong>Radian</strong> trước khi bấm đạo hàm!'
    },
    {
      id: 'casio_roots',
      title: '4. Kiểm tra nghiệm PT Lượng giác, Mũ & Lôgarit',
      chapter: 'Chương I & VI',
      keys: ['Nhập VT − VP', 'CALC', 'Thử nghiệm'],
      steps: [
        'Chuyển hết sang vế trái: nhập $(\\text{VT}) - (\\text{VP})$.',
        'Bấm <kbd>CALC</kbd> và thay các nghiệm từ phương án trắc nghiệm (chú ý PT $\\log$ phải thử cả điều kiện xác định dương chặt).',
        'Với họ nghiệm lượng giác $x = \\alpha + k\\pi$: thử với $k = 0$ và $k = 1$ để chắc chắn chu kì đúng (tránh nhầm $+k\\pi$ với $+k2\\pi$).',
        'Với bất phương trình mũ/log: thay giá trị thử nằm trong và ngoài khoảng đáp án để chốt nhanh.'
      ],
      tip: 'Luôn dùng phím <kbd>OPTN</kbd> kiểm tra đúng đơn vị độ/radian trước khi chốt.'
    }
  ];

  global.MATH11_DATA = MATH11_DATA;
  global.MATH11_DIAGNOSTIC = MATH11_DIAGNOSTIC;
  global.MATH11_CASIO_GUIDES = MATH11_CASIO_GUIDES;
})(typeof window !== 'undefined' ? window : globalThis);
