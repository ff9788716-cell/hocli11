/* =========================================================
   Toán 11 · Kết nối tri thức với cuộc sống (GDPT 2018)
   Cơ sở dữ liệu trọn bộ: 9 chương · 33 bài (Bài 1 → Bài 33)
   Chương III–IX đã nạp đầy đủ 100% chi tiết + bảng HTML + 3D/2D links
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
      subtitle: 'Mẫu ghép nhóm, hiệu chỉnh biên rời rạc, số trung bình, trung vị, tứ phân vị và mốt',
      lessons: [
        {
          id: 'ch3_l8',
          lessonNumber: 8,
          title: 'Bài 8: Mẫu số liệu ghép nhóm',
          theoryHtml:
            '<p>Khi cỡ mẫu lớn, ta gom các số liệu gần nhau thành các nhóm dạng <strong>nửa khoảng</strong> $[a_i; a_{i+1})$ liên tiếp không giao nhau (riêng nhóm cuối có thể lấy đoạn đóng $[a_k; a_{k+1}]$).</p>' +
            '<div class="formula-block">$$\\text{Độ dài nhóm: } h_i = a_{i+1} - a_i,\\qquad \\text{Giá trị đại diện: } x_i = \\frac{a_i + a_{i+1}}{2},\\qquad \\text{Cỡ mẫu: } n = \\sum_{i=1}^{k} m_i$$</div>' +
            '<div class="table-scroll"><table class="stats-table">' +
              '<thead><tr><th>Nhóm</th><th>$[0; 10)$</th><th>$[10; 20)$</th><th>$[20; 30)$</th><th>Tổng</th></tr></thead>' +
              '<tbody>' +
                '<tr><td class="row-head">Giá trị đại diện $x_i$</td><td>$5$</td><td>$15$</td><td>$25$</td><td>—</td></tr>' +
                '<tr><td class="row-head">Tần số $m_i$</td><td>$4$</td><td>$10$</td><td>$6$</td><td>$n = 20$</td></tr>' +
                '<tr><td class="row-head">Tần số tích lũy $cf_i$</td><td>$4$</td><td>$14$</td><td>$20$</td><td>—</td></tr>' +
              '</tbody>' +
            '</table></div>' +
            '<ul>' +
              '<li><strong>Cách ghép nhóm mẫu không ghép nhóm:</strong> Tìm khoảng biến thiên $R = x_{\\max} - x_{\\min}$, chọn số nhóm $k$ hợp lí (thường $5 \\le k \\le 10$) và độ dài nhóm $h \\ge \\frac{R}{k}$ gọn đẹp để mọi giá trị đều rơi vào một nhóm.</li>' +
              '<li><strong>Quy tắc hiệu chỉnh biên cho số liệu rời rạc:</strong> Nếu đề cho các nhóm dạng đoạn rời rạc $[k_1; k_2], [k_2 + 1; k_3], \\dots$ (thường là số tuổi, số lỗi, điểm nguyên), ta phải mở rộng mỗi đầu mút thêm $0{,}5$ thành nửa khoảng liên tiếp $[k_1 - 0{,}5; k_2 + 0{,}5)$, $[k_2 + 0{,}5; k_3 + 0{,}5)$, ... trước khi tính $M_e, Q_1, Q_3, M_o$.</li>' +
            '</ul>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Dạng 1 — Lập bảng ghép nhóm &amp; tính $x_i$:</strong> Với mỗi nhóm $[a_i; a_{i+1})$, đếm đúng số phần tử $x$ thỏa $a_i \\le x < a_{i+1}$. Luôn kiểm tra tổng các tần số đúng bằng cỡ mẫu $n$.</li>' +
              '<li><strong>Dạng 2 — Hiệu chỉnh mẫu số liệu rời rạc (ví dụ điểm kiểm tra):</strong></li>' +
            '</ul>' +
            '<div class="table-scroll"><table class="stats-table">' +
              '<thead><tr><th>Trước hiệu chỉnh</th><th>$[1; 5]$</th><th>$[6; 10]$</th><th>$[11; 15]$</th></tr></thead>' +
              '<tbody>' +
                '<tr><td class="row-head">Sau hiệu chỉnh</td><td>$[0{,}5; 5{,}5)$</td><td>$[5{,}5; 10{,}5)$</td><td>$[10{,}5; 15{,}5)$</td></tr>' +
                '<tr><td class="row-head">Giá trị đại diện $x_i$</td><td>$3$</td><td>$8$</td><td>$13$</td></tr>' +
                '<tr><td class="row-head">Độ dài nhóm $h$</td><td>$5$</td><td>$5$</td><td>$5$</td></tr>' +
              '</tbody>' +
            '</table></div>' +
            '<ul>' +
              '<li><strong>Dạng 3 — Lập cột tần số tích lũy:</strong> $cf_1 = m_1$; $cf_i = cf_{i-1} + m_i$. Giá trị cuối $cf_k$ luôn bằng cỡ mẫu $n$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p><strong>Bật cột tần số (Frequency ON) trên Casio fx-580VN X:</strong> Bấm <kbd>SHIFT</kbd> <kbd>MENU</kbd> mũi tên xuống <kbd>↓</kbd> <kbd>3</kbd> (Statistics) <kbd>1</kbd> (On).</p>' +
            '<p>Sau đó bấm <kbd>MENU</kbd> <kbd>6</kbd> <kbd>1</kbd>, nhập <strong>giá trị đại diện $x_i$</strong> vào cột $x$ và tần số $m_i$ vào cột <code>Freq</code>. (Trên 880BTG: <kbd>HOME</kbd> → <strong>Statistics</strong> → <strong>1-Variable</strong>, bật Frequency trong <strong>TOOLS</strong>).</p>',
          trap: 'Ba lỗi mất điểm thường gặp: (1) Lấy đầu mút trái $a_i$ thay cho giá trị đại diện $x_i = \\frac{a_i + a_{i+1}}{2}$; (2) Quên hiệu chỉnh biên $0{,}5$ với bảng rời rạc $[1; 5], [6; 10]$ (khiến độ dài nhóm tính sai thành $4$ thay vì $5$!); (3) Đếm trùng giá trị nằm ngay biên $a_{i+1}$ vào cả hai nhóm.'
        },
        {
          id: 'ch3_l9',
          lessonNumber: 9,
          title: 'Bài 9: Các số đặc trưng đo xu thế trung tâm',
          theoryHtml:
            '<p><strong>1. Số trung bình $\\bar{x}$:</strong> Đại diện cho mức giá trị chung của toàn mẫu khi dữ liệu không bị lệch mạnh.</p>' +
            '<div class="formula-block">$$\\bar{x} = \\frac{1}{n}\\sum_{i=1}^{k} m_i x_i = \\frac{m_1 x_1 + m_2 x_2 + \\cdots + m_k x_k}{n}$$</div>' +
            '<p><strong>2. Trung vị $M_e$:</strong> Chia mẫu thành 2 phần bằng nhau (50% bên trái, 50% bên phải). Gọi $[u_m; u_{m+1})$ là nhóm đầu tiên có tần số tích lũy $\\ge \\frac{n}{2}$:</p>' +
            '<div class="formula-block">$$M_e = u_m + \\frac{\\frac{n}{2} - C}{n_m}(u_{m+1} - u_m)$$</div>' +
            '<p><strong>3. Tứ phân vị $Q_1, Q_2, Q_3$:</strong> Chia mẫu đã sắp xếp thành 4 phần bằng nhau (25%, 50%, 75%), trong đó $Q_2 = M_e$. Với $r \\in \\{1, 2, 3\\}$, gọi $[u_p; u_{p+1})$ là nhóm đầu tiên có tần số tích lũy $\\ge \\frac{r \\cdot n}{4}$:</p>' +
            '<div class="formula-block">$$Q_r = u_p + \\frac{\\frac{r \\cdot n}{4} - C}{n_p}(u_{p+1} - u_p)$$</div>' +
            '<p>Trong đó $C$ là tổng tần số của <strong>các nhóm đứng trước</strong> nhóm chứa $M_e$ (hoặc $Q_r$); $n_m$ (hay $n_p$) là tần số của <strong>chính nhóm đó</strong>.</p>' +
            '<p><strong>4. Mốt $M_o$:</strong> Giá trị xuất hiện phổ biến nhất. Gọi $[u_m; u_{m+1})$ là nhóm có tần số $n_m$ lớn nhất:</p>' +
            '<div class="formula-block">$$M_o = u_m + \\frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})}(u_{m+1} - u_m)$$</div>' +
            '<p><em>Quy ước biên:</em> Nếu nhóm đầu tiên có tần số lớn nhất thì đặt $n_0 = 0$; nếu nhóm cuối cùng lớn nhất thì đặt $n_{k+1} = 0$.</p>',
          methodsHtml:
            '<p><strong>Ví dụ mẫu chuẩn 4 nhóm</strong> — Thời gian chờ khám (phút) của $40$ bệnh nhân:</p>' +
            '<div class="table-scroll"><table class="stats-table">' +
              '<thead><tr><th>Thời gian (phút)</th><th>$[0; 5)$</th><th>$[5; 10)$</th><th>$[10; 15)$</th><th>$[15; 20)$</th></tr></thead>' +
              '<tbody>' +
                '<tr><td class="row-head">Giá trị đại diện $x_i$</td><td>$2{,}5$</td><td>$7{,}5$</td><td>$12{,}5$</td><td>$17{,}5$</td></tr>' +
                '<tr><td class="row-head">Số bệnh nhân $m_i$</td><td>$6$</td><td>$14$</td><td>$12$</td><td>$8$</td></tr>' +
                '<tr><td class="row-head">Tích lũy $cf_i$</td><td>$6$</td><td>$20$</td><td>$32$</td><td>$40$</td></tr>' +
              '</tbody>' +
            '</table></div>' +
            '<ul>' +
              '<li><strong>Số trung bình:</strong> $\\bar{x} = \\frac{6\\cdot 2{,}5 + 14\\cdot 7{,}5 + 12\\cdot 12{,}5 + 8\\cdot 17{,}5}{40} = \\frac{410}{40} = 10{,}25$ (phút).</li>' +
              '<li><strong>Trung vị:</strong> $\\frac{n}{2} = 20 \\Rightarrow M_e \\in [5; 10)$ ($C = 6, n_m = 14, h = 5$): $M_e = 5 + \\frac{20 - 6}{14}\\cdot 5 = 10$ (phút).</li>' +
              '<li><strong>Tứ phân vị:</strong> $Q_1$ ($\\frac{n}{4} = 10$) $\\in [5; 10) \\Rightarrow Q_1 = 5 + \\frac{10 - 6}{14}\\cdot 5 \\approx 6{,}43$; $Q_3$ ($\\frac{3n}{4} = 30$) $\\in [10; 15) \\Rightarrow Q_3 = 10 + \\frac{30 - 20}{12}\\cdot 5 \\approx 14{,}17$.</li>' +
              '<li><strong>Mốt:</strong> Nhóm mốt là $[5; 10)$ ($n_m = 14, n_{m-1} = 6, n_{m+1} = 12$): $M_o = 5 + \\frac{14 - 6}{(14 - 6) + (14 - 12)}\\cdot 5 = 5 + 4 = 9$ (phút).</li>' +
              '<li><strong>Ví dụ nhóm đầu có tần số lớn nhất ($n_0 = 0$):</strong> Cho $[0; 5): 12$, $[5; 10): 8$, $[10; 15): 4$. Vì nhóm đầu lớn nhất nên $n_0 = 0, n_m = 12, n_2 = 8 \\Rightarrow M_o = 0 + \\frac{12 - 0}{(12 - 0) + (12 - 8)}\\cdot 5 = 3{,}75$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Nhập xong bảng $(x_i, m_i)$ trong <kbd>MENU</kbd> <kbd>6</kbd> <kbd>1</kbd>, bấm <kbd>AC</kbd> rồi bấm <kbd>OPTN</kbd> <kbd>2</kbd> (<strong>1-Variable Calc</strong>): màn hình đọc ngay <strong>$\\bar{x}$</strong>, tổng <strong>$\\sum x$</strong> và cỡ mẫu <strong>$n$</strong>.</p>' +
            '<p>Mở <strong>Trạm Toán Cụ → Tab A → Mẫu ghép nhóm</strong> để kiểm chứng đầy đủ $\\bar{x}, M_e, Q_1, Q_3, M_o$ từng bước.</p>',
          trap: 'Bẫy cực nặng: (1) Lấy $C$ cộng luôn cả tần số $n_m$ của chính nhóm chứa $M_e/Q_r$ (đúng ra $C$ chỉ cộng các nhóm **đứng trước**); (2) Khi nhóm đầu tiên có tần số lớn nhất lại bỏ sót hoặc báo không tính được Mốt (phải quy ước $n_0 = 0$!); (3) Viết nhầm tử số Mốt thành $n_m - n_{m+1}$ (phải là $n_m - n_{m-1}$).'
        }
      ],
      flashcards: [
        { id: 'fc_ch3_1', front: 'Giá trị đại diện của nhóm $[a_i; a_{i+1})$', back: '$x_i = \\frac{a_i + a_{i+1}}{2}$', note: 'Ví dụ: nhóm $[10; 20)$ có $x_i = 15$.', trap: 'Không lấy đầu mút trái $a_i$ để nhân tần số.' },
        { id: 'fc_ch3_2', front: 'Độ dài nhóm $[a_i; a_{i+1})$', back: '$h_i = a_{i+1} - a_i$', note: 'Ví dụ: nhóm $[5; 10)$ có độ dài $h = 5$.', trap: 'Với bảng rời rạc $[1; 5], [6; 10]$ phải hiệu chỉnh biên trước khi trừ.' },
        { id: 'fc_ch3_3', front: 'Quy tắc hiệu chỉnh biên số liệu rời rạc', back: '$[k_1; k_2] \\to [k_1 - 0{,}5; \\; k_2 + 0{,}5)$', note: 'Ví dụ: $[1; 5], [6; 10] \\to [0{,}5; 5{,}5), [5{,}5; 10{,}5)$.', trap: 'Quên hiệu chỉnh làm độ dài nhóm sai từ $5$ thành $4$.' },
        { id: 'fc_ch3_4', front: 'Công thức số trung bình $\\bar{x}$ ghép nhóm', back: '$\\bar{x} = \\frac{1}{n}\\sum_{i=1}^k m_i x_i$', note: 'Với $n = m_1 + m_2 + \\cdots + m_k$ là cỡ mẫu.', trap: 'Chia cho cỡ mẫu $n$, không phải chia số nhóm $k$.' },
        { id: 'fc_ch3_5', front: 'Công thức trung vị $M_e$ ghép nhóm', back: '$M_e = u_m + \\frac{\\frac{n}{2} - C}{n_m}(u_{m+1} - u_m)$', note: '$C$ là tần số tích lũy **trước** nhóm chứa $M_e$.', trap: 'Tuyệt đối không cộng $n_m$ vào $C$.' },
        { id: 'fc_ch3_6', front: 'Công thức tổng quát tứ phân vị $Q_r$ ($r = 1, 2, 3$)', back: '$Q_r = u_p + \\frac{\\frac{r \\cdot n}{4} - C}{n_p}(u_{p+1} - u_p)$', note: 'Trong đó $Q_2 = M_e$.', trap: 'Nhớ thay đúng $\\frac{n}{4}$ cho $Q_1$ và $\\frac{3n}{4}$ cho $Q_3$.' },
        { id: 'fc_ch3_7', front: 'Vị trí nhóm chứa $Q_1, Q_2, Q_3$', back: 'Nhóm đầu tiên có $cf_i \\ge \\frac{n}{4}, \\; \\frac{n}{2}, \\; \\frac{3n}{4}$', note: 'Luôn lập cột tần số tích lũy $cf_i$ trước.', trap: 'Nếu $cf_i$ vừa đúng bằng $\\frac{n}{2}$ thì $M_e$ vẫn thuộc nhóm đó.' },
        { id: 'fc_ch3_8', front: 'Công thức Mốt $M_o$ ghép nhóm', back: '$M_o = u_m + \\frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})}(u_{m+1} - u_m)$', note: '$[u_m; u_{m+1})$ là nhóm có tần số $n_m$ lớn nhất.', trap: 'Tử số là $n_m - n_{m-1}$ (bên trái), không phải $n_m - n_{m+1}$.' },
        { id: 'fc_ch3_9', front: 'Xử lí Mốt khi nhóm đầu tiên có tần số lớn nhất', back: 'Quy ước $n_0 = 0 \\Rightarrow M_o = u_1 + \\frac{n_1}{n_1 + (n_1 - n_2)}h$', note: 'Tương tự, nếu nhóm cuối lớn nhất thì đặt $n_{k+1} = 0$.', trap: 'Không được bỏ sót $n_0 = 0$.' },
        { id: 'fc_ch3_10', front: 'Khi mẫu có giá trị ngoại lệ rất lớn/nhỏ, nên chọn đặc trưng nào?', back: 'Chọn **Trung vị** $M_e$ (ít bị kéo lệch)', note: 'Số trung bình $\\bar{x}$ bị ảnh hưởng mạnh bởi giá trị ngoại lệ.', trap: 'Không phải lúc nào $\\bar{x}$ cũng phản ánh tốt nhất.' }
      ],
      questions: [
        {
          id: 'q_ch3_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Giá trị đại diện của nhóm $[20; 30)$ là:',
          options: ['$20$', '$25$', '$30$', '$10$'],
          answer: 1,
          hint: 'Lấy trung bình cộng hai đầu mút $\\frac{a + b}{2}$.',
          trap: '$10$ là độ dài nhóm, không phải giá trị đại diện.',
          explanation: '$x_i = \\frac{20 + 30}{2} = 25$. Chọn **B**.'
        },
        {
          id: 'q_ch3_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Một mẫu số liệu rời rạc gồm các nhóm điểm $[1; 5], [6; 10], [11; 15]$. Sau khi hiệu chỉnh biên thành nửa khoảng liên tiếp, nhóm thứ hai là:',
          options: ['$[6; 10)$', '$[5{,}5; 10{,}5)$', '$[5; 10)$', '$[5{,}5; 11)$'],
          answer: 1,
          hint: 'Lấy đầu trái trừ $0{,}5$ và đầu phải cộng $0{,}5$.',
          trap: 'Đừng giữ nguyên $[6; 10)$ vì sẽ bị hở khoảng từ $5$ đến $6$.',
          explanation: 'Hiệu chỉnh biên: $6 - 0{,}5 = 5{,}5$ và $10 + 0{,}5 = 10{,}5$, được nhóm $[5{,}5; 10{,}5)$ có độ dài $h = 5$. Chọn **B**.'
        },
        {
          id: 'q_ch3_m3', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho bảng phân bố tần số ghép nhóm sau. Nhóm chứa trung vị $M_e$ là:',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Nhóm</th><th>$[0; 10)$</th><th>$[10; 20)$</th><th>$[20; 30)$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Tần số $m_i$</td><td>$4$</td><td>$10$</td><td>$6$</td></tr></tbody></table>',
          options: ['$[0; 10)$', '$[10; 20)$', '$[20; 30)$', 'Không xác định'],
          answer: 1,
          hint: 'Tính $n = 20$ và cột tích lũy $cf_i$: $4, 14, 20$.',
          trap: 'Nhóm chứa $M_e$ là nhóm đầu tiên có $cf_i \\ge \\frac{n}{2} = 10$.',
          explanation: 'Cỡ mẫu $n = 4 + 10 + 6 = 20 \\Rightarrow \\frac{n}{2} = 10$. Vì $cf_1 = 4 < 10 \\le cf_2 = 14$ nên $M_e \\in [10; 20)$. Chọn **B**.'
        },
        {
          id: 'q_ch3_m4', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Với bảng tần số ghép nhóm dưới đây, số trung bình $\\bar{x}$ bằng:',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Nhóm</th><th>$[0; 10)$</th><th>$[10; 20)$</th><th>$[20; 30)$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Tần số $m_i$</td><td>$4$</td><td>$10$</td><td>$6$</td></tr></tbody></table>',
          options: ['$15$', '$16$', '$17$', '$18$'],
          answer: 1,
          hint: 'Giá trị đại diện lần lượt là $5, 15, 25$.',
          trap: 'Chia cho cỡ mẫu $n = 20$, không chia cho số nhóm $3$.',
          explanation: '$\\bar{x} = \\frac{4 \\cdot 5 + 10 \\cdot 15 + 6 \\cdot 25}{20} = \\frac{20 + 150 + 150}{20} = \\frac{320}{20} = 16$. Chọn **B**.'
        },
        {
          id: 'q_ch3_m5', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Với cùng bảng tần số ở trên ($[0; 10): 4$, $[10; 20): 10$, $[20; 30): 6$), mốt $M_o$ bằng:',
          options: ['$14$', '$15$', '$16$', '$18$'],
          answer: 2,
          hint: 'Nhóm mốt là $[10; 20)$ có $n_m = 10, n_{m-1} = 4, n_{m+1} = 6, h = 10$.',
          trap: 'Tử số là $n_m - n_{m-1} = 6$, mẫu số là $6 + 4 = 10$.',
          explanation: '$M_o = 10 + \\frac{10 - 4}{(10 - 4) + (10 - 6)}\\cdot 10 = 10 + \\frac{6}{10}\\cdot 10 = 16$. Chọn **C**.'
        },
        {
          id: 'q_ch3_m6', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Một mẫu số liệu có tần số cao nhất rơi vào **nhóm đầu tiên** như bảng sau. Mốt $M_o$ của mẫu số liệu bằng:',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Nhóm</th><th>$[0; 5)$</th><th>$[5; 10)$</th><th>$[10; 15)$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Tần số $m_i$</td><td>$12$</td><td>$8$</td><td>$4$</td></tr></tbody></table>',
          options: ['$2{,}5$', '$3{,}75$', '$3{,}33$', '$1{,}25$'],
          answer: 1,
          hint: 'Vì nhóm đầu lớn nhất nên quy ước $n_0 = 0$.',
          trap: 'Nhiều bạn bỏ quên quy ước $n_0 = 0$ nên không tính được tử số.',
          explanation: 'Áp dụng công thức với $n_0 = 0, n_1 = 12, n_2 = 8, h = 5$: $M_o = 0 + \\frac{12 - 0}{(12 - 0) + (12 - 8)}\\cdot 5 = \\frac{12}{16}\\cdot 5 = 3{,}75$. Chọn **B**.'
        },
        {
          id: 'q_ch3_m7', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho mẫu số liệu về thời gian đi học của $40$ học sinh. Nhóm chứa tứ phân vị thứ ba $Q_3$ là:',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Phút</th><th>$[0; 5)$</th><th>$[5; 10)$</th><th>$[10; 15)$</th><th>$[15; 20)$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Số HS</td><td>$6$</td><td>$14$</td><td>$12$</td><td>$8$</td></tr></tbody></table>',
          options: ['$[0; 5)$', '$[5; 10)$', '$[10; 15)$', '$[15; 20)$'],
          answer: 2,
          hint: 'Tính $\\frac{3n}{4} = 30$ và dò cột tích lũy $6, 20, 32, 40$.',
          trap: 'Đừng nhầm $Q_3$ với $Q_1$ ($\\frac{n}{4} = 10$).',
          explanation: 'Ta có $\\frac{3n}{4} = \\frac{3 \\cdot 40}{4} = 30$. Vì $cf_2 = 20 < 30 \\le cf_3 = 32$ nên $Q_3 \\in [10; 15)$. Chọn **C**.'
        },
        {
          id: 'q_ch3_m8', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Khi thu nhập của một nhóm nhân viên có 1 người hưởng lương cao bất thường (giá trị ngoại lệ), số đặc trưng nào đại diện tốt nhất cho mức thu nhập điển hình?',
          options: ['Số trung bình $\\bar{x}$', 'Trung vị $M_e$', 'Tổng các giá trị đại diện', 'Cỡ mẫu $n$'],
          answer: 1,
          hint: 'Số trung bình dễ bị kéo lệch bởi giá trị quá lớn.',
          trap: 'Đừng máy móc luôn chọn $\\bar{x}$.',
          explanation: 'Trung vị $M_e$ chỉ phụ thuộc thứ tự sắp xếp nên không bị ảnh hưởng bởi giá trị ngoại lệ. Chọn **B**.'
        },
        {
          id: 'q_ch3_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Thời gian chờ khám bệnh (phút) của $40$ bệnh nhân được thống kê như bảng sau. Xét tính đúng sai của các mệnh đề:',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Thời gian</th><th>$[0; 5)$</th><th>$[5; 10)$</th><th>$[10; 15)$</th><th>$[15; 20)$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Số bệnh nhân</td><td>$6$</td><td>$14$</td><td>$12$</td><td>$8$</td></tr></tbody></table>',
          statements: [
            { label: 'a', text: 'Nhóm chứa mốt là $[5; 10)$ và giá trị mốt là $M_o = 9$.', answer: true, explain: 'Tần số lớn nhất $n_m = 14$ ở $[5; 10)$: $M_o = 5 + \\frac{14-6}{(14-6)+(14-12)}\\cdot 5 = 9$.' },
            { label: 'b', text: 'Nhóm chứa trung vị $M_e$ là $[10; 15)$.', answer: false, explain: 'Tần số tích lũy hết nhóm $[5; 10)$ là $6 + 14 = 20 = \\frac{n}{2}$, nên $M_e \\in [5; 10)$.' },
            { label: 'c', text: 'Tứ phân vị thứ nhất $Q_1$ thuộc nhóm $[5; 10)$.', answer: true, explain: '$\\frac{n}{4} = 10$, tích lũy $6 < 10 \\le 20 \\Rightarrow Q_1 \\in [5; 10)$.' },
            { label: 'd', text: 'Số trung bình của mẫu số liệu là $\\bar{x} = 10{,}25$ phút.', answer: true, explain: '$\\bar{x} = \\frac{6\\cdot 2{,}5 + 14\\cdot 7{,}5 + 12\\cdot 12{,}5 + 8\\cdot 17{,}5}{40} = \\frac{410}{40} = 10{,}25$.' }
          ],
          trap: 'Khi tần số tích lũy đúng bằng $\\frac{n}{2}$ thì $M_e$ thuộc chính nhóm đó (không nhảy sang nhóm kế tiếp).',
          explanation: 'Kết quả: a Đúng, b Sai, c Đúng, d Đúng.'
        },
        {
          id: 'q_ch3_tf2', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Điểm kiểm tra (làm tròn số nguyên) của $16$ học sinh được ghi nhận theo bảng rời rạc dưới đây. Xét tính đúng sai:',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Điểm</th><th>$[1; 5]$</th><th>$[6; 10]$</th><th>$[11; 15]$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Số HS</td><td>$4$</td><td>$8$</td><td>$4$</td></tr></tbody></table>',
          statements: [
            { label: 'a', text: 'Sau khi hiệu chỉnh biên, nhóm thứ hai là $[5{,}5; 10{,}5)$ có độ dài $h = 5$.', answer: true, explain: 'Hiệu chỉnh mở rộng $0{,}5$ mỗi phía: $10{,}5 - 5{,}5 = 5$.' },
            { label: 'b', text: 'Số trung bình của mẫu là $\\bar{x} = 8$.', answer: true, explain: 'Giá trị đại diện là $3, 8, 13 \\Rightarrow \\bar{x} = \\frac{4\\cdot 3 + 8\\cdot 8 + 4\\cdot 13}{16} = \\frac{128}{16} = 8$.' },
            { label: 'c', text: 'Giá trị $Q_1 = 5{,}5$ và $Q_3 = 10{,}5$.', answer: true, explain: '$Q_1 = 0{,}5 + \\frac{4-0}{4}\\cdot 5 = 5{,}5$; $Q_3 = 5{,}5 + \\frac{12-4}{8}\\cdot 5 = 10{,}5$.' },
            { label: 'd', text: 'Trung vị của mẫu bằng $10$.', answer: false, explain: '$M_e = 5{,}5 + \\frac{8-4}{8}\\cdot 5 = 8$ (không phải $10$).' }
          ],
          trap: 'Bắt buộc hiệu chỉnh biên $[1; 5] \\to [0{,}5; 5{,}5)$ trước khi tính $Q_1, M_e, Q_3$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch3_s1', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Tính trung vị $M_e$ của mẫu số liệu ghép nhóm sau:',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Nhóm</th><th>$[0; 10)$</th><th>$[10; 20)$</th><th>$[20; 30)$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Tần số</td><td>$4$</td><td>$10$</td><td>$6$</td></tr></tbody></table>',
          answer: 16, tolerance: 0.01,
          hint: '$n = 20, \\frac{n}{2} = 10$, nhóm chứa $M_e$ là $[10; 20)$ với $C = 4, n_m = 10$.',
          trap: 'Không cộng $10$ vào $C$; $C$ chỉ là tần số tích lũy của nhóm đứng trước ($C = 4$).',
          explanation: '$M_e = 10 + \\frac{10 - 4}{10}\\cdot 10 = 10 + 6 = 16$. Đáp số: **16**.'
        },
        {
          id: 'q_ch3_s2', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Tính số trung bình $\\bar{x}$ của mẫu số liệu ghép nhóm sau:',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Nhóm</th><th>$[0; 4)$</th><th>$[4; 8)$</th><th>$[8; 12)$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Tần số</td><td>$2$</td><td>$6$</td><td>$2$</td></tr></tbody></table>',
          answer: 6, tolerance: 0.01,
          hint: 'Giá trị đại diện lần lượt là $2, 6, 10$; cỡ mẫu $n = 10$.',
          trap: 'Đừng quên nhân tần số $m_i$ với $x_i$ trước khi chia cho $n = 10$.',
          explanation: '$\\bar{x} = \\frac{2\\cdot 2 + 6\\cdot 6 + 2\\cdot 10}{10} = \\frac{60}{10} = 6$. Đáp số: **6**.'
        },
        {
          id: 'q_ch3_s3', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Tính tứ phân vị thứ nhất $Q_1$ của mẫu số liệu ghép nhóm sau:',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Nhóm</th><th>$[10; 20)$</th><th>$[20; 30)$</th><th>$[30; 40)$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Tần số</td><td>$4$</td><td>$10$</td><td>$6$</td></tr></tbody></table>',
          answer: 21, tolerance: 0.01,
          hint: '$n = 20 \\Rightarrow \\frac{n}{4} = 5$. Nhóm chứa $Q_1$ là $[20; 30)$ với $C = 4, n_p = 10$.',
          trap: 'Dùng $\\frac{n}{4} = 5$, đừng nhầm với $\\frac{n}{2} = 10$.',
          explanation: '$Q_1 = 20 + \\frac{5 - 4}{10}\\cdot 10 = 20 + 1 = 21$. Đáp số: **21**.'
        },
        {
          id: 'q_ch3_s4', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Tính mốt $M_o$ của mẫu số liệu có nhóm đầu tiên đạt tần số lớn nhất (nhập dạng số thập phân):',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Nhóm</th><th>$[0; 5)$</th><th>$[5; 10)$</th><th>$[10; 15)$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Tần số</td><td>$12$</td><td>$8$</td><td>$4$</td></tr></tbody></table>',
          answer: 3.75, tolerance: 0.01,
          hint: 'Quy ước $n_0 = 0$, $n_m = 12, n_2 = 8, h = 5$.',
          trap: 'Phải đặt $n_0 = 0$ khi nhóm đầu là nhóm mốt.',
          explanation: '$M_o = 0 + \\frac{12 - 0}{(12 - 0) + (12 - 8)}\\cdot 5 = \\frac{12}{16}\\cdot 5 = 3{,}75$. Khi thi thật tô **3,75**.'
        },
        {
          id: 'q_ch3_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Tính đầy đủ số trung bình $\\bar{x}$, tứ phân vị $Q_1, M_e, Q_3$ và mốt $M_o$ của mẫu số liệu ghép nhóm sau:',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Nhóm</th><th>$[10; 20)$</th><th>$[20; 30)$</th><th>$[30; 40)$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Tần số</td><td>$4$</td><td>$8$</td><td>$4$</td></tr></tbody></table>',
          hint: 'Cỡ mẫu $n = 16$, tích lũy: $4, 12, 16$. Giá trị đại diện: $15, 25, 35$.',
          trap: 'Khi tần số tích lũy đúng bằng $\\frac{n}{4} = 4$, thay vào công thức cho $Q_1 = 20$.',
          rubric: [
            'Lập giá trị đại diện $15, 25, 35$, tính $n = 16$ và $\\bar{x} = 25$ (0,25đ)',
            'Tính đúng $Q_1 = 20$, $M_e = 25$, $Q_3 = 30$ (0,5đ)',
            'Tính đúng $M_o = 25$ và nhận xét phân bố đối xứng (0,25đ)'
          ],
          explanation: '$\\bar{x} = \\frac{4\\cdot 15 + 8\\cdot 25 + 4\\cdot 35}{16} = 25$; $Q_1 = 10 + \\frac{4-0}{4}\\cdot 10 = 20$; $M_e = 20 + \\frac{8-4}{8}\\cdot 10 = 25$; $Q_3 = 20 + \\frac{12-4}{8}\\cdot 10 = 30$; $M_o = 20 + \\frac{8-4}{(8-4)+(8-4)}\\cdot 10 = 25$.'
        },
        {
          id: 'q_ch3_e2', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Hãy hiệu chỉnh biên bảng số liệu rời rạc về số lỗi chính tả dưới đây rồi tính $\\bar{x}$ và $M_e$:',
          tableHtml:
            '<table class="stats-table"><thead><tr><th>Số lỗi</th><th>$[1; 5]$</th><th>$[6; 10]$</th><th>$[11; 15]$</th></tr></thead>' +
            '<tbody><tr><td class="row-head">Số bài</td><td>$4$</td><td>$8$</td><td>$4$</td></tr></tbody></table>',
          hint: 'Chuyển thành $[0{,}5; 5{,}5)$, $[5{,}5; 10{,}5)$, $[10{,}5; 15{,}5)$ với $h = 5$.',
          trap: 'Đừng quên hiệu chỉnh biên $0{,}5$ trước khi áp dụng công thức $M_e$.',
          rubric: [
            'Hiệu chỉnh biên đúng 3 nửa khoảng và độ dài $h = 5$ (0,3đ)',
            'Tính đúng $x_i = 3, 8, 13$ và $\\bar{x} = 8$ (0,35đ)',
            'Tính đúng $M_e = 5{,}5 + \\frac{8-4}{8}\\cdot 5 = 8$ (0,35đ)'
          ],
          explanation: 'Hiệu chỉnh biên được $[0{,}5; 5{,}5): 4$, $[5{,}5; 10{,}5): 8$, $[10{,}5; 15{,}5): 4$ ($n = 16, h = 5$). Trung bình $\\bar{x} = \\frac{4\\cdot 3 + 8\\cdot 8 + 4\\cdot 13}{16} = 8$. Trung vị $M_e = 5{,}5 + \\frac{8-4}{8}\\cdot 5 = 8$.'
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
      subtitle: 'Giao tuyến, giao điểm, hai đường/mặt phẳng song song, Thalès, thiết diện và phép chiếu song song',
      lessons: [
        {
          id: 'ch4_l10',
          lessonNumber: 10,
          title: 'Bài 10: Đường thẳng và mặt phẳng trong không gian',
          theoryHtml:
            '<p><strong>6 tính chất thừa nhận cốt lõi:</strong> (1) Có 1 đường thẳng đi qua 2 điểm phân biệt; (2) Có 1 mặt phẳng đi qua 3 điểm không thẳng hàng; (3) Tồn tại 4 điểm không đồng phẳng; (4) Nếu 2 mp phân biệt có 1 điểm chung thì có 1 đường thẳng chung duy nhất (giao tuyến); (5) Đường thẳng có 2 điểm thuộc $(P)$ thì nằm trọn trong $(P)$; (6) Trên mỗi mp, mọi kết quả hình học phẳng đều đúng.</p>' +
            '<p><strong>3 cách xác định mặt phẳng duy nhất:</strong> (1) Qua 3 điểm không thẳng hàng; (2) Qua 1 đường thẳng và 1 điểm không thuộc nó; (3) Qua 2 đường thẳng cắt nhau. <em>(Hệ quả: 2 đường thẳng song song cũng xác định duy nhất 1 mp).</em></p>' +
            '<p><strong>Hình chóp &amp; Tứ diện:</strong> Hình chóp $S.A_1A_2\\dots A_n$ có đáy là đa giác $n$ cạnh và $n$ mặt bên là tam giác. Tứ diện $S.ABC$ là hình chóp tam giác (4 đỉnh, 4 mặt, 6 cạnh).</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Tìm giao tuyến $d = (P) \\cap (Q)$:</strong> Tìm 2 điểm chung phân biệt $A, B \\in (P) \\cap (Q) \\Rightarrow d = AB$.</li>' +
              '<li><strong>Tìm giao điểm $I = d \\cap (P)$ (3 bước):</strong> (B1) Chọn mp phụ $(Q) \\supset d$; (B2) Tìm giao tuyến $\\Delta = (Q) \\cap (P)$; (B3) Trong $(Q)$, gọi $I = d \\cap \\Delta \\Rightarrow I = d \\cap (P)$.</li>' +
              '<li><strong>Chứng minh 3 điểm thẳng hàng:</strong> Chứng minh cả 3 điểm cùng thuộc 2 mặt phẳng phân biệt (nên cùng nằm trên giao tuyến).</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Mở <strong>Phòng Hình Không Gian 3D → Mô hình 1 (Giao tuyến &amp; giao điểm)</strong> để xoay hình chóp $S.ABCD$, đối chiếu nét liền/nét đứt và từng bước nối đường chéo $AC, BD$ cắt nhau tại $O$.</p>',
          trap: 'Bẫy ngộ nhận đồng phẳng: Trong không gian, tuyệt đối KHÔNG được tùy tiện cho hai đường thẳng cắt nhau khi chưa chứng minh chúng **cùng nằm trong một mặt phẳng**!',
          labLink: { tab: 'solid3d', mode: 'intersection', label: 'Mở 3D: Giao tuyến & Giao điểm' }
        },
        {
          id: 'ch4_l11',
          lessonNumber: 11,
          title: 'Bài 11: Hai đường thẳng song song',
          theoryHtml:
            '<p><strong>4 vị trí tương đối của 2 đường thẳng $a, b$ trong không gian:</strong></p>' +
            '<ul>' +
              '<li><strong>Đồng phẳng (cùng thuộc 1 mp):</strong> trùng nhau, cắt nhau (1 điểm chung), hoặc song song (không có điểm chung).</li>' +
              '<li><strong>Không đồng phẳng:</strong> <strong>chéo nhau</strong> (không có điểm chung và không có mp nào chứa cả hai).</li>' +
            '</ul>' +
            '<p><strong>Tính chất bắc cầu:</strong> Nếu $a \\parallel c$ và $b \\parallel c$ thì $a \\parallel b$ (hoặc trùng).</p>' +
            '<p><strong>Định lí về giao tuyến của 3 mặt phẳng:</strong> Nếu 3 mp phân biệt đôi một cắt nhau theo 3 giao tuyến phân biệt $a, b, c$ thì $a, b, c$ <em>hoặc đồng quy, hoặc đôi một song song</em>.</p>' +
            '<div class="formula-block">$$\\begin{cases} a \\subset (P),\\; b \\subset (Q) \\\\ a \\parallel b \\\\ (P) \\cap (Q) = c \\end{cases} \\implies c \\parallel a \\parallel b$$</div>',
          methodsHtml:
            '<ul>' +
              '<li><strong>4 cách chứng minh $a \\parallel b$:</strong> (1) Đưa vào 1 mp dùng đường trung bình / định lí Thalès phẳng / hình bình hành; (2) Tính chất bắc cầu qua đường thứ ba; (3) Hệ quả định lí giao tuyến 3 mp; (4) Giao tuyến của 2 mp song song với 1 mp thứ ba.</li>' +
              '<li><strong>Ví dụ mẫu:</strong> Hình chóp $S.ABCD$ đáy hình bình hành: vì $S \\in (SAB) \\cap (SCD)$ và $AB \\parallel CD$ nên giao tuyến $(SAB) \\cap (SCD)$ là đường thẳng qua $S$ và song song với $AB, CD$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Trong Phòng 3D, quan sát hình chóp $S.ABCD$ từ nhiều góc để thấy rõ các cặp cạnh <strong>chéo nhau</strong> (như $SA$ và $BC$, $SB$ và $CD$) không bao giờ cắt nhau.</p>',
          trap: 'Ngộ nhận kinh điển: "Hai đường thẳng không cắt nhau trong không gian thì song song" — **SAI**! Chúng có thể **chéo nhau**.',
          labLink: { tab: 'solid3d', mode: 'intersection', label: 'Mở 3D: Giao tuyến song song' }
        },
        {
          id: 'ch4_l12',
          lessonNumber: 12,
          title: 'Bài 12: Đường thẳng và mặt phẳng song song',
          theoryHtml:
            '<p>3 vị trí tương đối giữa đường thẳng $d$ và mp $(\\alpha)$: $d$ nằm trong $(\\alpha)$, $d$ cắt $(\\alpha)$ tại 1 điểm, hoặc $d \\parallel (\\alpha)$ (không có điểm chung).</p>' +
            '<div class="formula-block">$$\\text{Dấu hiệu: } \\begin{cases} d \\not\\subset (\\alpha) \\\\ d \\parallel d\' \\subset (\\alpha) \\end{cases} \\implies d \\parallel (\\alpha)$$</div>' +
            '<div class="formula-block">$$\\text{Tính chất: } \\begin{cases} d \\parallel (\\alpha) \\\\ d \\subset (\\beta) \\\\ (\\beta) \\cap (\\alpha) = \\Delta \\end{cases} \\implies \\Delta \\parallel d$$</div>' +
            '<p><strong>Hệ quả:</strong> Nếu 2 mặt phẳng phân biệt cùng song song với đường thẳng $d$ thì giao tuyến của chúng (nếu có) cũng song song với $d$.</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Dựng thiết diện song song với đường thẳng $d$ (3 bước):</strong> (B1) Xác định điểm chung $M$ thuộc thiết diện và mặt phẳng chứa $d$; (B2) Qua $M$, kẻ đường thẳng song song với $d$ cắt các cạnh của mặt đó; (B3) Lặp lại cho các mặt kế tiếp đến khi khép kín đa giác thiết diện.</li>' +
              '<li>Áp dụng chứng minh đường thẳng song song mặt phẳng bằng đường trung bình trong tam giác (VD: $MN$ là đường trung bình $\\triangle SAD \\Rightarrow MN \\parallel AD \\parallel BC \\Rightarrow MN \\parallel (SBC)$).</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Mở <strong>Phòng Hình Không Gian 3D → Mô hình 2 (Thiết diện song song)</strong> để xem mặt phẳng cắt bán trong suốt và từng bước kẻ song song.</p>',
          trap: 'Hay quên ghi điều kiện bắt buộc $d \\not\\subset (\\alpha)$ khi áp dụng dấu hiệu nhận biết $d \\parallel (\\alpha)$!',
          labLink: { tab: 'solid3d', mode: 'section', label: 'Mở 3D: Dựng thiết diện song song' }
        },
        {
          id: 'ch4_l13',
          lessonNumber: 13,
          title: 'Bài 13: Hai mặt phẳng song song',
          theoryHtml:
            '<p>Hai mp $(P), (Q)$ gọi là song song nếu chúng không có điểm chung. Kí hiệu: $(P) \\parallel (Q)$.</p>' +
            '<div class="formula-block">$$\\begin{cases} a, b \\subset (P),\\; a \\cap b = \\{I\\} \\\\ a \\parallel (Q),\\; b \\parallel (Q) \\end{cases} \\implies (P) \\parallel (Q)$$</div>' +
            '<p><strong>Tính chất giao tuyến:</strong> Nếu $(P) \\parallel (Q)$ và mp $(R)$ cắt $(P)$ theo giao tuyến $a$ thì $(R)$ cũng cắt $(Q)$ theo giao tuyến $b$ với $a \\parallel b$.</p>' +
            '<div class="formula-block">$$\\text{Định lí Thalès không gian: } \\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'} = \\frac{AC}{A\'C\'}$$</div>' +
            '<p>(Khi 3 mp đôi một song song chắn trên hai cát tuyến bất kì các đoạn tương ứng $AB, BC, AC$ và $A\'B\', B\'C\', A\'C\'$.)</p>' +
            '<p><strong>Hình lăng trụ, hình hộp &amp; hình chóp cụt:</strong> Lăng trụ có 2 đáy là đa giác bằng nhau nằm trên 2 mp song song, các cạnh bên song song và bằng nhau. Hình hộp là lăng trụ đáy hình bình hành (6 mặt đều là hình bình hành). Hình chóp cụt tạo bởi mặt phẳng cắt chóp song song với đáy.</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Tỉ số diện tích thiết diện song song đáy:</strong> Khi mp $(\\alpha) \\parallel$ đáy cắt cạnh bên $SA$ tại $M$ theo tỉ số $k = \\frac{SM}{SA}$, thiết diện đồng dạng với đáy theo tỉ số $k$ nên:</li>' +
            '</ul>' +
            '<div class="formula-block">$$S_{\\text{thiết diện}} = k^2 \\cdot S_{\\text{đáy}} = \\left(\\frac{SM}{SA}\\right)^2 S_{\\text{đáy}}$$</div>' +
            '<ul>' +
              '<li><strong>Ví dụ:</strong> Chóp $S.ABCD$ đáy hình vuông cạnh $6$ ($S_{\\text{đáy}} = 36$), mp qua trung điểm $M \\in SA$ song song đáy có $k = \\frac{1}{2} \\Rightarrow S_{\\text{td}} = \\frac{1}{4}\\cdot 36 = 9$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Xoay khối <strong>Lăng trụ đứng</strong> và <strong>Hình hộp</strong> trong Phòng 3D và bật <em>Thiết diện / tâm O</em> để kiểm chứng 2 đáy song song và các cạnh bên song song bằng nhau.</p>',
          trap: 'Sai lầm cực kì phổ biến: Chỉ thấy 2 đường $a, b \\subset (P)$ cùng song song với $(Q)$ đã kết luận $(P) \\parallel (Q)$ mà **quên kiểm tra** $a$ **và** $b$ **phải cắt nhau**! Ngoài ra hay quên bình phương tỉ số $k$ khi tính diện tích thiết diện.',
          labLink: { tab: 'solid3d', mode: 'section', label: 'Mở 3D: Thiết diện song song đáy' }
        },
        {
          id: 'ch4_l14',
          lessonNumber: 14,
          title: 'Bài 14: Phép chiếu song song',
          theoryHtml:
            '<p>Cho mp $(\\alpha)$ và đường thẳng $l$ cắt $(\\alpha)$. Qua mỗi điểm $M$, đường thẳng đi qua $M$ song song với $l$ cắt $(\\alpha)$ tại duy nhất điểm $M\'$ gọi là <strong>hình chiếu song song</strong> của $M$ lên $(\\alpha)$ theo phương $l$.</p>' +
            '<ul>' +
              '<li><strong>Tính chất bảo toàn:</strong> (1) Biến 3 điểm thẳng hàng thành 3 điểm thẳng hàng và giữ nguyên thứ tự; (2) Biến 2 đường song song thành 2 đường song song hoặc trùng nhau; (3) Giữ nguyên <strong>tỉ số độ dài của 2 đoạn thẳng nằm trên 1 đường thẳng hoặc trên 2 đường song song</strong>: $\\frac{A\'B\'}{C\'D\'} = \\frac{AB}{CD}$.</li>' +
              '<li><strong>Không bảo toàn:</strong> Số đo góc, tính vuông góc, và độ dài đoạn thẳng (nói chung).</li>' +
            '</ul>' +
            '<div class="table-scroll"><table class="stats-table">' +
              '<thead><tr><th>Hình trong không gian</th><th>Hình biểu diễn chuẩn SGK</th></tr></thead>' +
              '<tbody>' +
                '<tr><td>Tam giác (đều, vuông, cân)</td><td>Tam giác thường</td></tr>' +
                '<tr><td>Hình vuông, chữ nhật, thoi, bình hành</td><td><strong>Hình bình hành</strong></td></tr>' +
                '<tr><td>Hình thang (giữ tỉ số 2 đáy)</td><td>Hình thang (cùng tỉ số 2 đáy)</td></tr>' +
                '<tr><td>Đường tròn (tâm $O$)</td><td><strong>Đường elip</strong> (tâm $O\'$)</td></tr>' +
              '</tbody>' +
            '</table></div>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Tính tỉ số trên hình chiếu:</strong> Vì trung điểm luôn biến thành trung điểm và tỉ số đoạn cùng phương được bảo toàn, chỉ cần xét các đoạn song song để lập tỉ lệ $A\'B\' = \\frac{AB}{CD} \\cdot C\'D\'$.</li>' +
              '<li><strong>Nguyên tắc vẽ hình không gian:</strong> Cạnh nhìn thấy vẽ nét liền; cạnh bị che khuất vẽ nét đứt; các cặp cạnh song song phải vẽ song song.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Bản thân phép vẽ hình lên màn hình của <strong>Phòng Hình Không Gian 3D</strong> chính là một phép chiếu song song trực giao theo phương vuông góc với màn hình!</p>',
          trap: 'Ngộ nhận phép chiếu song song biến hình vuông thành hình vuông, biến góc vuông thành góc vuông, hoặc giữ nguyên tỉ số của hai đoạn thẳng **không cùng phương**.',
          labLink: { tab: 'solid3d', mode: 'intersection', label: 'Xem 3D: Phép chiếu song song' }
        }
      ],
      flashcards: [
        { id: 'fc_ch4_1', front: '3 cách xác định duy nhất một mặt phẳng', back: '(1) 3 điểm không thẳng hàng; (2) 1 đường thẳng & 1 điểm ngoài nó; (3) 2 đường thẳng cắt nhau', note: 'Hệ quả: 2 đường thẳng song song cũng xác định 1 mp duy nhất.', trap: '3 điểm thẳng hàng không xác định được mp duy nhất.' },
        { id: 'fc_ch4_2', front: 'Hai đường thẳng không có điểm chung trong không gian thì?', back: 'Song song hoặc chéo nhau', note: 'Đồng phẳng $\\Rightarrow$ song song; không đồng phẳng $\\Rightarrow$ chéo nhau.', trap: 'Đừng quên trường hợp chéo nhau!' },
        { id: 'fc_ch4_3', front: 'Định lí về giao tuyến của 3 mặt phẳng', back: 'Hoặc **đồng quy**, hoặc **đôi một song song**', note: 'Áp dụng cho 3 giao tuyến phân biệt của 3 mp đôi một cắt nhau.', trap: 'Không thể có 2 giao tuyến cắt nhau mà giao tuyến thứ 3 song song.' },
        { id: 'fc_ch4_4', front: 'Dấu hiệu nhận biết $d \\parallel (\\alpha)$', back: '$d \\not\\subset (\\alpha)$ và $d \\parallel d\'$ với $d\' \\subset (\\alpha)$', note: 'Đủ 3 điều kiện khi trình bày tự luận.', trap: 'Hay quên ghi điều kiện $d \\not\\subset (\\alpha)$.' },
        { id: 'fc_ch4_5', front: 'Tính chất giao tuyến khi $d \\parallel (\\alpha)$', back: '$(\\beta) \\supset d,\\; (\\beta) \\cap (\\alpha) = \\Delta \\implies \\Delta \\parallel d$', note: 'Công cụ chính để dựng thiết diện song song.', trap: 'Phải có thêm $(\\beta)$ cắt $(\\alpha)$ theo $\\Delta$.' },
        { id: 'fc_ch4_6', front: 'Điều kiện để hai mặt phẳng $(P) \\parallel (Q)$', back: '$(P)$ chứa hai đường thẳng **cắt nhau** cùng song song với $(Q)$', note: 'Cần đủ 2 yếu tố: cắt nhau + song song $(Q)$.', trap: 'Hai đường song song cùng song song $(Q)$ là KHÔNG đủ!' },
        { id: 'fc_ch4_7', front: 'Định lí Thalès trong không gian', back: '$\\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'} = \\frac{AC}{A\'C\'}$', note: 'Khi 3 mp đôi một song song cắt 2 cát tuyến.', trap: 'Phải lấy đúng các đoạn thẳng tương ứng giữa cùng cặp mặt phẳng.' },
        { id: 'fc_ch4_8', front: 'Tỉ số diện tích thiết diện song song đáy hình chóp', back: '$S_{\\text{td}} = k^2 \\cdot S_{\\text{đáy}}$ với $k = \\frac{SM}{SA}$', note: 'Nếu $M$ là trung điểm $SA$ thì $S_{\\text{td}} = \\frac{1}{4} S_{\\text{đáy}}$.', trap: 'Rất nhiều bạn quên bình phương $k$!' },
        { id: 'fc_ch4_9', front: 'Tính chất đặc trưng của hình hộp', back: 'Có 6 mặt đều là **hình bình hành**', note: 'Mọi cặp mặt đối diện song song và bằng nhau; 4 đường chéo đồng quy tại trung điểm mỗi đường.', trap: 'Hình hộp nói chung không có góc vuông (chỉ hình hộp chữ nhật mới có).' },
        { id: 'fc_ch4_10', front: 'Phép chiếu song song bảo toàn đại lượng nào?', back: 'Tính thẳng hàng, thứ tự, song song và tỉ số đoạn cùng phương', note: 'Hình vuông $\\to$ hình bình hành; đường tròn $\\to$ elip.', trap: 'Không bảo toàn góc vuông và độ dài nói chung.' }
      ],
      questions: [
        {
          id: 'q_ch4_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Trong không gian, yếu tố nào sau đây **KHÔNG** xác định được duy nhất một mặt phẳng?',
          options: [
            'Ba điểm không thẳng hàng.',
            'Một đường thẳng và một điểm không thuộc nó.',
            'Hai đường thẳng song song.',
            'Ba điểm thẳng hàng.'
          ],
          answer: 3,
          hint: 'Có vô số mặt phẳng cùng chứa một đường thẳng đi qua 3 điểm thẳng hàng.',
          trap: 'Hai đường thẳng song song vẫn xác định duy nhất 1 mp.',
          explanation: 'Ba điểm thẳng hàng chỉ xác định 1 đường thẳng nên có vô số mặt phẳng đi qua chúng. Chọn **D**.'
        },
        {
          id: 'q_ch4_m2', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Trong không gian, hai đường thẳng không có điểm chung thì:',
          options: ['Luôn song song', 'Chéo nhau hoặc song song', 'Cắt nhau', 'Trùng nhau'],
          answer: 1,
          hint: 'Nhớ có 4 vị trí tương đối phân thành 2 nhóm: đồng phẳng và không đồng phẳng.',
          trap: 'Bẫy kinh điển: quên trường hợp hai đường thẳng chéo nhau.',
          explanation: 'Hai đường thẳng không có điểm chung có thể đồng phẳng (song song) hoặc không đồng phẳng (chéo nhau). Chọn **B**.'
        },
        {
          id: 'q_ch4_m3', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho hình chóp $S.ABCD$ đáy $ABCD$ là hình bình hành. Giao tuyến của hai mặt phẳng $(SAB)$ và $(SCD)$ là đường thẳng:',
          options: ['Đi qua $S$ và song song với $AB$', 'Đi qua $S$ và song song với $AD$', 'Là đường thẳng $SO$', 'Là đường thẳng $AC$'],
          answer: 0,
          hint: 'Ta có $S$ chung, $AB \\parallel CD$, $AB \\subset (SAB), CD \\subset (SCD)$.',
          trap: 'Đừng nhầm với giao tuyến $(SAD) \\cap (SBC)$ là đường song song $AD$.',
          explanation: 'Theo hệ quả định lí giao tuyến 3 mặt phẳng: giao tuyến đi qua $S$ và song song với $AB, CD$. Chọn **A**.'
        },
        {
          id: 'q_ch4_m4', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình bình hành tâm $O$. Gọi $M, N$ lần lượt là trung điểm $SA, SD$. Đường thẳng $MN$ song song với mặt phẳng nào?',
          options: ['$(SAD)$', '$(SBC)$', '$(SAC)$', '$(SBD)$'],
          answer: 1,
          hint: '$MN$ là đường trung bình của $\\triangle SAD \\Rightarrow MN \\parallel AD$.',
          trap: '$MN$ nằm trong $(SAD)$ nên không song song với $(SAD)$.',
          explanation: 'Ta có $MN \\parallel AD \\parallel BC$, mà $BC \\subset (SBC)$ và $MN \\not\\subset (SBC)$ nên $MN \\parallel (SBC)$. Chọn **B**.'
        },
        {
          id: 'q_ch4_m5', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Điều kiện nào sau đây đủ để kết luận hai mặt phẳng phân biệt $(P)$ và $(Q)$ song song với nhau?',
          options: [
            'Có một đường thẳng $a \\subset (P)$ song song với $(Q)$.',
            'Có hai đường thẳng song song $a, b \\subset (P)$ cùng song song với $(Q)$.',
            'Có hai đường thẳng **cắt nhau** $a, b \\subset (P)$ cùng song song với $(Q)$.',
            'Mọi đường thẳng trong $(P)$ không cắt đường thẳng cho trước $d \\subset (Q)$.'
          ],
          answer: 2,
          hint: 'Định lí dấu hiệu nhận biết $(P) \\parallel (Q)$.',
          trap: 'Hai đường thẳng song song nằm trong $(P)$ cùng song song $(Q)$ không đủ đảm bảo $(P) \\parallel (Q)$.',
          explanation: 'Theo định lí, $(P)$ phải chứa **hai đường thẳng cắt nhau** cùng song song với $(Q)$. Chọn **C**.'
        },
        {
          id: 'q_ch4_m6', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Ba mặt phẳng đôi một song song $(P), (Q), (R)$ chắn trên cát tuyến $d_1$ các đoạn $AB = 3, BC = 6$, và trên cát tuyến $d_2$ đoạn $A\'B\' = 4$. Độ dài đoạn $B\'C\'$ bằng:',
          options: ['$6$', '$8$', '$9$', '$7$'],
          answer: 1,
          hint: 'Áp dụng định lí Thalès trong không gian: $\\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'}$.',
          trap: 'Nhớ ghép đúng cặp đoạn tương ứng giữa cùng 2 mặt phẳng.',
          explanation: 'Ta có $\\frac{B\'C\'}{BC} = \\frac{A\'B\'}{AB} \\Rightarrow B\'C\' = 6 \\cdot \\frac{4}{3} = 8$. Chọn **B**.'
        },
        {
          id: 'q_ch4_m7', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Trong hình hộp $ABCD.A\'B\'C\'D\'$, mặt phẳng $(AB\'D\')$ song song với mặt phẳng nào?',
          options: ['$(BDC\')$', '$(BCC\'B\')$', '$(CDD\'C\')$', '$(ACC\'A\')$'],
          answer: 0,
          hint: 'Xét hai cặp cạnh song song: $AB\' \\parallel DC\'$ và $AD\' \\parallel BC\'$.',
          trap: 'Nhớ đối chiếu hai đường chéo mặt đối diện.',
          explanation: 'Ta có $AB\' \\parallel DC\'$ và $AD\' \\parallel BC\'$ (các hình bình hành $ADC\'B\'$, $ABC\'D\'$); hai đường cắt nhau nên $(AB\'D\') \\parallel (BDC\')$. Chọn **A**.'
        },
        {
          id: 'q_ch4_m8', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy có diện tích $S_{\\text{đáy}} = 36$. Mặt phẳng $(\\alpha) \\parallel (ABCD)$ cắt cạnh $SA$ tại $M$ sao cho $\\frac{SM}{SA} = \\frac{1}{3}$. Diện tích thiết diện bằng:',
          options: ['$12$', '$6$', '$4$', '$9$'],
          answer: 2,
          hint: 'Tỉ số diện tích bằng **bình phương** tỉ số đồng dạng $k^2$.',
          trap: 'Sai lầm phổ biến: lấy $k \\cdot S_{\\text{đáy}} = \\frac{1}{3}\\cdot 36 = 12$ mà quên bình phương!',
          explanation: '$S_{\\text{td}} = \\left(\\frac{1}{3}\\right)^2 \\cdot 36 = \\frac{36}{9} = 4$. Chọn **C**.'
        },
        {
          id: 'q_ch4_m9', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Khẳng định nào sau đây là **SAI** về phép chiếu song song?',
          options: [
            'Biến ba điểm thẳng hàng thành ba điểm thẳng hàng.',
            'Biến hai đường thẳng song song thành hai đường thẳng song song (hoặc trùng).',
            'Biến hình vuông thành hình vuông.',
            'Giữ nguyên tỉ số độ dài hai đoạn thẳng cùng nằm trên một đường thẳng.'
          ],
          answer: 2,
          hint: 'Phép chiếu song song không bảo toàn góc vuông.',
          trap: 'Hình vuông chiếu song song nói chung thành hình bình hành.',
          explanation: 'Hình biểu diễn của hình vuông qua phép chiếu song song là hình bình hành (không nhất thiết là hình vuông). Chọn **C**.'
        },
        {
          id: 'q_ch4_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình thang $ABCD$ ($AD \\parallel BC$, $AD = 2BC$). Gọi $M, N$ lần lượt là trung điểm của $SA, SD$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Đường thẳng $MN$ song song với $BC$.', answer: true, explain: '$MN$ là đường trung bình $\\triangle SAD \\Rightarrow MN \\parallel AD \\parallel BC$.' },
            { label: 'b', text: 'Tứ giác $BCNM$ là hình bình hành.', answer: true, explain: '$MN = \\frac{1}{2}AD = BC$ và $MN \\parallel BC$ nên $BCNM$ là hình bình hành.' },
            { label: 'c', text: 'Giao tuyến của $(MBC)$ và $(SAD)$ là đường thẳng $MN$.', answer: true, explain: 'Vì $M$ chung, $BC \\parallel AD$ nên giao tuyến qua $M$ song song $AD$, chính là $MN$.' },
            { label: 'd', text: 'Hai đường thẳng $MB$ và $CD$ song song nhau.', answer: false, explain: '$MB$ và $CD$ không đồng phẳng nên chúng chéo nhau.' }
          ],
          trap: 'Cần cả 2 điều kiện song song và bằng nhau để kết luận tứ giác là hình bình hành.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch4_tf2', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hình hộp $ABCD.A\'B\'C\'D\'$. Xét tính đúng sai của các mệnh đề sau:',
          statements: [
            { label: 'a', text: 'Mặt phẳng $(ABB\'A\')$ song song với mặt phẳng $(CDD\'C\')$.', answer: true, explain: 'Hai mặt đối diện của hình hộp luôn song song nhau.' },
            { label: 'b', text: 'Hai đường thẳng $AC$ và $B\'D\'$ cắt nhau.', answer: false, explain: '$AC \\subset (ABCD)$ và $B\'D\' \\subset (A\'B\'C\'D\')$ nằm trên 2 mp song song và không cùng phương nên chúng **chéo nhau**!' },
            { label: 'c', text: 'Mặt phẳng $(BDA\')$ song song với mặt phẳng $(B\'D\'C)$.', answer: true, explain: '$BD \\parallel B\'D\'$ và $BA\' \\parallel CD\'$ (hai đường cắt nhau).' },
            { label: 'd', text: 'Bốn đường chéo của hình hộp đồng quy tại trung điểm mỗi đường.', answer: true, explain: 'Đây là tính chất cơ bản của mọi hình hộp.' }
          ],
          trap: 'Hai đường thẳng nằm trên 2 mặt phẳng song song có thể song song hoặc chéo nhau (không bao giờ cắt nhau).',
          explanation: 'Kết quả: a Đúng, b Sai, c Đúng, d Đúng.'
        },
        {
          id: 'q_ch4_tf3', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho 3 mặt phẳng đôi một song song $(P), (Q), (R)$ chắn trên 2 cát tuyến $d_1, d_2$ lần lượt tại $A, B, C$ và $A\', B\', C\'$ (với $B$ giữa $A, C$). Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Ta luôn có tỉ số $\\frac{AB}{BC} = \\frac{A\'B\'}{B\'C\'}$.', answer: true, explain: 'Hệ quả trực tiếp của định lí Thalès trong không gian.' },
            { label: 'b', text: 'Ta luôn có $AB = A\'B\'$.', answer: false, explain: 'Chỉ bằng nhau khi 2 cát tuyến song song nhau.' },
            { label: 'c', text: 'Nếu $B$ là trung điểm $AC$ thì $B\'$ là trung điểm $A\'C\'$.', answer: true, explain: 'Vì $\\frac{A\'B\'}{B\'C\'} = \\frac{AB}{BC} = 1$.' },
            { label: 'd', text: 'Phép chiếu song song theo phương song song với $(P)$ không chiếu được điểm $A$ lên $(Q)$.', answer: true, explain: 'Phương chiếu bắt buộc phải cắt mặt phẳng chiếu.' }
          ],
          trap: 'Định lí Thalès bảo toàn **tỉ số** các đoạn tương ứng, không bảo toàn độ dài tuyệt đối.',
          explanation: 'Kết quả: a Đúng, b Sai, c Đúng, d Đúng.'
        },
        {
          id: 'q_ch4_s1', type: 'short_answer', difficulty: 'Nhận biết',
          stem: 'Một hình tứ diện $S.ABC$ có tất cả bao nhiêu cạnh?',
          answer: 6, tolerance: 0.01,
          hint: 'Đếm 3 cạnh đáy + 3 cạnh bên.',
          trap: 'Không đếm trùng cạnh chung.',
          explanation: 'Tứ diện có 4 đỉnh nên số cạnh là $C_4^2 = 6$. Đáp số: **6**.'
        },
        {
          id: 'q_ch4_s2', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình thang có $AD = 8, BC = 4$ ($AD \\parallel BC$). Gọi $M, N$ là trung điểm $SA, SD$. Tính độ dài đoạn $MN$.',
          answer: 4, tolerance: 0.01,
          hint: '$MN$ là đường trung bình của $\\triangle SAD$.',
          trap: 'Độ dài $MN$ chỉ phụ thuộc $AD$, không phải $AD + BC$.',
          explanation: '$MN = \\frac{1}{2}AD = \\frac{8}{2} = 4$. Đáp số: **4**.'
        },
        {
          id: 'q_ch4_s3', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Trong $\\triangle SAB$, lấy trung điểm $M$ của $SA$ và điểm $N$ trên cạnh $SB$ sao cho $\\frac{SN}{SB} = \\frac{1}{3}$. Gọi $I = MN \\cap AB$. Tính tỉ số $\\frac{IA}{IB}$ (dùng Menelaus, nhập số thập phân).',
          answer: 0.5, tolerance: 0.01,
          hint: 'Áp dụng Menelaus cho $\\triangle SAB$ và cát tuyến $M, N, I$: $\\frac{MS}{MA}\\cdot \\frac{IA}{IB}\\cdot \\frac{NB}{NS} = 1$.',
          trap: 'Nhớ $\\frac{NB}{NS} = \\frac{2}{1} = 2$, không phải $\\frac{1}{2}$!',
          explanation: 'Ta có $\\frac{MS}{MA} = 1$ và $\\frac{NB}{NS} = 2$. Theo Menelaus: $1 \\cdot \\frac{IA}{IB} \\cdot 2 = 1 \\Rightarrow \\frac{IA}{IB} = \\frac{1}{2} = 0{,}5$. Khi thi thật tô **0,5**.'
        },
        {
          id: 'q_ch4_s4', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $6$. Mặt phẳng $(\\alpha)$ qua trung điểm $M$ của $SA$ và song song với $(ABCD)$. Tính diện tích thiết diện tạo bởi $(\\alpha)$ và hình chóp.',
          answer: 9, tolerance: 0.01,
          hint: '$S_{\\text{đáy}} = 36$, tỉ số đồng dạng $k = \\frac{SM}{SA} = \\frac{1}{2}$.',
          trap: 'Diện tích tỉ lệ với $k^2 = \\frac{1}{4}$, không phải $k = \\frac{1}{2}$!',
          explanation: '$S_{\\text{td}} = \\left(\\frac{1}{2}\\right)^2 \\cdot 6^2 = \\frac{36}{4} = 9$. Đáp số: **9**.'
        },
        {
          id: 'q_ch4_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Gọi $M, N$ lần lượt là trung điểm của $SA, SB$. Chứng minh $(OMN) \\parallel (SCD)$ và tìm giao tuyến $(OMN) \\cap (SBC)$.',
          hint: 'Chứng minh $MN \\parallel (SCD)$ và $MO \\parallel (SCD)$ (cắt nhau tại $M$); dùng giao tuyến song song với $MN$.',
          trap: 'Bắt buộc ghi rõ điều kiện $MN, MO$ cắt nhau tại $M$ và cùng nằm trong $(OMN)$.',
          rubric: [
            'Chứng minh $MN \\parallel AB \\parallel CD \\Rightarrow MN \\parallel (SCD)$ (0,3đ)',
            'Chứng minh $MO \\parallel SC$ (đường trung bình $\\triangle SAC$) $\\Rightarrow MO \\parallel (SCD)$ (0,3đ)',
            'Kết luận $(OMN) \\parallel (SCD)$ vì $MN \\cap MO = M$ (0,2đ)',
            'Tìm giao tuyến $(OMN) \\cap (SBC)$: qua $N$ song song với $BC$ (0,2đ)'
          ],
          explanation: 'Trong $\\triangle SAB$, $MN \\parallel AB \\parallel CD \\Rightarrow MN \\parallel (SCD)$. Trong $\\triangle SAC$, $O$ trung điểm $AC$, $M$ trung điểm $SA \\Rightarrow MO \\parallel SC \\Rightarrow MO \\parallel (SCD)$. Do $MN \\cap MO = M$ nên $(OMN) \\parallel (SCD)$. Giao tuyến $(OMN) \\cap (SBC)$ đi qua $N$ và song song $BC$ (vì $NO \\parallel AD \\parallel BC$ hoặc $(OMN) \\parallel (SCD)$).'
        },
        {
          id: 'q_ch4_e2', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy là hình vuông cạnh $a$. Lấy điểm $M$ trên cạnh $SA$ sao cho $\\frac{SM}{SA} = \\frac{2}{3}$. Dựng thiết diện của hình chóp cắt bởi mp $(\\alpha)$ qua $M$ song song với $(ABCD)$ và tính diện tích thiết diện theo $a$.',
          hint: 'Kẻ các đường thẳng song song với các cạnh đáy lần lượt trên từng mặt bên để khép kín tứ giác $MNPQ$.',
          trap: 'Quên chứng minh $MNPQ$ là hình vuông đồng dạng với $ABCD$ trước khi bình phương tỉ số.',
          rubric: [
            'Dựng đúng $MN \\parallel AB$, $NP \\parallel BC$, $PQ \\parallel CD$, $QM \\parallel DA$ (0,4đ)',
            'Chứng minh $MNPQ$ là hình vuông cạnh $\\frac{2}{3}a$ (0,3đ)',
            'Tính đúng $S_{MNPQ} = \\frac{4}{9}a^2$ (0,3đ)'
          ],
          explanation: 'Do $(\\alpha) \\parallel (ABCD)$ nên các giao tuyến song song với từng cạnh đáy tương ứng. Theo định lí Thalès, $MN = NP = PQ = QM = \\frac{2}{3}a$ và các góc vuông được bảo toàn trong mặt phẳng song song đáy. Vậy thiết diện là hình vuông có diện tích $S = \\left(\\frac{2}{3}a\\right)^2 = \\frac{4}{9}a^2$.'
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
      subtitle: 'Giới hạn dãy số, CSN lùi vô hạn, giới hạn hàm số, 4 dạng vô định và hàm liên tục',
      lessons: [
        {
          id: 'ch5_l15',
          lessonNumber: 15,
          title: 'Bài 15: Giới hạn của dãy số',
          theoryHtml:
            '<p><strong>Giới hạn hữu hạn cơ bản:</strong></p>' +
            '<div class="formula-block">$$\\lim\\frac{1}{n^k} = 0\\;(k \\in \\mathbb{N}^*),\\qquad \\lim q^n = 0\\;(|q| < 1),\\qquad \\lim c = c$$</div>' +
            '<p><strong>Các phép toán trên giới hạn hữu hạn:</strong> Nếu $\\lim u_n = a$ và $\\lim v_n = b$ thì $\\lim(u_n \\pm v_n) = a \\pm b$; $\\lim(u_n \\cdot v_n) = a\\cdot b$; $\\lim\\frac{u_n}{v_n} = \\frac{a}{b}$ ($b \\neq 0$); và $\\lim\\sqrt{u_n} = \\sqrt{a}$ ($u_n \\ge 0, a \\ge 0$).</p>' +
            '<p><strong>Tổng của cấp số nhân lùi vô hạn ($|q| < 1$):</strong></p>' +
            '<div class="formula-block">$$S = u_1 + u_1 q + u_1 q^2 + \\cdots = \\frac{u_1}{1 - q}\\qquad (|q| < 1)$$</div>' +
            '<p><em>Ứng dụng đổi số thập phân vô hạn tuần hoàn ra phân số:</em> $0,(3) = \\frac{3}{10} + \\frac{3}{100} + \\cdots = \\frac{3/10}{1 - 1/10} = \\frac{1}{3}$; $0,(12) = \\frac{12}{100} + \\frac{12}{10000} + \\cdots = \\frac{12/100}{1 - 1/100} = \\frac{12}{99} = \\frac{4}{33}$.</p>' +
            '<p><strong>Giới hạn vô cực:</strong> $\\lim n^k = +\\infty$ ($k \\in \\mathbb{N}^*$); $\\lim q^n = +\\infty$ ($q > 1$). Nếu $\\lim u_n = a \\neq 0$ và $\\lim v_n = \\pm\\infty$ thì $\\lim\\frac{u_n}{v_n} = 0$; nếu $\\lim u_n = a > 0, \\lim v_n = 0, v_n > 0$ thì $\\lim\\frac{u_n}{v_n} = +\\infty$.</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Phân thức đa thức (chia cho $n^k$ bậc cao nhất):</strong> Với $\\lim\\frac{a n^k + \\cdots}{b n^m + \\cdots}$ ($a, b \\neq 0$): nếu $k < m$ ra $0$; nếu $k = m$ ra $\\frac{a}{b}$; nếu $k > m$ ra $\\pm\\infty$ (tùy dấu $\\frac{a}{b}$).</li>' +
              '<li><strong>Dãy chứa lũy thừa mũ $n$ (chia cho $c^n$ cơ số lớn nhất):</strong> Chia cả tử và mẫu cho $c^n$ với $|c|$ lớn nhất (VD: gặp $2^n, (-3)^n, 5^n$ thì chia cho $5^n$).</li>' +
              '<li><strong>Dạng $\\infty - \\infty$ chứa căn (nhân lượng liên hợp):</strong>' +
                '<div class="formula-block">$$\\sqrt{A} - \\sqrt{B} = \\frac{A - B}{\\sqrt{A} + \\sqrt{B}},\\qquad \\sqrt[3]{A} - \\sqrt[3]{B} = \\frac{A - B}{\\sqrt[3]{A^2} + \\sqrt[3]{AB} + \\sqrt[3]{B^2}}$$</div>' +
              '</li>' +
              '<li><strong>Đổi số thập phân tuần hoàn:</strong> Tách phần nguyên và phần chu kì đầu tiên làm $u_1$, công bội $q = 10^{-p}$ ($p$ là độ dài chu kì), rồi thay vào $S = \\frac{u_1}{1 - q}$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p><strong>Dò nhanh giới hạn dãy số:</strong> Nhập biểu thức theo biến $x$, bấm <kbd>CALC</kbd>, gán <code>10^10</code> đối với phân thức đa thức. Với dãy chứa lũy thừa $a^n$, chỉ nên gán <code>x = 100</code> để tránh lỗi tràn số (Math ERROR).</p>' +
            '<p><strong>Đổi số thập phân vô hạn tuần hoàn trên fx-580VN X:</strong> Bấm <kbd>ALPHA</kbd> <kbd>√</kbd> để nhập dấu ngoặc chu kì (VD: <code>0.(12)</code>) rồi bấm <kbd>=</kbd> được ngay $\\frac{4}{33}$.</p>',
          trap: 'Hai bẫy hay mất điểm: (1) Quên kiểm tra điều kiện $|q| < 1$ hoặc nhầm dấu $1 - (-q) = 1 + q$ khi tính tổng CSN lùi vô hạn; (2) Chọn sai cơ số lớn nhất khi có dấu âm (VD giữa $(-3)^n$ và $2^n$ phải chia cho $3^n$, không phải $2^n$!).'
        },
        {
          id: 'ch5_l16',
          lessonNumber: 16,
          title: 'Bài 16: Giới hạn của hàm số',
          theoryHtml:
            '<p><strong>Giới hạn hữu hạn tại điểm $x_0$ &amp; giới hạn một bên:</strong> Hàm số $f(x)$ có giới hạn $L$ tại $x_0$ khi và chỉ khi hai giới hạn một bên cùng tồn tại và bằng nhau:</p>' +
            '<div class="formula-block">$$\\lim_{x \\to x_0} f(x) = L \\iff \\lim_{x \\to x_0^+} f(x) = \\lim_{x \\to x_0^-} f(x) = L$$</div>' +
            '<p><strong>Giới hạn tại vô cực &amp; căn bậc chẵn (CỰC KÌ QUAN TRỌNG):</strong></p>' +
            '<div class="formula-block">$$\\sqrt{x^2 + ax + b} = |x|\\sqrt{1 + \\frac{a}{x} + \\frac{b}{x^2}} = \\begin{cases} x\\sqrt{1 + \\frac{a}{x} + \\frac{b}{x^2}} & \\text{khi } x \\to +\\infty \\\\ -x\\sqrt{1 + \\frac{a}{x} + \\frac{b}{x^2}} & \\text{khi } x \\to -\\infty \\end{cases}$$</div>' +
            '<p>Trong khi đó, căn bậc lẻ <strong>giữ nguyên dấu</strong>: $\\sqrt[3]{x^3 + ax^2} = x\\sqrt[3]{1 + \\frac{a}{x}}$ với mọi $x \\to \\pm\\infty$.</p>' +
            '<p><strong>Giới hạn vô cực (quy tắc $\\frac{L}{0^\\pm}$):</strong> Khi tử tiến về $L \\neq 0$ và mẫu tiến về $0$, kết quả là $+\\infty$ nếu tử và mẫu <em>cùng dấu</em>, là $-\\infty$ nếu tử và mẫu <em>trái dấu</em> ($\\frac{L}{0^\\pm} = \\pm\\infty$ tùy dấu $L$).</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Dạng $\\frac{0}{0}$:</strong> Đa thức $\\to$ phân tích nhân tử chung $(x - x_0)$ (hoặc sơ đồ Horner) rồi rút gọn. Chứa căn bậc 2 / bậc 3 $\\to$ nhân cả tử và mẫu với lượng liên hợp tương ứng rồi khử $(x - x_0)$.</li>' +
              '<li><strong>Dạng $\\frac{\\infty}{\\infty}$:</strong> Chia cả tử và mẫu cho $x^k$ bậc cao nhất. Khi $x \\to -\\infty$, <strong>luôn viết bước trung gian $|x| = -x$</strong> khi rút $x^2$ ra ngoài căn bậc hai.</li>' +
              '<li><strong>Dạng $\\infty - \\infty$:</strong> Nếu chứa căn (như $\\sqrt{x^2 + ax} - x$ khi $x \\to +\\infty$ hoặc $\\sqrt{x^2 + ax} + x$ khi $x \\to -\\infty$), nhân lượng liên hợp để đưa về $\\frac{\\infty}{\\infty}$.</li>' +
              '<li><strong>Dạng $0 \\cdot \\infty$:</strong> Quy đồng hoặc đưa về $\\frac{0}{0}$ / $\\frac{\\infty}{\\infty}$ trước khi khử vô định.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p><strong>Phím <kbd>CALC</kbd> dò đủ 4 tình huống giới hạn:</strong></p>' +
            '<ul>' +
              '<li>$x \\to +\\infty$: gán <code>10^10</code> (với dạng $\\infty - \\infty$ chứa căn nên dùng <code>10^6</code> để tránh mất chữ số có nghĩa).</li>' +
              '<li>$x \\to -\\infty$: gán <code>-10^10</code> (hoặc <code>-10^6</code> nếu có hiệu hai căn).</li>' +
              '<li>$x \\to x_0^+$: gán <code>x0 + 10^-7</code>.</li>' +
              '<li>$x \\to x_0^-$: gán <code>x0 - 10^-7</code>.</li>' +
            '</ul>',
          trap: 'Hai bẫy lớn nhất Bài 16: (1) Quên dấu trừ trong $\\sqrt{x^2 + ax} = |x|\\sqrt{1 + \\frac{a}{x}} = -x\\sqrt{1 + \\frac{a}{x}}$ khi $x \\to -\\infty$; (2) Xét nhầm dấu mẫu số $0^+$ và $0^-$ trong giới hạn một bên $\\frac{L}{0^\\pm}$ (VD khi $x \\to 2^-$ thì $x - 2 < 0$, tức mẫu là $0^-$!).'
        },
        {
          id: 'ch5_l17',
          lessonNumber: 17,
          title: 'Bài 17: Hàm số liên tục',
          theoryHtml:
            '<p><strong>Điều kiện liên tục tại một điểm $x_0$:</strong> Hàm số $f(x)$ xác định trên khoảng chứa $x_0$ được gọi là liên tục tại $x_0$ khi và chỉ khi:</p>' +
            '<div class="formula-block">$$\\lim_{x \\to x_0^+} f(x) = \\lim_{x \\to x_0^-} f(x) = f(x_0)$$</div>' +
            '<p><strong>Liên tục trên khoảng / đoạn:</strong> Liên tục trên $(a; b)$ nếu liên tục tại mọi điểm thuộc $(a; b)$. Liên tục trên $[a; b]$ nếu liên tục trên $(a; b)$ và $\\lim_{x\\to a^+} f(x) = f(a)$, $\\lim_{x\\to b^-} f(x) = f(b)$.</p>' +
            '<p><strong>Tính liên tục của hàm sơ cấp:</strong> Các hàm đa thức, phân thức hữu tỉ, lượng giác ($\\sin, \\cos, \\tan, \\cot$), hàm mũ, hàm lôgarit đều <strong>liên tục trên từng khoảng xác định</strong> của chúng.</p>' +
            '<p><strong>Định lí giá trị trung gian (chứng minh có nghiệm):</strong> Nếu hàm $f(x)$ liên tục trên $[a; b]$ và $f(a)\\cdot f(b) < 0$ thì phương trình $f(x) = 0$ có <strong>ít nhất một nghiệm</strong> $c \\in (a; b)$. Mở rộng: nếu tìm được $k$ khoảng mở rời nhau mà tại hai đầu mỗi khoảng $f$ trái dấu thì phương trình có <strong>ít nhất $k$ nghiệm phân biệt</strong>.</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Tìm tham số $m$ để hàm 2 nhánh liên tục tại $x_0$:</strong> (B1) Tính $f(x_0)$ theo nhánh có dấu $=\\,$; (B2) Tính $\\lim_{x \\to x_0^+} f(x)$ và $\\lim_{x \\to x_0^-} f(x)$ (hoặc $\\lim_{x\\to x_0} f(x)$); (B3) Giải phương trình cho ba giá trị đó bằng nhau.</li>' +
              '<li><strong>Chứng minh phương trình $f(x) = 0$ có ít nhất $k$ nghiệm:</strong> (B1) Nêu rõ $f(x)$ liên tục trên $[a; b]$; (B2) Chọn các mốc $x_1 < x_2 < \\cdots < x_{k+1}$ sao cho $f(x_i)\\cdot f(x_{i+1}) < 0$ (nếu có tham số $m$, chọn mốc triệt tiêu $m$ hoặc xét dấu theo $m$); (B3) Kết luận mỗi khoảng mở $(x_i; x_{i+1})$ có ít nhất 1 nghiệm, vì rời nhau nên có ít nhất $k$ nghiệm phân biệt.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p><strong>Tìm nhanh cặp mốc đổi dấu:</strong> Vào <strong>TABLE (<kbd>MENU</kbd> <kbd>8</kbd>)</strong>, nhập vế trái $f(x)$, đặt Start/End theo khoảng cần xét và Step $= 0{,}5$. Cứ mỗi lần cột $f(x)$ đổi dấu từ âm sang dương (hoặc ngược lại) là chắc chắn có nghiệm trong khoảng đó.</p>',
          trap: 'Quên câu bắt buộc "hàm số liên tục trên đoạn $[a; b]$" trước khi dùng $f(a)\\cdot f(b) < 0$ (VD $f(x) = \\frac{1}{x}$ có $f(-1)f(1) < 0$ nhưng vô nghiệm vì gián đoạn tại $0$!). Ngoài ra nhớ ghi nghiệm thuộc khoảng **mở** $(a; b)$.'
        }
      ],
      flashcards: [
        { id: 'fc_ch5_1', front: 'Hai giới hạn hữu hạn cơ bản của dãy số', back: '$\\lim\\frac{1}{n^k} = 0\\;(k \\in \\mathbb{N}^*)$, $\\lim q^n = 0\\;(|q| < 1)$', note: 'Nếu $q > 1$ thì $\\lim q^n = +\\infty$; nếu $q \\le -1$ thì không tồn tại giới hạn.', trap: 'Đừng nhầm $q = -1$ có giới hạn bằng $0$.' },
        { id: 'fc_ch5_2', front: 'Quy tắc bậc tử $k$ và bậc mẫu $m$ của $\\lim\\frac{a n^k + \\cdots}{b n^m + \\cdots}$', back: '$k < m \\Rightarrow 0$; $k = m \\Rightarrow \\frac{a}{b}$; $k > m \\Rightarrow \\pm\\infty$', note: 'Áp dụng nhanh bằng cách chia cả tử và mẫu cho $n^{\\max(k, m)}$.', trap: 'Cẩn thận khi hệ số cao nhất bị ẩn sau dấu ngoặc hoặc lũy thừa.' },
        { id: 'fc_ch5_3', front: 'Tổng cấp số nhân lùi vô hạn ($|q| < 1$)', back: '$S = \\frac{u_1}{1 - q}$', note: 'Dùng để đổi số thập phân vô hạn tuần hoàn: $0,(3) = \\frac{3/10}{1 - 1/10} = \\frac{1}{3}$.', trap: 'Bắt buộc $|q| < 1$; chú ý dấu trừ kép khi $q < 0$.' },
        { id: 'fc_ch5_4', front: 'Hai công thức liên hợp căn bậc 2 & bậc 3', back: '$\\sqrt{A}-\\sqrt{B} = \\frac{A-B}{\\sqrt{A}+\\sqrt{B}}$; $\\sqrt[3]{A}-\\sqrt[3]{B} = \\frac{A-B}{\\sqrt[3]{A^2}+\\sqrt[3]{AB}+\\sqrt[3]{B^2}}$', note: 'Dùng khử vô định $\\infty - \\infty$ và $\\frac{0}{0}$ chứa căn.', trap: 'Liên hợp bậc 3 có mẫu là bình phương thiếu (không có số $2$ ở giữa).' },
        { id: 'fc_ch5_5', front: 'Mẹo xử lí dãy chứa $a^n, b^n$', back: 'Chia cả tử và mẫu cho $c^n$ với $|c|$ **lớn nhất**', note: 'VD: gặp $2^n$ và $(-3)^n$ thì chia cả tử và mẫu cho $3^n$.', trap: 'Đừng chọn cơ số theo dấu dương mà phải theo trị tuyệt đối $|c|$.' },
        { id: 'fc_ch5_6', front: '$\\lim_{x \\to -\\infty} \\frac{\\sqrt{x^2 + ax}}{x} = ?$', back: '$-1$', note: 'Vì khi $x < 0$, $\\sqrt{x^2 + ax} = |x|\\sqrt{1 + \\frac{a}{x}} = -x\\sqrt{1 + \\frac{a}{x}}$.', trap: 'Bẫy mất điểm nặng nhất Chương V: ra $+1$ vì quên dấu trừ!' },
        { id: 'fc_ch5_7', front: 'Điều kiện để tồn tại $\\lim_{x \\to x_0} f(x) = L$', back: '$\\lim_{x \\to x_0^+} f(x) = \\lim_{x \\to x_0^-} f(x) = L$', note: 'Hàm từng nhánh luôn phải tách 2 giới hạn một bên.', trap: 'Hai giới hạn một bên khác nhau thì không tồn tại giới hạn tại $x_0$.' },
        { id: 'fc_ch5_8', front: 'Quy tắc dấu giới hạn dạng $\\frac{L}{0^\\pm}$ ($L \\neq 0$)', back: 'Cùng dấu $\\Rightarrow +\\infty$; trái dấu $\\Rightarrow -\\infty$', note: 'VD: $x \\to 2^-$ thì $x - 2 \\to 0^-$ (âm), $\\frac{5}{0^-} = -\\infty$.', trap: 'Xét sai dấu mẫu $0^+$ và $0^-$ là sai ngược dấu vô cực.' },
        { id: 'fc_ch5_9', front: 'Cách khử dạng vô định $\\frac{0}{0}$', back: 'Phân tích nhân tử chung $(x - x_0)$ hoặc nhân lượng liên hợp', note: 'Sau khi rút gọn $(x - x_0)$, thế trực tiếp $x = x_0$.', trap: 'Không được thế $x = x_0$ ngay khi mẫu còn bằng $0$.' },
        { id: 'fc_ch5_10', front: '3 điều kiện để $f(x)$ liên tục tại $x_0$', back: 'Xác định tại $x_0$ và $\\lim_{x \\to x_0^+} f(x) = \\lim_{x \\to x_0^-} f(x) = f(x_0)$', note: 'Chỉ cần một trong ba yếu tố không thỏa là hàm gián đoạn tại $x_0$.', trap: 'Quên kiểm tra hàm xác định tại $x_0$ trước khi kết luận.' },
        { id: 'fc_ch5_11', front: 'Tính liên tục của các hàm sơ cấp cơ bản', back: 'Liên tục trên **từng khoảng xác định** của chúng', note: 'Đa thức liên tục trên $\\mathbb{R}$; phân thức hữu tỉ liên tục nơi mẫu $\\neq 0$.', trap: 'Đừng nhầm hàm $\\frac{1}{x}$ liên tục trên $\\mathbb{R}$ (nó gián đoạn tại $0$).' },
        { id: 'fc_ch5_12', front: 'Định lí giá trị trung gian (chứng minh $k$ nghiệm)', back: '$f$ liên tục trên $[a; b]$ và $f(a)\\cdot f(b) < 0 \\Rightarrow$ ít nhất 1 nghiệm $c \\in (a; b)$', note: 'Chọn $k$ khoảng mở rời nhau đan dấu $\\Rightarrow$ ít nhất $k$ nghiệm phân biệt.', trap: 'Phải nêu liên tục trên $[a; b]$ và kết luận trong khoảng mở $(a; b)$.' }
      ],
      questions: [
        {
          id: 'q_ch5_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Giá trị của $\\lim\\frac{3n^2 - n + 1}{2n^2 + 5}$ bằng:',
          options: ['$\\frac{3}{2}$', '$0$', '$\\frac{1}{5}$', '$+\\infty$'],
          answer: 0,
          hint: 'Bậc tử bằng bậc mẫu ($n^2$), chia cả tử và mẫu cho $n^2$.',
          trap: 'Không nhìn vào hệ số tự do $\\frac{1}{5}$.',
          explanation: 'Chia cả tử và mẫu cho $n^2$, được $\\lim\\frac{3 - 1/n + 1/n^2}{2 + 5/n^2} = \\frac{3}{2}$. Chọn **A**.'
        },
        {
          id: 'q_ch5_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Giá trị của $\\lim\\frac{2\\cdot 3^n - 5^n}{2\\cdot 5^n + 3^n}$ bằng:',
          options: ['$1$', '$-\\frac{1}{2}$', '$\\frac{1}{2}$', '$-1$'],
          answer: 1,
          hint: 'Chia cả tử và mẫu cho $5^n$ (cơ số lớn nhất).',
          trap: 'Quên dấu trừ đứng trước $5^n$ trên tử số.',
          explanation: 'Chia cả tử và mẫu cho $5^n$: $\\lim\\frac{2(3/5)^n - 1}{2 + (3/5)^n} = \\frac{0 - 1}{2 + 0} = -\\frac{1}{2}$. Chọn **B**.'
        },
        {
          id: 'q_ch5_m3', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Tổng của cấp số nhân lùi vô hạn $1 - \\frac{1}{3} + \\frac{1}{9} - \\frac{1}{27} + \\cdots$ bằng:',
          options: ['$\\frac{3}{2}$', '$\\frac{2}{3}$', '$\\frac{3}{4}$', '$\\frac{4}{3}$'],
          answer: 2,
          hint: 'Xác định đúng $u_1 = 1$ và $q = -\\frac{1}{3}$ rồi dùng $S = \\frac{u_1}{1 - q}$.',
          trap: 'Bẫy dấu âm: mẫu là $1 - (-\\frac{1}{3}) = \\frac{4}{3}$, không phải $1 - \\frac{1}{3}$.',
          explanation: '$S = \\frac{1}{1 - (-1/3)} = \\frac{1}{4/3} = \\frac{3}{4}$. Chọn **C**.'
        },
        {
          id: 'q_ch5_m4', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Giá trị của $\\lim(\\sqrt{n^2 + 4n} - n)$ bằng:',
          options: ['$0$', '$2$', '$4$', '$+\\infty$'],
          answer: 1,
          hint: 'Dạng $\\infty - \\infty$: nhân và chia với lượng liên hợp $\\sqrt{n^2 + 4n} + n$.',
          trap: 'Đừng kết luận vội $\\sqrt{n^2} - n = 0$ vì còn hạng tử $4n$!',
          explanation: '$\\lim\\frac{(n^2 + 4n) - n^2}{\\sqrt{n^2 + 4n} + n} = \\lim\\frac{4n}{n(\\sqrt{1 + 4/n} + 1)} = \\frac{4}{1 + 1} = 2$. Chọn **B**.'
        },
        {
          id: 'q_ch5_m5', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Giá trị của $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$ bằng:',
          options: ['$0$', '$2$', '$4$', '$+\\infty$'],
          answer: 2,
          hint: 'Phân tích $x^2 - 4 = (x - 2)(x + 2)$.',
          trap: 'Dạng $\\frac{0}{0}$ phải khử nhân tử chung trước khi thay số.',
          explanation: '$\\lim_{x\\to 2}\\frac{(x-2)(x+2)}{x-2} = \\lim_{x\\to 2}(x + 2) = 4$. Chọn **C**.'
        },
        {
          id: 'q_ch5_m6', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Giá trị của $\\lim_{x \\to -\\infty} \\frac{\\sqrt{4x^2 + 1}}{x - 3}$ bằng:',
          options: ['$2$', '$-2$', '$4$', '$-4$'],
          answer: 1,
          hint: 'Khi $x \\to -\\infty$, $\\sqrt{x^2} = |x| = -x$.',
          trap: 'Bẫy cực nặng: quên dấu âm khi rút $x$ ra khỏi căn bậc hai!',
          explanation: '$\\frac{|x|\\sqrt{4 + 1/x^2}}{x(1 - 3/x)} = \\frac{-x\\sqrt{4 + 1/x^2}}{x(1 - 3/x)} \\to -2$. Chọn **B**.'
        },
        {
          id: 'q_ch5_m7', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Giới hạn một bên $\\lim_{x \\to 2^-} \\frac{3x - 1}{x - 2}$ bằng:',
          options: ['$+\\infty$', '$-\\infty$', '$3$', '$0$'],
          answer: 1,
          hint: 'Tử số tiến về $5 > 0$; khi $x \\to 2^-$ thì $x < 2$ nên $x - 2 \\to 0^-$.',
          trap: 'Đừng nhầm $0^-$ thành $0^+$ dẫn đến sai dấu $+\\infty$.',
          explanation: 'Ta có $\\lim_{x\\to 2^-}(3x - 1) = 5 > 0$ và $x - 2 \\to 0^-$ (âm). Áp dụng $\\frac{L}{0^-}$ với $L > 0$ được $-\\infty$. Chọn **B**.'
        },
        {
          id: 'q_ch5_m8', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Tìm $m$ để hàm số $f(x) = \\begin{cases} \\frac{x^2 - 1}{x - 1} & \\text{khi } x \\neq 1 \\\\ m & \\text{khi } x = 1 \\end{cases}$ liên tục tại $x = 1$.',
          options: ['$m = 0$', '$m = 1$', '$m = 2$', '$m = -1$'],
          answer: 2,
          hint: 'Cho $m = f(1) = \\lim_{x\\to 1} f(x)$.',
          trap: 'Đừng thay trực tiếp $x = 1$ vào $\\frac{x^2-1}{x-1}$.',
          explanation: '$\\lim_{x\\to 1} \\frac{(x-1)(x+1)}{x-1} = \\lim_{x\\to 1}(x+1) = 2 \\Rightarrow m = 2$. Chọn **C**.'
        },
        {
          id: 'q_ch5_m9', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho $f(x) = x^3 - 3x + 1$. Áp dụng định lí giá trị trung gian, phương trình $f(x) = 0$ chắc chắn có ít nhất một nghiệm thuộc khoảng nào sau đây?',
          options: ['$(0; 1)$', '$(2; 3)$', '$(-3; -2)$', '$(3; 4)$'],
          answer: 0,
          hint: 'Tính giá trị $f$ tại hai đầu mút từng khoảng để tìm cặp trái dấu.',
          trap: 'Chỉ cần $f(a)\\cdot f(b) < 0$ (cùng dấu thì chưa kết luận được).',
          explanation: '$f(x)$ là đa thức nên liên tục trên $\\mathbb{R}$. Ta có $f(0) = 1 > 0$ và $f(1) = -1 < 0 \\Rightarrow f(0)\\cdot f(1) < 0$, nên có ít nhất 1 nghiệm thuộc $(0; 1)$. Chọn **A**.'
        },
        {
          id: 'q_ch5_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Xét hai dãy số và chuỗi vô hạn sau. Các mệnh đề sau đúng hay sai?',
          statements: [
            { label: 'a', text: 'Dãy số $u_n = \\left(-\\frac{2}{3}\\right)^n$ có giới hạn bằng $0$.', answer: true, explain: 'Vì $\\left|-\\frac{2}{3}\\right| = \\frac{2}{3} < 1$ nên $\\lim u_n = 0$.' },
            { label: 'b', text: 'Dãy số $v_n = \\frac{4n^2 - 1}{2n^3 + n}$ có giới hạn bằng $2$.', answer: false, explain: 'Bậc tử ($2$) nhỏ hơn bậc mẫu ($3$) nên $\\lim v_n = 0$, không phải $2$.' },
            { label: 'c', text: 'Số thập phân vô hạn tuần hoàn $0,(3)$ đổi ra phân số bằng $\\frac{1}{3}$.', answer: true, explain: '$0,(3) = \\frac{3/10}{1 - 1/10} = \\frac{3}{9} = \\frac{1}{3}$.' },
            { label: 'd', text: 'Cấp số nhân có $u_1 = 2, q = \\frac{3}{2}$ có tổng lùi vô hạn bằng $-4$.', answer: false, explain: 'Vì $|q| = \\frac{3}{2} > 1$ nên cấp số nhân KHÔNG lùi vô hạn, không áp dụng được $S = \\frac{u_1}{1-q}$!' }
          ],
          trap: 'Luôn kiểm tra $|q| < 1$ trước khi thế công thức tổng CSN lùi vô hạn.',
          explanation: 'Kết quả: a Đúng, b Sai, c Đúng, d Sai.'
        },
        {
          id: 'q_ch5_tf2', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hàm số $f(x) = \\frac{x^2 - 3x + 2}{x - 1}$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Hàm số xác định tại $x = 1$.', answer: false, explain: 'Mẫu số bằng $0$ tại $x = 1$.' },
            { label: 'b', text: '$\\lim_{x \\to 1} f(x) = -1$.', answer: true, explain: '$\\frac{(x-1)(x-2)}{x-1} = x - 2 \\to 1 - 2 = -1$.' },
            { label: 'c', text: 'Hàm số liên tục trên khoảng $(1; +\\infty)$.', answer: true, explain: 'Trên $(1; +\\infty)$ hàm là phân thức có mẫu khác $0$ nên liên tục.' },
            { label: 'd', text: '$\\lim_{x \\to +\\infty} f(x) = 1$.', answer: false, explain: 'Bậc tử lớn hơn bậc mẫu ($x - 2$) nên $\\lim_{x\\to+\\infty} f(x) = +\\infty$.' }
          ],
          trap: 'Hàm rút gọn thành $x - 2$ chỉ đúng khi $x \\neq 1$.',
          explanation: 'Kết quả: a Sai, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch5_tf3', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hàm số $g(x) = \\begin{cases} \\frac{\\sqrt{x + 3} - 2}{x - 1} & \\text{khi } x > 1 \\\\ ax + \\frac{3}{4} & \\text{khi } x \\le 1 \\end{cases}$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Giá trị $g(1) = a + \\frac{3}{4}$.', answer: true, explain: 'Thay $x = 1$ vào nhánh có điều kiện $x \\le 1$.' },
            { label: 'b', text: 'Giới hạn phải $\\lim_{x \\to 1^+} g(x) = \\frac{1}{4}$.', answer: true, explain: 'Liên hợp: $\\frac{x - 1}{(x-1)(\\sqrt{x+3}+2)} = \\frac{1}{\\sqrt{x+3}+2} \\to \\frac{1}{4}$.' },
            { label: 'c', text: 'Hàm số liên tục tại $x = 1$ khi $a = -\\frac{1}{2}$.', answer: true, explain: 'Cho $a + \\frac{3}{4} = \\frac{1}{4} \\Leftrightarrow a = -\\frac{1}{2}$.' },
            { label: 'd', text: 'Với mọi $a$, hàm số gián đoạn tại $x = 6$.', answer: false, explain: 'Tại $x = 6 > 1$, hàm sơ cấp xác định và liên tục.' }
          ],
          trap: 'Với hàm 2 nhánh, bắt buộc tính riêng giới hạn phải, giới hạn trái và giá trị $g(1)$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch5_s1', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Tính tổng của cấp số nhân lùi vô hạn $S = 3 + \\frac{3}{2} + \\frac{3}{4} + \\frac{3}{8} + \\cdots$.',
          answer: 6, tolerance: 0.01,
          hint: 'Dùng $S = \\frac{u_1}{1 - q}$ với $u_1 = 3, q = \\frac{1}{2}$.',
          trap: 'Đừng quên chia cho $(1 - q) = \\frac{1}{2}$ (tức nhân đôi lên $6$).',
          explanation: '$S = \\frac{3}{1 - 1/2} = \\frac{3}{1/2} = 6$. Đáp số: **6**.'
        },
        {
          id: 'q_ch5_s2', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Tính $\\lim_{x \\to -\\infty} \\frac{\\sqrt{9x^2 + x}}{2x}$.',
          answer: -1.5, tolerance: 0.01,
          hint: 'Chú ý dấu âm $\\sqrt{x^2} = -x$ khi $x \\to -\\infty$.',
          trap: 'Đáp án là $-1{,}5$, KHÔNG phải $+1{,}5$.',
          explanation: '$\\frac{-x\\sqrt{9 + 1/x}}{2x} \\to -\\frac{3}{2} = -1{,}5$. Khi thi thật tô **-1,5**.'
        },
        {
          id: 'q_ch5_s3', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Tính giới hạn $\\lim_{x \\to 1} \\frac{\\sqrt{x + 3} - 2}{x - 1}$ (dạng số thập phân).',
          answer: 0.25, tolerance: 0.005,
          hint: 'Nhân cả tử và mẫu với lượng liên hợp $\\sqrt{x + 3} + 2$.',
          trap: 'Đừng quên giữ nguyên mẫu liên hợp $\\sqrt{x + 3} + 2 \\to 4$.',
          explanation: '$\\lim_{x\\to 1}\\frac{(x+3) - 4}{(x-1)(\\sqrt{x+3}+2)} = \\lim_{x\\to 1}\\frac{1}{\\sqrt{x+3}+2} = \\frac{1}{4} = 0{,}25$. Khi thi thật tô **0,25**.'
        },
        {
          id: 'q_ch5_s4', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Tìm tham số $m$ để hàm số $f(x) = \\begin{cases} \\frac{x^2 - 5x + 6}{x - 2} & \\text{khi } x \\neq 2 \\\\ 2m + 1 & \\text{khi } x = 2 \\end{cases}$ liên tục tại $x = 2$.',
          answer: -1, tolerance: 0.01,
          hint: 'Phân tích $x^2 - 5x + 6 = (x - 2)(x - 3)$ rồi cho $\\lim_{x\\to 2} f(x) = 2m + 1$.',
          trap: 'Kiểm tra cẩn thận dấu âm khi thay $x = 2$ vào $x - 3$.',
          explanation: '$\\lim_{x\\to 2}\\frac{(x-2)(x-3)}{x-2} = 2 - 3 = -1$. Cho $2m + 1 = -1 \\Leftrightarrow 2m = -2 \\Leftrightarrow m = -1$. Đáp số: **-1**.'
        },
        {
          id: 'q_ch5_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Tính hai giới hạn sau: (a) $L_1 = \\lim_{x \\to 2} \\frac{\\sqrt{2x + 5} - 3}{x - 2}$; (b) $L_2 = \\lim_{x \\to -\\infty} \\left(\\sqrt{x^2 - 4x + 1} + x\\right)$.',
          hint: 'Ý (a) nhân liên hợp khử $(x-2)$; ý (b) nhân liên hợp $\\sqrt{x^2 - 4x + 1} - x$ rồi rút $|x| = -x$.',
          trap: 'Ở ý (b), khi $x \\to -\\infty$ thì $\\sqrt{x^2 - 4x + 1} = -x\\sqrt{1 - \\frac{4}{x} + \\frac{1}{x^2}}$ nên mẫu là $-2x$.',
          rubric: [
            'Ý (a): Nhân liên hợp đúng ra $\\frac{2(x-2)}{(x-2)(\\sqrt{2x+5}+3)}$ và kết luận $L_1 = \\frac{1}{3}$ (0,5đ)',
            'Ý (b): Nhân liên hợp đúng ra $\\frac{-4x + 1}{\\sqrt{x^2 - 4x + 1} - x}$ (0,25đ)',
            'Ý (b): Chia tử mẫu cho $x$ với lưu ý $\\sqrt{x^2} = -x$ và kết luận $L_2 = 2$ (0,25đ)'
          ],
          explanation: '(a) $L_1 = \\lim_{x\\to 2}\\frac{2x + 5 - 9}{(x-2)(\\sqrt{2x+5}+3)} = \\lim_{x\\to 2}\\frac{2}{\\sqrt{2x+5}+3} = \\frac{2}{6} = \\frac{1}{3}$. (b) $L_2 = \\lim_{x\\to -\\infty}\\frac{-4x + 1}{-x\\sqrt{1 - 4/x + 1/x^2} - x} = \\lim_{x\\to -\\infty}\\frac{-4 + 1/x}{-\\sqrt{1 - 4/x + 1/x^2} - 1} = \\frac{-4}{-2} = 2$.'
        },
        {
          id: 'q_ch5_e2', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Chứng minh phương trình $x^3 - 3x + 1 = 0$ có ít nhất $3$ nghiệm phân biệt thuộc khoảng $(-2; 2)$.',
          hint: 'Đặt $f(x) = x^3 - 3x + 1$ và tính giá trị tại 4 mốc $-2, 0, 1, 2$.',
          trap: 'Phải nêu rõ $f(x)$ liên tục trên $\\mathbb{R}$ và ba khoảng $(-2; 0), (0; 1), (1; 2)$ là đôi một rời nhau.',
          rubric: [
            'Nêu $f(x)$ là đa thức nên liên tục trên $\\mathbb{R}$ (0,2đ)',
            'Tính đúng $f(-2) = -1, f(0) = 1, f(1) = -1, f(2) = 3$ (0,4đ)',
            'Áp dụng định lí giá trị trung gian cho 3 khoảng rời nhau $(-2; 0), (0; 1), (1; 2) \\subset (-2; 2)$ kết luận có ít nhất 3 nghiệm phân biệt (0,4đ)'
          ],
          explanation: 'Vì $f(x) = x^3 - 3x + 1$ là hàm đa thức nên liên tục trên $\\mathbb{R}$. Ta có $f(-2) = -1 < 0$, $f(0) = 1 > 0$, $f(1) = -1 < 0$, $f(2) = 3 > 0$. Do đó $f(-2)f(0) < 0$, $f(0)f(1) < 0$, $f(1)f(2) < 0$. Phương trình có ít nhất 1 nghiệm trên mỗi khoảng $(-2; 0)$, $(0; 1)$, $(1; 2)$. Ba khoảng này rời nhau và nằm trong $(-2; 2)$ nên phương trình có ít nhất 3 nghiệm phân biệt.'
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
      subtitle: 'Lũy thừa thực, lôgarit, đồ thị đối xứng y = x, PT/BPT và toán lãi kép thực tế',
      lessons: [
        {
          id: 'ch6_l18',
          lessonNumber: 18,
          title: 'Bài 18: Lũy thừa với số mũ thực',
          theoryHtml:
            '<div class="table-scroll"><table class="stats-table">' +
              '<thead><tr><th>Loại số mũ $\\alpha$</th><th>Ví dụ</th><th>Điều kiện cơ số $a$</th></tr></thead>' +
              '<tbody>' +
                '<tr><td>Nguyên dương ($n \\in \\mathbb{N}^*$)</td><td>$a^3, (x - 1)^2$</td><td>$a \\in \\mathbb{R}$ (mọi số thực)</td></tr>' +
                '<tr><td>Bằng $0$ hoặc nguyên âm</td><td>$a^0, a^{-2} = \\frac{1}{a^2}$</td><td>$a \\neq 0$</td></tr>' +
                '<tr><td>Không nguyên (hữu tỉ / thực)</td><td>$a^{\\frac{1}{2}}, a^{\\sqrt{2}}$</td><td><strong>$a > 0$</strong> (dương chặt)</td></tr>' +
              '</tbody>' +
            '</table></div>' +
            '<p><strong>Căn bậc $n$ &amp; số mũ hữu tỉ:</strong> Với $a > 0, m \\in \\mathbb{Z}, n \\in \\mathbb{N}^*$ ($n \\ge 2$): $a^{\\frac{m}{n}} = \\sqrt[n]{a^m}$. Lưu ý riêng với căn bậc chẵn: $\\sqrt[2k]{a^{2k}} = |a|$, còn căn bậc lẻ $\\sqrt[2k+1]{a^{2k+1}} = a$.</p>' +
            '<div class="formula-block">$$a^\\alpha \\cdot a^\\beta = a^{\\alpha+\\beta},\\quad \\frac{a^\\alpha}{a^\\beta} = a^{\\alpha-\\beta},\\quad (a^\\alpha)^\\beta = a^{\\alpha\\beta},\\quad (ab)^\\alpha = a^\\alpha b^\\alpha,\\quad \\left(\\frac{a}{b}\\right)^\\alpha = \\frac{a^\\alpha}{b^\\alpha}$$</div>' +
            '<p><strong>So sánh hai lũy thừa cùng cơ số:</strong> Nếu $a > 1$ thì $a^\\alpha > a^\\beta \\Leftrightarrow \\alpha > \\beta$ (<em>cùng chiều</em>). Nếu $0 < a < 1$ thì $a^\\alpha > a^\\beta \\Leftrightarrow \\alpha < \\beta$ (<strong>ngược chiều</strong>).</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Rút gọn căn lồng nhau:</strong> Chuyển dần từ trong ra ngoài về dạng $a^{m/n}$ rồi cộng/trừ số mũ cùng cơ số (VD: $\\sqrt{a\\sqrt{a}} = (a\\cdot a^{1/2})^{1/2} = (a^{3/2})^{1/2} = a^{3/4}$).</li>' +
              '<li><strong>Xác định khoảng cơ số $a$:</strong> Nếu đề cho $a^{\\alpha} > a^{\\beta}$ mà $\\alpha < \\beta$ thì kết luận ngay $0 < a < 1$; nếu cùng chiều thì $a > 1$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p><strong>Kiểm tra rút gọn siêu nhanh:</strong> Nhập $(\\text{Biểu thức đề}) - (\\text{Đáp án})$, bấm <kbd>CALC</kbd> và gán <code>a = 2.5</code> (hoặc <code>3</code>). Kết quả bằng $0$ là rút gọn chính xác.</p>',
          trap: 'Phân biệt rõ: hàm $y = (x - 1)^{\\frac{1}{2}}$ có ĐKXĐ là $x > 1$ (do số mũ không nguyên), còn $y = \\sqrt{x - 1}$ có ĐKXĐ là $x \\ge 1$! Và đừng quên đảo chiều so sánh khi $0 < a < 1$.'
        },
        {
          id: 'ch6_l19',
          lessonNumber: 19,
          title: 'Bài 19: Lôgarit',
          theoryHtml:
            '<p><strong>Định nghĩa:</strong> Với $0 < a \\neq 1$ và $b > 0$: $\\log_a b = \\alpha \\Leftrightarrow a^\\alpha = b$.</p>' +
            '<p><strong>4 tính chất cơ bản:</strong> $\\log_a 1 = 0$; $\\log_a a = 1$; $\\log_a(a^\\alpha) = \\alpha$; $a^{\\log_a b} = b$.</p>' +
            '<div class="formula-block">$$\\log_a(bc) = \\log_a b + \\log_a c,\\qquad \\log_a\\left(\\frac{b}{c}\\right) = \\log_a b - \\log_a c,\\qquad \\log_a(b^\\alpha) = \\alpha\\log_a b$$</div>' +
            '<div class="formula-block">$$\\log_a b = \\frac{\\log_c b}{\\log_c a} = \\frac{1}{\\log_b a},\\qquad \\log_{a^k}(b^m) = \\frac{m}{k}\\log_a b,\\qquad \\log_a b \\cdot \\log_b c = \\log_a c$$</div>' +
            '<p><strong>Hai lôgarit đặc biệt:</strong> Lôgarit thập phân $\\log b = \\log_{10} b$ (còn ghi $\\lg b$); lôgarit tự nhiên $\\ln b = \\log_e b$ ($e \\approx 2{,}71828$).</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Biểu diễn $\\log_p q$ theo tham số $a, b$:</strong> Đưa cả tử và mẫu về cơ số chung của đề bài rồi phân tích ra thừa số nguyên tố.</li>' +
              '<li><strong>Rút gọn tích dây chuyền:</strong> Sử dụng $\\log_a b \\cdot \\log_b c = \\log_a c$ để triệt tiêu các cơ số trung gian liên tiếp.</li>' +
              '<li><strong>Hạ số mũ chẵn:</strong> Khi chưa biết dấu của $x$ (chỉ biết $x \\neq 0$), bắt buộc viết $\\log_a(x^2) = 2\\log_a|x|$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Trên Casio fx-580VN X, dùng phím <kbd>log□(□)</kbd> để nhập cơ số bất kì. Với bài biểu diễn theo $a = \\log_2 3$, bấm lưu <kbd>STO</kbd> <kbd>A</kbd>, rồi trừ từng đáp án để chọn phương án ra $0$.</p>',
          trap: 'Hai bẫy kinh điển: (1) Nhầm $\\log_a(x + y) = \\log_a x + \\log_a y$ (**SAI** — phải là phép nhân bên trong!); (2) Viết $\\log_a(x^2) = 2\\log_a x$ khi chưa biết $x > 0$ (đúng phải là $2\\log_a|x|$).'
        },
        {
          id: 'ch6_l20',
          lessonNumber: 20,
          title: 'Bài 20: Hàm số mũ và hàm số lôgarit',
          theoryHtml:
            '<div class="table-scroll"><table class="stats-table">' +
              '<thead><tr><th>Tính chất</th><th>Hàm số mũ $y = a^x$</th><th>Hàm số lôgarit $y = \\log_a x$</th></tr></thead>' +
              '<tbody>' +
                '<tr><td class="row-head">Tập xác định</td><td>$\\mathbb{R}$</td><td>$(0; +\\infty)$</td></tr>' +
                '<tr><td class="row-head">Tập giá trị</td><td>$(0; +\\infty)$</td><td>$\\mathbb{R}$</td></tr>' +
                '<tr><td class="row-head">Điểm cố định</td><td>$(0; 1)$ và $(1; a)$</td><td>$(1; 0)$ và $(a; 1)$</td></tr>' +
                '<tr><td class="row-head">Tiệm cận</td><td>Tiệm cận <strong>ngang $Ox$</strong> ($y = 0$)</td><td>Tiệm cận <strong>đứng $Oy$</strong> ($x = 0$)</td></tr>' +
                '<tr><td class="row-head">Đơn điệu</td><td colspan="2">$a > 1$: <strong>đồng biến</strong> · $0 < a < 1$: <strong>nghịch biến</strong></td></tr>' +
              '</tbody>' +
            '</table></div>' +
            '<p>Đồ thị hai hàm số $y = a^x$ và $y = \\log_a x$ (cùng cơ số $a$) <strong>đối xứng nhau qua đường phân giác $y = x$</strong>.</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Tìm TXĐ hàm lôgarit $y = \\log_a[u(x)]$:</strong> Chỉ cần giải điều kiện $u(x) > 0$ (dương chặt, không lấy dấu $=$).</li>' +
              '<li><strong>Nhận diện thứ tự cơ số trên đồ thị:</strong> Với họ đồ thị mũ $y = a^x, b^x, c^x$, kẻ đường dọc $x = 1$ (đồ thị nào cao hơn có cơ số lớn hơn). Với họ đồ thị lôgarit $y = \\log_a x, \\log_b x$, kẻ đường ngang $y = 1$ (giao điểm bên phải hơn có cơ số lớn hơn).</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Mở <strong>Xưởng Đồ Thị 2D → Mũ &amp; Lôgarit</strong>, kéo thanh trượt cơ số $a$ vượt qua mốc $1$ để thấy rõ sự đảo chiều đồng biến $\\leftrightarrow$ nghịch biến và tính đối xứng qua $y = x$.</p>',
          trap: 'Nhầm đường tiệm cận ngang $Ox$ (của $y = a^x$) với tiệm cận đứng $Oy$ (của $y = \\log_a x$), hoặc kẻ nhầm đường $x=1$/$y=1$ khi so sánh cơ số trên đồ thị.',
          labLink: { tab: 'graph2d', mode: 'explog', label: 'Mở đồ thị đối xứng Mũ & Lôgarit' }
        },
        {
          id: 'ch6_l21',
          lessonNumber: 21,
          title: 'Bài 21: Phương trình, bất phương trình mũ và lôgarit',
          theoryHtml:
            '<div class="formula-block">$$a^{f(x)} = a^{g(x)} \\Leftrightarrow f(x) = g(x),\\qquad \\log_a f(x) = \\log_a g(x) \\Leftrightarrow \\begin{cases} f(x) > 0 \\\\ f(x) = g(x) \\end{cases}$$</div>' +
            '<p><strong>Quy tắc bất phương trình ($0 < a \\neq 1$):</strong></p>' +
            '<ul>' +
              '<li>Khi $a > 1$ (<strong>giữ chiều</strong>): $a^{f(x)} > a^{g(x)} \\Leftrightarrow f(x) > g(x)$; $\\log_a f(x) > b \\Leftrightarrow f(x) > a^b$.</li>' +
              '<li>Khi $0 < a < 1$ (<strong>ĐẢO chiều</strong>): $a^{f(x)} > a^{g(x)} \\Leftrightarrow f(x) < g(x)$; $\\log_a f(x) > b \\Leftrightarrow 0 < f(x) < a^b$.</li>' +
            '</ul>' +
            '<p><strong>5 công thức toán thực tế trọng tâm:</strong></p>' +
            '<ul>' +
              '<li><strong>Lãi kép định kỳ:</strong> $A = P(1 + r)^N$ ($P$: gốc, $r$: lãi suất/kì, $N$: số kì).</li>' +
              '<li><strong>Lãi kép liên tục &amp; tăng trưởng dân số:</strong> $A = P \\cdot e^{rt}$.</li>' +
              '<li><strong>Phân rã phóng xạ:</strong> $m(t) = m_0 \\cdot 2^{-t/T}$ ($T$: chu kì bán rã).</li>' +
              '<li><strong>Độ pH dung dịch:</strong> $\\text{pH} = -\\log[\\text{H}^+]$.</li>' +
              '<li><strong>Mức cường độ âm (dB):</strong> $L = 10\\log\\frac{I}{I_0}$ ($I_0 = 10^{-12}\\text{ W/m}^2$).</li>' +
            '</ul>',
          methodsHtml:
            '<ul>' +
              '<li><strong>4 phương pháp giải:</strong> (1) Đưa về cùng cơ số; (2) Mũ hóa / Lôgarit hóa hai vế (VD: $a^x = b \\Leftrightarrow x = \\log_a b$); (3) Đặt ẩn phụ $t = a^x$ ($t > 0$) hoặc $t = \\log_a x$ ($t \\in \\mathbb{R}$); (4) Đánh giá bằng tính đơn điệu.</li>' +
              '<li><strong>Quy trình an toàn cho PT/BPT lôgarit:</strong> Đặt ĐKXĐ $u(x) > 0$ ngay dòng đầu $\\to$ Giải biến đổi $\\to$ <strong>Giao lại với ĐKXĐ</strong> trước khi kết luận tập nghiệm.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng <kbd>SHIFT</kbd> <kbd>CALC</kbd> (SOLVE) để tìm nhanh nghiệm PT mũ, lôgarit và số kì $N$ trong bài toán lãi kép $P(1+r)^x = A$. Với BPT, thử 1 giá trị trong khoảng đáp án để chốt lại chiều dấu.</p>',
          trap: 'Ba bẫy mất điểm Chương VI: (1) Quên đặt và giao ĐKXĐ biểu thức dưới dấu $\\log$ phải $> 0$; (2) Quên **ĐẢO CHIỀU** BPT khi cơ số $0 < a < 1$; (3) Biến đổi $\\log_a(x^2) = 2\\log_a x$ làm mất nghiệm âm (đúng là $2\\log_a|x|$!).'
        }
      ],
      flashcards: [
        { id: 'fc_ch6_1', front: 'Điều kiện cơ số $a$ của lũy thừa $a^\\alpha$', back: '$\\alpha \\in \\mathbb{N}^*$: $a \\in \\mathbb{R}$; $\\alpha \\le 0$ nguyên: $a \\neq 0$; $\\alpha$ không nguyên: $a > 0$', note: 'Ví dụ $(x - 1)^{1/2}$ cần $x > 1$ (chặt).', trap: 'Phân biệt với $\\sqrt{x - 1}$ chỉ cần $x \\ge 1$.' },
        { id: 'fc_ch6_2', front: 'Liên hệ căn bậc $n$ và số mũ hữu tỉ ($a > 0$)', back: '$a^{\\frac{m}{n}} = \\sqrt[n]{a^m}$', note: 'Căn bậc chẵn $\\sqrt[2k]{a^{2k}} = |a|$; căn bậc lẻ $\\sqrt[2k+1]{a^{2k+1}} = a$.', trap: 'Bắt buộc có điều kiện $a > 0$ khi viết dạng $a^{m/n}$.' },
        { id: 'fc_ch6_3', front: 'Lôgarit của tích và thương ($x, y > 0$)', back: '$\\log_a(xy) = \\log_a x + \\log_a y$; $\\log_a\\frac{x}{y} = \\log_a x - \\log_a y$', note: 'Tích bên trong = tổng bên ngoài; thương bên trong = hiệu bên ngoài.', trap: 'Không áp dụng cho $\\log_a(x + y)$.' },
        { id: 'fc_ch6_4', front: 'Lôgarit của lũy thừa và bẫy mũ chẵn', back: '$\\log_a(b^\\alpha) = \\alpha\\log_a b$; đặc biệt $\\log_a(x^2) = 2\\log_a|x|$', note: 'Chỉ bỏ trị tuyệt đối khi đã biết $x > 0$.', trap: 'Viết $\\log_a(x^2) = 2\\log_a x$ sẽ làm mất nghiệm âm!' },
        { id: 'fc_ch6_5', front: 'Công thức đổi cơ số & đưa mũ ra khỏi cơ số', back: '$\\log_a b = \\frac{\\log_c b}{\\log_c a} = \\frac{1}{\\log_b a}$; $\\log_{a^k}(b^m) = \\frac{m}{k}\\log_a b$', note: 'Dây chuyền: $\\log_a b \\cdot \\log_b c = \\log_a c$.', trap: 'Nhớ mũ dưới cơ số ($k$) đưa ra nằm dưới mẫu.' },
        { id: 'fc_ch6_6', front: 'Tiệm cận & đối xứng đồ thị $y = a^x$ và $y = \\log_a x$', back: '$y = a^x$: TCN $Ox$ ($y=0$); $y = \\log_a x$: TCĐ $Oy$ ($x=0$)', note: 'Đối xứng nhau qua đường phân giác $y = x$; qua $(0;1)$ và $(1;0)$.', trap: 'Đừng nhầm TCN với TCĐ.' },
        { id: 'fc_ch6_7', front: 'Mẹo nhận diện thứ tự cơ số trên đồ thị', back: 'Hàm mũ: kẻ dọc $x = 1$. Hàm lôgarit: kẻ ngang $y = 1$.', note: 'Giao điểm càng cao (mũ) hoặc càng xa về phải (log) thì cơ số càng lớn.', trap: 'Cơ số $> 1$ đồng biến, cơ số $\\in (0; 1)$ nghịch biến.' },
        { id: 'fc_ch6_8', front: 'ĐKXĐ của hàm số $y = \\log_a[u(x)]$', back: '$u(x) > 0$ (dương chặt)', note: 'Nếu ẩn nằm ở cơ số thì thêm $0 < a(x) \\neq 1$.', trap: 'Không được lấy dấu $\\ge$!' },
        { id: 'fc_ch6_9', front: 'Quy tắc giải BPT $\\log_{0,5} x > 2$', back: '$0 < x < (0{,}5)^2 = 0{,}25$', note: 'Cơ số $0{,}5 \\in (0; 1)$ nên đổi chiều $>$ thành $<$.', trap: 'Vừa hay quên đảo chiều vừa hay quên chặn dưới $x > 0$!' },
        { id: 'fc_ch6_10', front: 'Công thức lãi kép định kỳ & lãi kép liên tục', back: 'Định kỳ: $A = P(1+r)^N$; liên tục: $A = P\\cdot e^{rt}$', note: 'Số kì $N = \\frac{\\ln(A/P)}{\\ln(1+r)}$ (luôn làm tròn lên nếu cần vượt mốc).', trap: 'Đừng nhầm lãi kép với lãi đơn $P(1 + Nr)$.' },
        { id: 'fc_ch6_11', front: 'Công thức phân rã phóng xạ (chu kì bán rã $T$)', back: '$m(t) = m_0 \\cdot 2^{-t/T}$', note: 'Cứ sau mỗi chu kì $T$, khối lượng chất còn lại giảm đi một nửa.', trap: 'Phải đồng nhất đơn vị thời gian của $t$ và $T$.' },
        { id: 'fc_ch6_12', front: 'Công thức độ pH và mức cường độ âm (dB)', back: '$\\text{pH} = -\\log[\\text{H}^+]$; $L = 10\\log\\frac{I}{I_0}$', note: 'Mức âm tăng thêm $20\\text{ dB}$ thì cường độ âm $I$ gấp $10^2 = 100$ lần.', trap: 'Đây là lôgarit thập phân cơ số $10$, không phải $\\ln$.' }
      ],
      questions: [
        {
          id: 'q_ch6_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Với $a > 0$, rút gọn biểu thức $P = a^{\\frac{1}{3}}\\cdot\\sqrt{a}$ ta được:',
          options: ['$a^{\\frac{5}{6}}$', '$a^{\\frac{1}{6}}$', '$a^{\\frac{2}{3}}$', '$a^{\\frac{1}{2}}$'],
          answer: 0,
          hint: 'Viết $\\sqrt{a} = a^{\\frac{1}{2}}$ rồi cộng hai số mũ.',
          trap: 'Không nhân hai số mũ $\\frac{1}{3}\\cdot\\frac{1}{2}$.',
          explanation: '$P = a^{\\frac{1}{3}} \\cdot a^{\\frac{1}{2}} = a^{\\frac{1}{3}+\\frac{1}{2}} = a^{\\frac{5}{6}}$. Chọn **A**.'
        },
        {
          id: 'q_ch6_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho số thực $a > 0$ thỏa mãn $a^{\\frac{1}{2}} > a^{\\frac{2}{3}}$. Khẳng định nào sau đây đúng?',
          options: ['$a > 1$', '$a = 1$', '$0 < a < 1$', '$a > 2$'],
          answer: 2,
          hint: 'So sánh $\\frac{1}{2}$ với $\\frac{2}{3}$ rồi đối chiếu chiều bất đẳng thức.',
          trap: 'Vì $\\frac{1}{2} < \\frac{2}{3}$ mà chiều ngược lại nên cơ số nằm trong $(0; 1)$.',
          explanation: 'Vì $\\frac{1}{2} < \\frac{2}{3}$ nhưng $a^{\\frac{1}{2}} > a^{\\frac{2}{3}}$ nên hàm $y = a^x$ nghịch biến, suy ra $0 < a < 1$. Chọn **C**.'
        },
        {
          id: 'q_ch6_m3', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Với $a > 0, a \\neq 1$, giá trị của $\\log_a(a^3)$ bằng:',
          options: ['$3$', '$\\frac{1}{3}$', '$a^3$', '$1$'],
          answer: 0,
          hint: 'Dùng $\\log_a(a^\\alpha) = \\alpha$.',
          trap: 'Đừng nhầm với $\\log_{a^3} a = \\frac{1}{3}$.',
          explanation: '$\\log_a(a^3) = 3\\log_a a = 3$. Chọn **A**.'
        },
        {
          id: 'q_ch6_m4', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Đặt $a = \\log_2 3$. Khi đó $\\log_6 12$ được biểu diễn theo $a$ là:',
          options: ['$\\frac{1 + a}{2 + a}$', '$\\frac{2 + a}{1 + a}$', '$\\frac{2a}{1 + a}$', '$2 + \\frac{1}{a}$'],
          answer: 1,
          hint: 'Đổi về cơ số $2$: $\\log_6 12 = \\frac{\\log_2 12}{\\log_2 6}$.',
          trap: 'Nhớ tách $12 = 2^2 \\cdot 3$ (không phải $2\\cdot 3$).',
          explanation: '$\\log_6 12 = \\frac{\\log_2(2^2\\cdot 3)}{\\log_2(2\\cdot 3)} = \\frac{2 + \\log_2 3}{1 + \\log_2 3} = \\frac{2 + a}{1 + a}$. Chọn **B**.'
        },
        {
          id: 'q_ch6_m5', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Tập xác định của hàm số $y = \\log_2(3 - x)$ là:',
          options: ['$(-\\infty; 3)$', '$(-\\infty; 3]$', '$(3; +\\infty)$', '$\\mathbb{R} \\setminus \\{3\\}$'],
          answer: 0,
          hint: 'Đặt $3 - x > 0$.',
          trap: 'Chú ý dấu ngoặc tròn vì biểu thức trong log phải dương chặt.',
          explanation: '$3 - x > 0 \\Leftrightarrow x < 3 \\Rightarrow D = (-\\infty; 3)$. Chọn **A**.'
        },
        {
          id: 'q_ch6_m6', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Hàm số nào sau đây **đồng biến** trên khoảng $(0; +\\infty)$?',
          options: ['$y = \\log_{0,5} x$', '$y = \\log_{\\frac{1}{3}} x$', '$y = \\log_{\\sqrt{2}} x$', '$y = \\log_{\\frac{e}{3}} x$'],
          answer: 2,
          hint: 'Kiểm tra cơ số nào lớn hơn $1$ (nhớ $e \\approx 2{,}72$).',
          trap: '$\\frac{e}{3} \\approx 0{,}91 < 1$ nên vẫn nghịch biến!',
          explanation: 'Vì $\\sqrt{2} \\approx 1{,}41 > 1$ nên $y = \\log_{\\sqrt{2}} x$ đồng biến trên $(0; +\\infty)$. Chọn **C**.'
        },
        {
          id: 'q_ch6_m7', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Nghiệm của phương trình $2^{x-1} = 8$ là:',
          options: ['$x = 2$', '$x = 3$', '$x = 4$', '$x = 5$'],
          answer: 2,
          hint: 'Viết $8 = 2^3$.',
          trap: 'Đừng quên cộng $1$ sau khi giải $x - 1 = 3$.',
          explanation: '$2^{x-1} = 2^3 \\Leftrightarrow x - 1 = 3 \\Leftrightarrow x = 4$. Chọn **C**.'
        },
        {
          id: 'q_ch6_m8', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Tập nghiệm của bất phương trình $\\left(\\frac{1}{2}\\right)^x \\ge \\frac{1}{8}$ là:',
          options: ['$[3; +\\infty)$', '$(-\\infty; 3]$', '$(0; 3]$', '$(-\\infty; 3)$'],
          answer: 1,
          hint: 'Cơ số $\\frac{1}{2} \\in (0; 1)$ nên BPT ĐẢO chiều!',
          trap: 'Bẫy mất điểm hàng đầu: quên đảo chiều khi $0 < a < 1$.',
          explanation: '$\\left(\\frac{1}{2}\\right)^x \\ge \\left(\\frac{1}{2}\\right)^3 \\Leftrightarrow x \\le 3$. Chọn **B**.'
        },
        {
          id: 'q_ch6_m9', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Tập nghiệm của phương trình $\\log_2(x^2) = 4$ là:',
          options: ['$\\{4\\}$', '$\\{2\\}$', '$\\{-2; 2\\}$', '$\\{-4; 4\\}$'],
          answer: 3,
          hint: 'Dùng $\\log_2(x^2) = 2\\log_2|x|$ hoặc mũ hóa $x^2 = 2^4 = 16$.',
          trap: 'Nếu viết sai thành $2\\log_2 x = 4$ sẽ làm mất nghiệm âm $x = -4$!',
          explanation: 'ĐKXĐ: $x \\neq 0$. Ta có $x^2 = 2^4 = 16 \\Leftrightarrow x = \\pm 4$. Chọn **D**.'
        },
        {
          id: 'q_ch6_m10', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Mức cường độ âm tính theo công thức $L = 10\\log\\frac{I}{I_0}$ (dB). Nếu mức cường độ âm tăng thêm $20\\text{ dB}$ thì cường độ âm $I$ tăng lên gấp bao nhiêu lần?',
          options: ['$2$ lần', '$20$ lần', '$100$ lần', '$1000$ lần'],
          answer: 2,
          hint: 'Tính $L_2 - L_1 = 10\\log\\frac{I_2}{I_1} = 20$.',
          trap: 'Lôgarit cơ số $10$, không phải nhân $2$ hay $20$.',
          explanation: '$10\\log\\frac{I_2}{I_1} = 20 \\Leftrightarrow \\log\\frac{I_2}{I_1} = 2 \\Leftrightarrow \\frac{I_2}{I_1} = 10^2 = 100$ lần. Chọn **C**.'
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
          id: 'q_ch6_tf3', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Một người gửi tiết kiệm $100$ triệu đồng theo thể thức lãi kép định kỳ với lãi suất $6\\%$/năm (không rút gốc và lãi). Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Sau $2$ năm, tổng số tiền cả gốc lẫn lãi là $112{,}36$ triệu đồng.', answer: true, explain: '$A = 100(1 + 0{,}06)^2 = 100 \\cdot 1{,}1236 = 112{,}36$ triệu.' },
            { label: 'b', text: 'Sau $2$ năm, số tiền nhận được bằng đúng $112$ triệu đồng.', answer: false, explain: '$112$ triệu là lãi đơn, còn lãi kép có tính thêm lãi trên tiền lãi ($0{,}36$ triệu).' },
            { label: 'c', text: 'Cần ít nhất $12$ năm để số tiền tăng lên ít nhất gấp đôi ($\\ge 200$ triệu).', answer: true, explain: '$1{,}06^{11} \\approx 1{,}898 < 2$ và $1{,}06^{12} \\approx 2{,}012 \\ge 2$.' },
            { label: 'd', text: 'Nếu tính theo lãi kép liên tục cùng lãi suất $6\\%$/năm thì sau $t$ năm số tiền là $A = 100\\cdot e^{0,06t}$.', answer: true, explain: 'Đúng công thức lãi kép liên tục $A = P\\cdot e^{rt}$.' }
          ],
          trap: 'Số năm $N$ cần đạt/vượt mốc phải làm tròn **lên** số nguyên gần nhất.',
          explanation: 'Kết quả: a Đúng, b Sai, c Đúng, d Đúng.'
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
          stem: 'Tính giá trị biểu thức $B = \\log_4 32 + \\log_{16} 8$ (nhập số thập phân).',
          answer: 3.25, tolerance: 0.01,
          hint: 'Đưa $4, 32, 16, 8$ về lũy thừa của cơ số $2$ rồi dùng $\\log_{a^k}(b^m) = \\frac{m}{k}\\log_a b$.',
          trap: 'Cẩn thận khi hạ mũ dưới cơ số: $k$ luôn nằm ở mẫu số.',
          explanation: '$B = \\log_{2^2}(2^5) + \\log_{2^4}(2^3) = \\frac{5}{2} + \\frac{3}{4} = 2{,}5 + 0{,}75 = 3{,}25$. Khi thi thật tô **3,25**.'
        },
        {
          id: 'q_ch6_s3', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Giải phương trình $\\log_3(2x - 1) = 2$. Nhập nghiệm $x$.',
          answer: 5, tolerance: 0.01,
          hint: '$2x - 1 = 3^2 = 9$.',
          trap: 'Đừng viết $2x - 1 = 2\\cdot 3 = 6$!',
          explanation: '$2x - 1 = 9 \\Leftrightarrow 2x = 10 \\Leftrightarrow x = 5$ (thỏa $x > \\frac{1}{2}$). Đáp số: **5**.'
        },
        {
          id: 'q_ch6_s4', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Tính tổng tất cả các nghiệm của phương trình $4^x - 5\\cdot 2^x + 4 = 0$.',
          answer: 2, tolerance: 0.01,
          hint: 'Đặt ẩn phụ $t = 2^x > 0$ thu được $t^2 - 5t + 4 = 0$.',
          trap: 'Đừng cộng hai giá trị $t_1 + t_2 = 5$ mà phải giải ra $x_1, x_2$ rồi mới cộng!',
          explanation: 'Ta có $t = 1$ hoặc $t = 4$, suy ra $2^x = 1 \\Leftrightarrow x = 0$ và $2^x = 4 \\Leftrightarrow x = 2$. Tổng nghiệm là $0 + 2 = 2$. Đáp số: **2**.'
        },
        {
          id: 'q_ch6_s5', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Một chất phóng xạ có khối lượng ban đầu $m_0 = 80\\text{ g}$ và chu kì bán rã $T = 5$ ngày. Hỏi sau $t = 15$ ngày còn lại bao nhiêu gam chất phóng xạ đó?',
          answer: 10, tolerance: 0.01,
          hint: 'Áp dụng $m(t) = m_0 \\cdot 2^{-t/T}$.',
          trap: 'Lũy thừa là $2^{-15/5} = 2^{-3} = \\frac{1}{8}$, không phải chia cho $3$.',
          explanation: '$m(15) = 80 \\cdot 2^{-15/5} = 80 \\cdot 2^{-3} = \\frac{80}{8} = 10\\text{ g}$. Đáp số: **10**.'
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
        },
        {
          id: 'q_ch6_e2', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Một người gửi $100$ triệu đồng vào ngân hàng với lãi suất $8\\%$/năm theo hình thức lãi kép hằng năm. (a) Tính số tiền người đó nhận được sau $5$ năm (làm tròn $2$ chữ số thập phân); (b) Hỏi sau ít nhất bao nhiêu năm thì số tiền vượt mốc $150$ triệu đồng?',
          hint: 'Dùng $A = P(1+r)^N$ cho ý (a) và giải bất phương trình $1{,}08^N > 1{,}5$ bằng lôgarit cho ý (b).',
          trap: 'Ở ý (b), $N \\approx 5{,}27$ năm phải làm tròn **lên** $6$ năm (5 năm mới có $\\approx 146{,}93$ triệu).',
          rubric: [
            'Ý (a): Lập đúng $A = 100\\cdot (1 + 0{,}08)^5 \\approx 146{,}93$ triệu đồng (0,4đ)',
            'Ý (b): Giải $1{,}08^N > 1{,}5 \\Leftrightarrow N > \\log_{1,08}(1{,}5) \\approx 5{,}27$ (0,4đ)',
            'Kết luận đúng: sau ít nhất $6$ năm (0,2đ)'
          ],
          explanation: '(a) $A = 100\\cdot 1{,}08^5 \\approx 146{,}93$ triệu đồng. (b) Ta có $100\\cdot 1{,}08^N > 150 \\Leftrightarrow 1{,}08^N > 1{,}5 \\Leftrightarrow N > \\log_{1,08}(1{,}5) \\approx 5{,}27$. Vậy sau ít nhất $6$ năm số tiền vượt mốc $150$ triệu đồng.'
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
      subtitle: 'Góc 2 đường, góc đường-mặt, nhị diện, khoảng cách 3 nét kẻ và thể tích 4 khối',
      lessons: [
        {
          id: 'ch7_l22',
          lessonNumber: 22,
          title: 'Bài 22: Hai đường thẳng vuông góc',
          theoryHtml:
            '<p><strong>Vectơ chỉ phương &amp; góc giữa hai đường thẳng:</strong> Góc giữa hai đường thẳng $a, b$ bất kì trong không gian (kể cả chéo nhau) luôn thỏa mãn:</p>' +
            '<div class="formula-block">$$0^\\circ \\le (a, b) \\le 90^\\circ,\\qquad \\cos(a, b) = \\frac{|\\vec{u}_a \\cdot \\vec{u}_b|}{|\\vec{u}_a|\\cdot|\\vec{u}_b|}$$</div>' +
            '<p>Hai đường thẳng $a, b$ gọi là <strong>vuông góc</strong> ($a \\perp b$) nếu $(a, b) = 90^\\circ \\Leftrightarrow \\vec{u}_a \\cdot \\vec{u}_b = 0$. Hai đường vuông góc có thể cắt nhau hoặc chéo nhau.</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Tính góc $(a, b)$ bằng tịnh tiến:</strong> Chọn điểm $O$ thuận lợi (thường là đỉnh hoặc trung điểm), dựng $a\' \\parallel a, b\' \\parallel b$ qua $O$ rồi tính góc trong tam giác chứa $(a\', b\')$ bằng định lí cô-sin. Nếu $\\cos\\alpha < 0$ (góc tù) thì lấy $180^\\circ - \\alpha$.</li>' +
              '<li><strong>Tính góc bằng tích vô hướng:</strong> Biểu diễn $\\vec{u}_a, \\vec{u}_b$ qua 3 vectơ không đồng phẳng có độ dài và góc đã biết, rồi lấy trị tuyệt đối ở tử số.</li>' +
              '<li><strong>Chứng minh $a \\perp b$:</strong> Dùng tính chất đường trung bình song song, hoặc chứng minh $a$ vuông góc với mặt phẳng chứa $b$ (Bài 23).</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Nếu định lí cô-sin cho kết quả âm (VD $\\cos\\alpha = -0{,}5$), trên Casio bấm <kbd>SHIFT</kbd> <kbd>cos</kbd> (<code>Abs(-0.5)</code>) để ra thẳng góc nhọn $60^\\circ \\le 90^\\circ$.</p>',
          trap: 'Bẫy mất điểm kinh điển: kết luận góc giữa hai đường thẳng là góc tù (VD $120^\\circ$)! Góc giữa hai đường thẳng trong không gian **luôn thỏa** $0^\\circ \\le (a, b) \\le 90^\\circ$.',
          labLink: { tab: 'solid3d', mode: 'angle', label: 'Mở 3D: Quan sát các cạnh vuông góc' }
        },
        {
          id: 'ch7_l23',
          lessonNumber: 23,
          title: 'Bài 23: Đường thẳng vuông góc với mặt phẳng',
          theoryHtml:
            '<p><strong>Định nghĩa:</strong> $d \\perp (\\alpha)$ khi và chỉ khi $d$ vuông góc với <strong>mọi</strong> đường thẳng nằm trong $(\\alpha)$.</p>' +
            '<div class="formula-block">$$\\text{Dấu hiệu: } \\begin{cases} d \\perp a,\\; d \\perp b \\\\ a, b \\subset (\\alpha),\\; a \\cap b = \\{I\\} \\end{cases} \\implies d \\perp (\\alpha)$$</div>' +
            '<p><strong>Liên hệ giữa song song và vuông góc:</strong> (1) Nếu $a \\parallel b$ và $a \\perp (\\alpha)$ thì $b \\perp (\\alpha)$; (2) Nếu $a \\perp (\\alpha)$ và $b \\perp (\\alpha)$ thì $a \\parallel b$ (hoặc trùng); (3) Nếu $(\\alpha) \\parallel (\\beta)$ và $d \\perp (\\alpha)$ thì $d \\perp (\\beta)$.</p>' +
            '<p><strong>Định lí ba đường vuông góc:</strong> Cho đường thẳng $a \\subset (\\alpha)$ và đường thẳng $b \\not\\subset (\\alpha)$ có hình chiếu vuông góc $b\'$ lên $(\\alpha)$:</p>' +
            '<div class="formula-block">$$a \\perp b \\iff a \\perp b\'$$</div>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Chứng minh $d \\perp c$:</strong> Chọn mặt phẳng $(\\alpha) \\supset c$ sao cho dễ chứng minh $d \\perp (\\alpha)$ (tìm 2 đường cắt nhau $a, b \\subset (\\alpha)$ cùng vuông góc $d$).</li>' +
              '<li><strong>Xác định chân đường cao hình chóp:</strong> Nếu các cạnh bên bằng nhau ($SA = SB = SC$) thì chân đường cao trùng tâm đường tròn ngoại tiếp đáy; nếu là hình chóp đều thì trùng tâm đáy.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Mở <strong>Phòng Hình 3D</strong> và bật công tắc <em>Đường cao &amp; góc vuông</em> trên khối $S.ABCD$ ($SA \\perp$ đáy) và chóp đều ($SO \\perp$ đáy) để thấy kí hiệu vuông góc ở chân đường cao.</p>',
          trap: 'Lỗi mất điểm tự luận: chỉ chứng minh $d$ vuông góc 1 đường (hoặc 2 đường song song) trong $(\\alpha)$ đã kết luận $d \\perp (\\alpha)$. Bắt buộc phải là **2 đường thẳng cắt nhau**!',
          labLink: { tab: 'solid3d', mode: 'angle', label: 'Mở 3D: Đường cao vuông góc đáy' }
        },
        {
          id: 'ch7_l24',
          lessonNumber: 24,
          title: 'Bài 24: Phép chiếu vuông góc. Góc giữa đường thẳng và mặt phẳng',
          theoryHtml:
            '<p>Phép chiếu vuông góc lên mặt phẳng $(P)$ là trường hợp đặc biệt của phép chiếu song song khi phương chiếu vuông góc với $(P)$.</p>' +
            '<p><strong>Góc $\\varphi$ giữa đường thẳng $d$ và mặt phẳng $(P)$:</strong> Nếu $d \\perp (P)$ thì $\\varphi = 90^\\circ$; nếu $d \\subset (P)$ hoặc $d \\parallel (P)$ thì $\\varphi = 0^\\circ$; trường hợp đường xiên, $\\varphi = (d, d\')$ với $d\'$ là hình chiếu vuông góc của $d$ lên $(P)$.</p>' +
            '<div class="formula-block">$$0^\\circ \\le \\varphi \\le 90^\\circ,\\qquad \\sin\\varphi = \\frac{h}{l},\\qquad \\tan\\varphi = \\frac{h}{r}$$</div>' +
            '<p><em>(Trong đó $h = SH$ là đường cao, $l = SA$ là độ dài đường xiên, $r = HA$ là hình chiếu của $SA$ trên đáy.)</em></p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Quy trình 3 bước xác định góc $(SA, (P))$:</strong>' +
                '<ol>' +
                  '<li>Tìm giao điểm $A = SA \\cap (P)$ (điểm chạm đáy).</li>' +
                  '<li>Từ điểm $S$ còn lại, xác định chân đường cao $H$ sao cho $SH \\perp (P)$ (nối $HA$ làm hình chiếu).</li>' +
                  '<li>Kết luận góc $\\varphi = \\widehat{SAH}$ trong tam giác vuông $SHA$ (vuông tại $H$).</li>' +
                '</ol>' +
              '</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Mở <strong>Phòng Hình 3D → Mô hình 3 (Góc đường – mặt)</strong> để xem từng bước dựng tam giác vuông tô sáng $SAH$.</p>',
          trap: 'Hay chọn nhầm góc đỉnh $\\widehat{ASH}$ (góc phụ với $\\varphi$) thay vì góc chân đường xiên $\\widehat{SAH}$! Luôn đọc đúng đỉnh ở giữa là **giao điểm chạm đáy** $A$.',
          labLink: { tab: 'solid3d', mode: 'angle', label: 'Mở 3D: Dựng góc đường – mặt' }
        },
        {
          id: 'ch7_l25',
          lessonNumber: 25,
          title: 'Bài 25: Hai mặt phẳng vuông góc',
          theoryHtml:
            '<p><strong>Phân biệt Góc nhị diện và Góc giữa hai mặt phẳng:</strong></p>' +
            '<ul>' +
              '<li><strong>Góc phẳng nhị diện $[P, d, Q]$:</strong> Lấy $O \\in d$, kẻ $Ox \\subset (P), Oy \\subset (Q)$ cùng vuông góc với giao tuyến $d$ $\\Rightarrow \\alpha = \\widehat{xOy}$ thỏa <strong>$0^\\circ \\le \\alpha \\le 180^\\circ$</strong> (có thể tù!).</li>' +
              '<li><strong>Góc giữa hai mặt phẳng $((P), (Q))$:</strong> Luôn thỏa <strong>$0^\\circ \\le ((P), (Q)) \\le 90^\\circ$</strong> (nếu nhị diện tù thì lấy $180^\\circ - \\alpha$).</li>' +
            '</ul>' +
            '<p><strong>Điều kiện &amp; 2 hệ quả tìm chân đường cao hình chóp:</strong></p>' +
            '<div class="formula-block">$$(P) \\perp (Q) \\iff \\exists a \\subset (P): a \\perp (Q),\\qquad \\begin{cases} (P) \\perp (R),\\; (Q) \\perp (R) \\\\ (P) \\cap (Q) = d \\end{cases} \\implies d \\perp (R)$$</div>' +
            '<p>Nếu hai mặt phẳng $(P) \\perp (Q)$ theo giao tuyến $d$, mọi đường nằm trong $(P)$ vuông góc với $d$ đều vuông góc với $(Q)$ (dùng khi mặt bên $(SAB) \\perp$ đáy).</p>' +
            '<div class="table-scroll"><table class="stats-table">' +
              '<thead><tr><th>Khối hình chuẩn</th><th>Đặc điểm đường cao &amp; mặt</th></tr></thead>' +
              '<tbody>' +
                '<tr><td class="row-head">Lăng trụ đứng</td><td>Cạnh bên $\\perp$ đáy; các mặt bên là hình chữ nhật</td></tr>' +
                '<tr><td class="row-head">Lăng trụ đều</td><td>Lăng trụ đứng có đáy là <strong>đa giác đều</strong></td></tr>' +
                '<tr><td class="row-head">Hình hộp chữ nhật</td><td>6 mặt đều là hình chữ nhật; $d = \\sqrt{a^2+b^2+c^2}$</td></tr>' +
                '<tr><td class="row-head">Hình lập phương</td><td>6 mặt là hình vuông cạnh $a$; $d = a\\sqrt{3}$</td></tr>' +
                '<tr><td class="row-head">Hình chóp đều</td><td>Đáy đa giác đều; chân đường cao trùng tâm đáy $O$</td></tr>' +
                '<tr><td class="row-head">Hình chóp cụt đều</td><td>2 đáy đa giác đều song song; mặt bên là hình thang cân</td></tr>' +
              '</tbody>' +
            '</table></div>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Dựng góc nhị diện $[S, CD, O]$:</strong> (B1) Xác định giao tuyến $CD$; (B2) Từ chân đường cao $O$, kẻ $OE \\perp CD$; (B3) Nối $SE$ ($SE \\perp CD$ theo định lí 3 đường vuông góc). Góc cần tìm là $\\widehat{SEO}$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Mở <strong>Phòng Hình 3D → Mô hình 4 (Góc phẳng nhị diện)</strong> để xoay khối chóp đều và xem trực quan hai tia $EO, ES$ cùng vuông góc giao tuyến $CD$.</p>',
          trap: 'Hay đánh đồng góc nhị diện $[P, d, Q]$ (có thể từ $90^\\circ$ đến $180^\\circ$) với góc giữa hai mặt phẳng (luôn $\\le 90^\\circ$)!',
          labLink: { tab: 'solid3d', mode: 'dihedral', label: 'Mở 3D: Góc phẳng nhị diện' }
        },
        {
          id: 'ch7_l26',
          lessonNumber: 26,
          title: 'Bài 26: Khoảng cách',
          theoryHtml:
            '<p><strong>1. Khoảng cách từ chân đường cao $H$ đến mặt bên $(SBC)$ (Quy tắc 3 nét kẻ):</strong> Với $SH = h \\perp (ABC)$ và $HE = k \\perp BC$ ($E \\in BC$), kẻ $HF \\perp SE$ thì $d = HF = d(H, (SBC))$:</p>' +
            '<div class="formula-block">$$\\frac{1}{d^2} = \\frac{1}{h^2} + \\frac{1}{k^2} \\implies d = \\frac{h\\cdot k}{\\sqrt{h^2 + k^2}}$$</div>' +
            '<p><strong>2. Công thức chuyển điểm (đưa điểm lạ $M$ về chân đường cao $H$):</strong></p>' +
            '<ul>' +
              '<li>Nếu $MH \\parallel (P)$ thì $d(M, (P)) = d(H, (P))$.</li>' +
              '<li>Nếu $MH$ cắt $(P)$ tại $I$ thì: $\\frac{d(M, (P))}{d(H, (P))} = \\frac{MI}{HI}$.</li>' +
            '</ul>' +
            '<p><strong>3. Khoảng cách giữa hai đường thẳng chéo nhau $a, b$:</strong></p>' +
            '<ul>' +
              '<li><strong>Cách 1 (đoạn vuông góc chung):</strong> Tìm đoạn $MN$ sao cho $M \\in a, N \\in b$ và $MN \\perp a, MN \\perp b \\Rightarrow d(a, b) = MN$.</li>' +
              '<li><strong>Cách 2 (mặt phẳng song song):</strong> Dựng mp $(P)$ chứa $b$ và song song với $a$, khi đó $d(a, b) = d(a, (P)) = d(A, (P))$ với $A \\in a$ bất kì.</li>' +
            '</ul>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Thứ tự giải bài khoảng cách:</strong> (1) Xác định chân đường cao $H$; (2) Kiểm tra điểm cần tính có phải $H$ không — nếu không thì dùng tỉ số chuyển điểm về $H$; (3) Thực hiện 3 nét kẻ $HE \\perp BC \\to$ nối $SE \\to HF \\perp SE$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Mở <strong>Phòng Hình 3D → Mô hình 5 (Khoảng cách 3 nét kẻ)</strong> để xoay đúng vị trí góc vuông tại $F$ ($OF \\perp SE$). Khi bấm máy tính $d$, gõ thẳng $\\frac{hk}{\\sqrt{h^2+k^2}}$ để tránh quên bước nghịch đảo.</p>',
          trap: 'Kẻ thẳng từ $H$ tới trung điểm $BC$ khi $\\triangle HBC$ không cân tại $H$ là **SAI**! Phải kiểm tra đúng vị trí chân đường vuông góc $E$. Ngoài ra hay quên lấy căn bậc hai và nghịch đảo khi dùng $\\frac{1}{d^2}$.',
          labLink: { tab: 'solid3d', mode: 'distance', label: 'Mở 3D: 3 nét kẻ khoảng cách' }
        },
        {
          id: 'ch7_l27',
          lessonNumber: 27,
          title: 'Bài 27: Thể tích',
          theoryHtml:
            '<div class="formula-block">$$V_{\\text{chóp}} = \\frac{1}{3} S\\cdot h,\\qquad V_{\\text{chóp cụt đều}} = \\frac{1}{3} h\\left(S + \\sqrt{S\\cdot S\'} + S\'\\right)$$</div>' +
            '<div class="formula-block">$$V_{\\text{lăng trụ}} = S\\cdot h,\\qquad V_{\\text{hộp CN}} = a\\cdot b\\cdot c$$</div>' +
            '<div class="table-scroll"><table class="stats-table">' +
              '<thead><tr><th>Công thức hình phẳng / đường chéo nhanh</th><th>Biểu thức</th></tr></thead>' +
              '<tbody>' +
                '<tr><td class="row-head">Đường cao tam giác đều cạnh $a$</td><td>$h = \\frac{a\\sqrt{3}}{2}$</td></tr>' +
                '<tr><td class="row-head">Diện tích tam giác đều cạnh $a$</td><td>$S = \\frac{a^2\\sqrt{3}}{4}$</td></tr>' +
                '<tr><td class="row-head">Đường chéo hình vuông cạnh $a$</td><td>$d = a\\sqrt{2}$</td></tr>' +
                '<tr><td class="row-head">Đường chéo hình lập phương cạnh $a$</td><td>$d = a\\sqrt{3}$</td></tr>' +
              '</tbody>' +
            '</table></div>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Tính $V$ bằng công thức:</strong> Tách riêng 2 việc: (1) Tính diện tích đáy $S$; (2) Tìm chiều cao $h$ (dựa vào góc cạnh bên – đáy, góc mặt bên – đáy hoặc Pi-ta-go), rồi nhân $\\frac{1}{3}$ nếu là khối chóp.</li>' +
              '<li><strong>Tỉ số thể tích chóp cụt đều:</strong> Đáy lớn $S$, đáy nhỏ $S\'$ — nhớ có đủ 3 số hạng trong ngoặc $(S + \\sqrt{S\\cdot S\'} + S\')$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Bấm kiểm tra kết quả thể tích khi thay $a = 1$ để tách phần hệ số căn thức khỏi $a^3$. Luôn rà lại xem có thiếu $\\frac{1}{3}$ đối với khối chóp hay chóp cụt đều không.</p>',
          trap: 'Hai lỗi sai phổ biến nhất Bài 27: (1) Quên hệ số $\\frac{1}{3}$ của khối chóp / chóp cụt đều; (2) Quên số hạng $\\sqrt{S\\cdot S\'}$ ở giữa công thức thể tích chóp cụt đều!',
          labLink: { tab: 'solid3d', mode: 'distance', label: 'Mở 3D: Xem khối chóp & lăng trụ' }
        }
      ],
      flashcards: [
        { id: 'fc_ch7_1', front: 'Góc giữa hai đường thẳng $(a, b)$ trong không gian', back: '$0^\\circ \\le (a, b) \\le 90^\\circ$; $\\cos(a, b) = \\frac{|\\vec{u}_a\\cdot\\vec{u}_b|}{|\\vec{u}_a||\\vec{u}_b|}$', note: 'Nếu định lí cô-sin ra góc tù $\\alpha$ thì lấy $180^\\circ - \\alpha$.', trap: 'Không bao giờ kết luận góc tù!' },
        { id: 'fc_ch7_2', front: 'Dấu hiệu nhận biết $d \\perp (\\alpha)$', back: '$d$ vuông góc với **2 đường thẳng cắt nhau** nằm trong $(\\alpha)$', note: 'Khi đó $d$ vuông góc mọi đường thẳng thuộc $(\\alpha)$.', trap: '1 đường hoặc 2 đường song song đều không đủ.' },
        { id: 'fc_ch7_3', front: 'Định lí ba đường vuông góc ($a \\subset (\\alpha)$)', back: '$a \\perp b \\iff a \\perp b\'$ ($b\'$ là hình chiếu của $b$ lên $(\\alpha)$)', note: 'Công cụ chính để dựng góc nhị diện và khoảng cách.', trap: 'Nhớ $a$ phải nằm trong $(\\alpha)$.' },
        { id: 'fc_ch7_4', front: 'Quy trình 3 bước tìm góc giữa $SA$ và $(P)$', back: 'Tìm giao $A$, hạ $SH \\perp (P)$, góc là $\\widehat{SAH} \\in [0^\\circ; 90^\\circ]$', note: '$\\sin\\varphi = \\frac{h}{l}$, $\\tan\\varphi = \\frac{h}{r}$.', trap: 'Không lấy nhầm góc đỉnh $\\widehat{ASH}$.' },
        { id: 'fc_ch7_5', front: 'Phân biệt Góc nhị diện vs Góc giữa 2 mặt phẳng', back: 'Nhị diện: $[0^\\circ; 180^\\circ]$. Góc 2 mp: $[0^\\circ; 90^\\circ]$.', note: 'Nếu nhị diện tù $\\alpha$ thì góc giữa 2 mp là $180^\\circ - \\alpha$.', trap: 'Đừng đánh đồng hai phạm vi góc này.' },
        { id: 'fc_ch7_6', front: 'Hệ quả khi 2 mặt bên cùng vuông góc đáy', back: 'Giao tuyến của chúng **vuông góc với mặt đáy**', note: 'Đây chính là đường cao của hình chóp.', trap: 'Hai mặt bên phải cắt nhau theo giao tuyến rõ ràng.' },
        { id: 'fc_ch7_7', front: 'Khoảng cách 3 nét kẻ từ chân đường cao $H$ đến mặt bên', back: '$\\frac{1}{d^2} = \\frac{1}{h^2} + \\frac{1}{k^2} \\implies d = \\frac{h\\cdot k}{\\sqrt{h^2 + k^2}}$', note: '$h = SH$, $k = d(H, \\text{cạnh đáy})$.', trap: 'Đừng kẻ bừa vào trung điểm cạnh đáy nếu tam giác không cân!' },
        { id: 'fc_ch7_8', front: 'Công thức chuyển điểm tính khoảng cách', back: '$MH \\parallel (P) \\Rightarrow d_M = d_H$; $MH \\cap (P) = I \\Rightarrow \\frac{d_M}{d_H} = \\frac{MI}{HI}$', note: 'Luôn chuyển điểm lạ $M$ về chân đường cao $H$.', trap: 'Lấy đúng đoạn từ điểm tới giao điểm $I$.' },
        { id: 'fc_ch7_9', front: 'Hai cách tính khoảng cách 2 đường chéo nhau $a, b$', back: '(1) Đoạn vuông góc chung $MN$; (2) Dựng $(P) \\supset b, (P) \\parallel a$', note: 'Khi đó $d(a, b) = d(A, (P))$ với $A \\in a$.', trap: 'Nhớ phải chứng minh $a \\parallel (P)$ trước.' },
        { id: 'fc_ch7_10', front: 'Thể tích khối chóp, lăng trụ & hộp chữ nhật', back: '$V_{\\text{chóp}} = \\frac{1}{3}Sh$; $V_{\\text{lăng trụ}} = Sh$; $V_{\\text{hộp CN}} = abc$', note: 'Chung đáy, chung chiều cao thì $V_{\\text{chóp}} = \\frac{1}{3}V_{\\text{lăng trụ}}$.', trap: 'Rất hay quên số $\\frac{1}{3}$ của khối chóp!' },
        { id: 'fc_ch7_11', front: 'Thể tích khối chóp cụt đều', back: '$V = \\frac{1}{3}h\\left(S + \\sqrt{S\\cdot S\'} + S\'\\right)$', note: '$S, S\'$ là diện tích hai đáy; $h$ là chiều cao.', trap: 'Hay quên số hạng $\\sqrt{S\\cdot S\'}$ ở giữa.' },
        { id: 'fc_ch7_12', front: 'Bảng nhanh tam giác đều & đường chéo (cạnh $a$)', back: '$h_\\triangle = \\frac{a\\sqrt{3}}{2}$; $S_\\triangle = \\frac{a^2\\sqrt{3}}{4}$; $d_{\\text{vuông}} = a\\sqrt{2}$; $d_{\\text{LP}} = a\\sqrt{3}$', note: 'Xuất hiện trong hầu hết bài tính thể tích/khoảng cách.', trap: 'Đừng nhầm $a\\sqrt{2}$ (đường chéo mặt) với $a\\sqrt{3}$ (đường chéo khối lập phương).' }
      ],
      questions: [
        {
          id: 'q_ch7_m1', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Cho khối chóp có diện tích đáy $B = 12\\text{ cm}^2$ và chiều cao $h = 5\\text{ cm}$. Thể tích khối chóp là:',
          options: ['$60\\text{ cm}^3$', '$20\\text{ cm}^3$', '$30\\text{ cm}^3$', '$17\\text{ cm}^3$'],
          answer: 1,
          hint: 'Dùng $V = \\frac{1}{3}Bh$.',
          trap: 'Đừng quên nhân $\\frac{1}{3}$.',
          explanation: '$V = \\frac{1}{3}\\cdot 12\\cdot 5 = 20\\text{ cm}^3$. Chọn **B**.'
        },
        {
          id: 'q_ch7_m2', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $a$, $SA \\perp (ABCD)$ và $SA = a$. Góc giữa $SC$ và mặt phẳng $(ABCD)$ thỏa mãn $\\tan\\alpha$ bằng:',
          options: ['$1$', '$\\frac{\\sqrt{2}}{2}$', '$\\sqrt{2}$', '$\\frac{1}{2}$'],
          answer: 1,
          hint: 'Hình chiếu của $SC$ lên $(ABCD)$ là đường chéo $AC = a\\sqrt{2}$.',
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
          id: 'q_ch7_m4', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông tâm $O$ và $SA \\perp (ABCD)$. Một góc phẳng của góc nhị diện $[S, BD, A]$ là góc nào?',
          options: ['$\\widehat{SBA}$', '$\\widehat{SDA}$', '$\\widehat{SOA}$', '$\\widehat{SCA}$'],
          answer: 2,
          hint: 'Từ $O$ (giao điểm $AC, BD$), ta có $AO \\perp BD$ và $SO \\perp BD$.',
          trap: 'Hai tia tạo góc phẳng nhị diện phải cùng vuông góc giao tuyến $BD$ tại $O$.',
          explanation: 'Vì $AO \\perp BD$ và $BD \\perp SA \\Rightarrow BD \\perp (SAO) \\Rightarrow BD \\perp SO$. Vậy $\\widehat{SOA}$ là góc phẳng nhị diện $[S, BD, A]$. Chọn **C**.'
        },
        {
          id: 'q_ch7_m5', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $a = 2$, $SA \\perp (ABCD)$ và $SA = 2\\sqrt{3}$. Khoảng cách từ $A$ đến $(SBD)$ gần nhất với:',
          options: ['$1{,}31$', '$1{,}73$', '$2{,}00$', '$0{,}95$'],
          answer: 0,
          hint: 'Với $AO = \\sqrt{2}$, áp dụng $\\frac{1}{d^2} = \\frac{1}{SA^2} + \\frac{1}{AO^2} = \\frac{1}{12} + \\frac{1}{2}$.',
          trap: 'Chân đường vuông góc từ $A$ tới $BD$ là $O$, không phải $B$.',
          explanation: '$\\frac{1}{d^2} = \\frac{1}{12} + \\frac{1}{2} = \\frac{7}{12} \\Rightarrow d = \\sqrt{\\frac{12}{7}} \\approx 1{,}31$. Chọn **A**.'
        },
        {
          id: 'q_ch7_m6', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Phát biểu nào sau đây là **ĐÚNG** về số đo góc nhị diện $\\alpha = [P, d, Q]$ và góc $\\beta = ((P), (Q))$ giữa hai mặt phẳng?',
          options: [
            'Cả $\\alpha$ và $\\beta$ đều thuộc $[0^\\circ; 90^\\circ]$.',
            'Cả $\\alpha$ và $\\beta$ đều thuộc $[0^\\circ; 180^\\circ]$.',
            '$\\alpha \\in [0^\\circ; 90^\\circ]$ và $\\beta \\in [0^\\circ; 180^\\circ]$.',
            '$\\alpha \\in [0^\\circ; 180^\\circ]$ và $\\beta \\in [0^\\circ; 90^\\circ]$.'
          ],
          answer: 3,
          hint: 'Góc nhị diện có thể tù, còn góc giữa hai mặt phẳng luôn không vượt quá $90^\\circ$.',
          trap: 'Rất dễ đảo ngược hai phạm vi này.',
          explanation: 'Số đo góc nhị diện nằm trong $[0^\\circ; 180^\\circ]$, còn góc giữa hai mặt phẳng nằm trong $[0^\\circ; 90^\\circ]$. Chọn **D**.'
        },
        {
          id: 'q_ch7_m7', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Nếu hai mặt phẳng phân biệt $(P)$ và $(Q)$ cùng vuông góc với mặt phẳng $(R)$ và cắt nhau theo giao tuyến $d$, thì:',
          options: ['$d \\parallel (R)$', '$d \\perp (R)$', '$d \\subset (R)$', '$d$ tạo với $(R)$ góc $45^\\circ$'],
          answer: 1,
          hint: 'Áp dụng định lí hệ quả hai mặt phẳng vuông góc.',
          trap: 'Đây là cách xác định đường cao của chóp có 2 mặt bên cùng $\\perp$ đáy.',
          explanation: 'Giao tuyến $d$ của hai mặt phẳng cùng vuông góc với $(R)$ thì $d \\perp (R)$. Chọn **B**.'
        },
        {
          id: 'q_ch7_m8', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ có $SA \\perp (ABCD)$, $d(A, (SBC)) = 4$. Gọi $M$ là trung điểm $SA$. Khoảng cách $d(M, (SBC))$ bằng:',
          options: ['$2$', '$4$', '$8$', '$1$'],
          answer: 0,
          hint: 'Đoạn $MA$ cắt $(SBC)$ tại $S$, dùng tỉ số $\\frac{d(M, (SBC))}{d(A, (SBC))} = \\frac{MS}{AS}$.',
          trap: 'Lấy khoảng cách tới giao điểm $S$, không phải tới đáy.',
          explanation: 'Vì $M$ là trung điểm $SA$ nên $\\frac{d(M, (SBC))}{d(A, (SBC))} = \\frac{MS}{AS} = \\frac{1}{2} \\Rightarrow d(M, (SBC)) = 2$. Chọn **A**.'
        },
        {
          id: 'q_ch7_m9', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Độ dài đường chéo của hình lập phương cạnh $a$ bằng:',
          options: ['$a\\sqrt{2}$', '$2a$', '$a\\sqrt{3}$', '$\\frac{a\\sqrt{3}}{2}$'],
          answer: 2,
          hint: 'Dùng $d = \\sqrt{a^2 + a^2 + a^2}$.',
          trap: 'Đừng nhầm $a\\sqrt{2}$ (đường chéo mặt vuông) với $a\\sqrt{3}$ (đường chéo khối lập phương).',
          explanation: '$d = \\sqrt{a^2 + a^2 + a^2} = a\\sqrt{3}$. Chọn **C**.'
        },
        {
          id: 'q_ch7_m10', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Trong hình lập phương $ABCD.A\'B\'C\'D\'$, góc giữa hai đường thẳng $A\'B$ và $CD$ bằng:',
          options: ['$30^\\circ$', '$45^\\circ$', '$60^\\circ$', '$90^\\circ$'],
          answer: 1,
          hint: 'Thay $CD$ bằng đường thẳng song song $AB$.',
          trap: 'Đừng nhầm là $90^\\circ$ vì $A\'B$ là đường chéo mặt vuông $ABB\'A\'$.',
          explanation: 'Vì $CD \\parallel AB$ nên $(A\'B, CD) = (A\'B, AB) = \\widehat{A\'BA} = 45^\\circ$. Chọn **B**.'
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
          id: 'q_ch7_tf3', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $a$, hai mặt bên $(SAB)$ và $(SAD)$ cùng vuông góc với mặt phẳng đáy $(ABCD)$, $SA = a$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Đường thẳng $SA$ vuông góc với mặt phẳng đáy $(ABCD)$.', answer: true, explain: '$SA$ là giao tuyến của hai mp cùng vuông góc với đáy.' },
            { label: 'b', text: 'Khoảng cách giữa hai đường thẳng chéo nhau $SA$ và $CD$ bằng $a$.', answer: true, explain: '$AD$ là đoạn vuông góc chung ($AD \\perp SA, AD \\perp CD$) nên $d(SA, CD) = AD = a$.' },
            { label: 'c', text: 'Khoảng cách từ $B$ đến $(SAD)$ bằng $a\\sqrt{2}$.', answer: false, explain: '$BA \\perp (SAD)$ nên $d(B, (SAD)) = BA = a$, không phải $a\\sqrt{2}$.' },
            { label: 'd', text: 'Hai mặt phẳng $(SCD)$ và $(SAD)$ vuông góc nhau.', answer: true, explain: '$CD \\perp AD$ và $CD \\perp SA \\Rightarrow CD \\perp (SAD)$, mà $CD \\subset (SCD)$.' }
          ],
          trap: 'Nhận diện nhanh đoạn vuông góc chung $AD$ giữa $SA$ và $CD$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Sai, d Đúng.'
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
          id: 'q_ch7_s3', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp cụt tứ giác đều có cạnh đáy lớn bằng $4$, cạnh đáy nhỏ bằng $2$ và chiều cao $h = 3$. Tính thể tích khối chóp cụt đó.',
          answer: 28, tolerance: 0.01,
          hint: 'Dùng $V = \\frac{1}{3}h(S + \\sqrt{S\\cdot S\'} + S\')$ với $S = 16, S\' = 4$.',
          trap: 'Đừng quên số hạng $\\sqrt{16\\cdot 4} = 8$ ở giữa!',
          explanation: '$V = \\frac{1}{3}\\cdot 3\\cdot (16 + \\sqrt{16\\cdot 4} + 4) = 16 + 8 + 4 = 28$. Đáp số: **28**.'
        },
        {
          id: 'q_ch7_s4', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABC$ có $SH \\perp (ABC)$ và $d(H, (P)) = 3$. Điểm $M$ là trung điểm $SH$ ($SH$ cắt mp $(P)$ tại $S$). Tính $d(M, (P))$.',
          answer: 1.5, tolerance: 0.01,
          hint: 'Dùng công thức chuyển điểm $\\frac{d(M, (P))}{d(H, (P))} = \\frac{MS}{HS}$.',
          trap: 'Chia đôi được $1{,}5$, không phải giữ nguyên $3$.',
          explanation: '$d(M, (P)) = \\frac{1}{2}\\cdot 3 = 1{,}5$. Khi thi thật tô **1,5**.'
        },
        {
          id: 'q_ch7_s5', type: 'short_answer', difficulty: 'Nhận biết',
          stem: 'Tính thể tích khối hộp chữ nhật có ba kích thước $3, 4, 5$.',
          answer: 60, tolerance: 0.01,
          hint: 'Dùng $V = abc$.',
          trap: 'Hình hộp chữ nhật KHÔNG nhân $\\frac{1}{3}$.',
          explanation: '$V = 3\\cdot 4\\cdot 5 = 60$. Đáp số: **60**.'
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
        },
        {
          id: 'q_ch7_e2', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp tứ giác đều $S.ABCD$ đáy hình vuông cạnh $a$ tâm $O$, đường cao $SO = \\frac{a\\sqrt{3}}{2}$. (a) Xác định và tính số đo góc phẳng nhị diện $[S, CD, O]$; (b) Tính khoảng cách từ $O$ đến mặt bên $(SCD)$ theo $a$.',
          hint: 'Gọi $E$ là trung điểm $CD$, ta có $OE = \\frac{a}{2} \\perp CD$ và $SE \\perp CD$.',
          trap: 'Nhớ chứng minh $CD \\perp (SOE)$ trước khi kết luận $OF \\perp (SCD)$.',
          rubric: [
            'Ý (a): Dựng $E$ trung điểm $CD$, chứng minh $\\widehat{SEO}$ là góc phẳng nhị diện $[S, CD, O]$ (0,25đ)',
            'Ý (a): Tính $\\tan\\widehat{SEO} = \\frac{SO}{OE} = \\sqrt{3} \\Rightarrow \\widehat{SEO} = 60^\\circ$ (0,25đ)',
            'Ý (b): Hạ $OF \\perp SE$, chứng minh $OF \\perp (SCD)$ (0,25đ)',
            'Ý (b): Tính $OF = OE\\sin 60^\\circ = \\frac{a\\sqrt{3}}{4}$ (0,25đ)'
          ],
          explanation: '(a) $OE \\perp CD$ và $SO \\perp CD \\Rightarrow CD \\perp (SOE) \\Rightarrow SE \\perp CD$. Do đó góc nhị diện $[S, CD, O]$ là $\\widehat{SEO}$. Có $OE = \\frac{a}{2} \\Rightarrow \\tan\\widehat{SEO} = \\frac{a\\sqrt{3}/2}{a/2} = \\sqrt{3} \\Rightarrow \\widehat{SEO} = 60^\\circ$. (b) Kẻ $OF \\perp SE$, vì $CD \\perp (SOE)$ nên $OF \\perp (SCD)$. Ta có $OF = OE\\sin 60^\\circ = \\frac{a}{2}\\cdot\\frac{\\sqrt{3}}{2} = \\frac{a\\sqrt{3}}{4}$.'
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
      subtitle: 'Biến cố hợp/giao/độc lập, công thức cộng + Venn và công thức nhân + sơ đồ cây',
      lessons: [
        {
          id: 'ch8_l28',
          lessonNumber: 28,
          title: 'Bài 28: Biến cố hợp, biến cố giao, biến cố độc lập',
          theoryHtml:
            '<ul>' +
              '<li><strong>Biến cố hợp $A \\cup B$:</strong> "ít nhất một trong hai biến cố $A, B$ xảy ra" ($A$ xảy ra, hoặc $B$ xảy ra, hoặc cả hai cùng xảy ra).</li>' +
              '<li><strong>Biến cố giao $AB$ (hay $A \\cap B$):</strong> "cả hai biến cố $A$ và $B$ đồng thời xảy ra".</li>' +
              '<li><strong>Biến cố độc lập:</strong> Việc xảy ra hay không của biến cố này không ảnh hưởng đến xác suất xảy ra của biến cố kia $\\Leftrightarrow P(AB) = P(A)\\cdot P(B)$.</li>' +
              '<li><strong>Tính chất 4 cặp độc lập:</strong> Nếu $A$ và $B$ độc lập thì cả ba cặp $(A, \\overline{B})$, $(\\overline{A}, B)$, $(\\overline{A}, \\overline{B})$ <strong>cũng độc lập</strong>.</li>' +
            '</ul>' +
            '<div class="table-scroll"><table class="stats-table">' +
              '<thead><tr><th>Tiêu chí</th><th>Xung khắc</th><th>Độc lập</th></tr></thead>' +
              '<tbody>' +
                '<tr><td class="row-head">Định nghĩa</td><td>$A \\cap B = \\emptyset$ (không thể cùng xảy ra)</td><td>Không ảnh hưởng xác suất nhau</td></tr>' +
                '<tr><td class="row-head">Hệ thức $P(AB)$</td><td>$P(AB) = 0$</td><td>$P(AB) = P(A)\\cdot P(B)$</td></tr>' +
                '<tr><td class="row-head">Quan hệ</td><td colspan="2">Nếu $P(A) > 0, P(B) > 0$: <strong>xung khắc $\\Rightarrow$ KHÔNG độc lập!</strong></td></tr>' +
              '</tbody>' +
            '</table></div>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Kiểm tra tính độc lập bằng số liệu:</strong> Tính riêng 3 số $P(A), P(B), P(AB)$. Nếu $P(AB) = P(A)\\cdot P(B)$ thì độc lập; nếu khác thì không độc lập.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng phím <kbd>nCr</kbd> (<kbd>SHIFT</kbd> <kbd>÷</kbd>) tính nhanh tổ hợp $C_n^k$ khi đếm số phần tử không gian mẫu $\\Omega$.</p>',
          trap: 'Bẫy tư duy lớn nhất Chương VIII: đánh đồng **Xung khắc** ($AB = \\emptyset \\Rightarrow P(AB) = 0$) với **Độc lập** ($P(AB) = P(A)P(B)$)! Hai biến cố có xác suất dương nếu đã xung khắc thì chắc chắn KHÔNG độc lập.'
        },
        {
          id: 'ch8_l29',
          lessonNumber: 29,
          title: 'Bài 29: Công thức cộng xác suất',
          theoryHtml:
            '<div class="formula-block">$$P(A \\cup B) = P(A) + P(B) - P(AB)$$</div>' +
            '<ul>' +
              '<li><strong>Trường hợp $A, B$ xung khắc ($AB = \\emptyset$):</strong> $P(A \\cup B) = P(A) + P(B)$.</li>' +
              '<li><strong>Biến cố đối:</strong> $P(\\overline{A}) = 1 - P(A)$.</li>' +
            '</ul>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Vẽ sơ đồ Venn cho bài toán thực tế (tuyển chọn / khảo sát):</strong> Vẽ 2 vòng tròn giao nhau: điền <em>phần giao</em> $n(A \\cap B)$ trước, sau đó trừ ra để được phần "chỉ $A$" $= n(A) - n(A \\cap B)$ và "chỉ $B$" $= n(B) - n(A \\cap B)$, cuối cùng trừ tổng khỏi $n(\\Omega)$ để ra phần "không $A$, không $B$".</li>' +
              '<li><strong>Bài toán chia hết:</strong> Khi hỏi "chia hết cho $2$ hoặc $3$", phần giao là "chia hết cho $\\text{BCNN}(2, 3) = 6$".</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Giữ dạng phân số trên Casio trong mọi bước cộng/trừ trung gian; chỉ bấm <kbd>S⇔D</kbd> ở bước cuối để đổi số thập phân tối đa 4 ký tự.</p>',
          trap: 'Cộng thẳng $P(A) + P(B)$ mà quên trừ phần giao $P(AB)$ khi $A, B$ không xung khắc (thậm chí ra kết quả $> 1$!).'
        },
        {
          id: 'ch8_l30',
          lessonNumber: 30,
          title: 'Bài 30: Công thức nhân xác suất cho hai biến cố độc lập',
          theoryHtml:
            '<div class="formula-block">$$P(AB) = P(A)\\cdot P(B),\\qquad P(\\text{ít nhất 1 lần}) = 1 - P(\\text{không lần nào})$$</div>' +
            '<p>Nếu hai biến cố độc lập có xác suất $p_1, p_2$:</p>' +
            '<ul>' +
              '<li>Cả hai cùng xảy ra: $p_1\\cdot p_2$.</li>' +
              '<li>Ít nhất một xảy ra: $1 - (1 - p_1)(1 - p_2)$.</li>' +
              '<li>Đúng một xảy ra: $p_1(1 - p_2) + (1 - p_1)p_2$.</li>' +
            '</ul>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Sơ đồ hình cây xác suất:</strong> Vẽ nhánh lần 1 ($A$ / $\\overline{A}$), từ mỗi đầu vẽ nhánh lần 2 ($B$ / $\\overline{B}$). Quy tắc vàng: <strong>nhân xác suất dọc theo cùng một nhánh</strong>, và <strong>cộng xác suất giữa các nhánh rời nhau</strong>.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Kiểm tra nhanh toàn bộ sơ đồ cây: tổng xác suất của mọi lá ở tầng cuối cùng luôn phải đúng bằng $1$.</p>',
          trap: 'Quên dùng biến cố đối khi gặp cụm từ "có ít nhất 1" hoặc chỉ tính 1 nhánh khi hỏi "đúng 1 người trúng".'
        }
      ],
      flashcards: [
        { id: 'fc_ch8_1', front: 'Phát biểu biến cố hợp $A \\cup B$ và giao $AB$', back: '$A \\cup B$: ít nhất một xảy ra; $AB$: cả hai đồng thời xảy ra', note: 'Từ khóa "hoặc" $\\to$ hợp; "và / đồng thời" $\\to$ giao.', trap: 'Đừng nhầm "hoặc" với "chỉ một".' },
        { id: 'fc_ch8_2', front: 'Phân biệt Xung khắc vs Độc lập', back: 'Xung khắc: $AB = \\emptyset \\Rightarrow P(AB) = 0$. Độc lập: $P(AB) = P(A)P(B)$.', note: 'Nếu $P(A), P(B) > 0$: xung khắc chắc chắn KHÔNG độc lập.', trap: 'Bẫy lý thuyết số 1 của Chương VIII!' },
        { id: 'fc_ch8_3', front: 'Nếu $A, B$ độc lập thì các cặp nào độc lập?', back: '$(A, \\overline{B})$, $(\\overline{A}, B)$ và $(\\overline{A}, \\overline{B})$ đều độc lập', note: 'Dùng nhiều khi tính $P(\\text{cả 2 cùng trượt}) = P(\\overline{A})P(\\overline{B})$.', trap: 'Chỉ đúng khi $A, B$ độc lập.' },
        { id: 'fc_ch8_4', front: 'Công thức cộng khi $A, B$ xung khắc', back: '$P(A \\cup B) = P(A) + P(B)$', note: 'Vì $A \\cap B = \\emptyset$ nên $P(AB) = 0$.', trap: 'Không áp dụng nếu $A, B$ có thể cùng xảy ra.' },
        { id: 'fc_ch8_5', front: 'Công thức cộng tổng quát & mẹo Venn', back: '$P(A \\cup B) = P(A) + P(B) - P(AB)$', note: 'Sơ đồ Venn: luôn điền số liệu phần giao $A \\cap B$ trước.', trap: 'Quên trừ $P(AB)$ dễ ra kết quả $> 1$.' },
        { id: 'fc_ch8_6', front: 'Công thức biến cố đối $P(\\overline{A})$', back: '$P(\\overline{A}) = 1 - P(A)$', note: 'Tổng xác suất của biến cố và biến cố đối luôn bằng $1$.', trap: 'Xác suất mọi biến cố luôn nằm trong $[0; 1]$.' },
        { id: 'fc_ch8_7', front: 'Công thức nhân khi $A, B$ độc lập', back: '$P(AB) = P(A)\\cdot P(B)$', note: 'Ví dụ 2 đồng xu độc lập: $P(SS) = 0{,}5\\cdot 0{,}5 = 0{,}25$.', trap: 'Không áp dụng khi phép thử không hoàn lại.' },
        { id: 'fc_ch8_8', front: 'Xác suất "ít nhất 1 lần" trong $n$ phép thử độc lập', back: '$1 - P(\\text{không lần nào})$', note: 'Với 2 người bắn: $1 - (1 - p_1)(1 - p_2)$.', trap: 'Tuyệt đối không cộng thẳng $p_1 + p_2$.' },
        { id: 'fc_ch8_9', front: 'Xác suất "đúng 1 trong 2" ($A, B$ độc lập)', back: '$P(A)(1 - P(B)) + (1 - P(A))P(B)$', note: 'Gồm 2 trường hợp rời nhau: ($A$ được, $B$ trượt) và ngược lại.', trap: 'Hay bị sót mất 1 trong 2 số hạng.' },
        { id: 'fc_ch8_10', front: 'Quy tắc dùng sơ đồ hình cây xác suất', back: '**Nhân** dọc theo nhánh; **Cộng** giữa các nhánh rời nhau', note: 'Tổng xác suất các lá cuối luôn bằng $1$.', trap: 'Kiểm tra kỹ nhãn xác suất bù $(1 - p)$ trên nhánh trượt.' }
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
          explanation: '$P = 1 - (1 - 0{,}8)(1 - 0{,}7) = 1 - 0{,}2\\cdot 0{,}3 = 0{,}94$. Chọn **B**.'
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
          trap: 'Xung khắc và độc lập là hai khái niệm khác hẳn nhau!',
          explanation: 'Vì $P(AB) = P(A)P(B) > 0$ nên $A \\cap B \\neq \\emptyset$, suy ra $A, B$ không xung khắc. Chọn **B**.'
        },
        {
          id: 'q_ch8_m5', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Cho hai biến cố **xung khắc** $A, B$ với $P(A) = 0{,}35$ và $P(B) = 0{,}45$. Xác suất $P(A \\cup B)$ bằng:',
          options: ['$0{,}10$', '$0{,}1575$', '$0{,}80$', '$0{,}6425$'],
          answer: 2,
          hint: 'Xung khắc nên $P(AB) = 0$.',
          trap: 'Không trừ tích $P(A)P(B)$ khi hai biến cố xung khắc!',
          explanation: 'Vì $A, B$ xung khắc nên $P(A \\cup B) = P(A) + P(B) = 0{,}35 + 0{,}45 = 0{,}80$. Chọn **C**.'
        },
        {
          id: 'q_ch8_m6', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Gieo một đồng xu cân đối 3 lần liên tiếp. Xác suất để xuất hiện **ít nhất một mặt sấp** bằng:',
          options: ['$\\frac{1}{8}$', '$\\frac{3}{8}$', '$\\frac{5}{8}$', '$\\frac{7}{8}$'],
          answer: 3,
          hint: 'Biến cố đối là cả 3 lần đều ra mặt ngửa.',
          trap: 'Lấy $1 - (\\frac{1}{2})^3$, đừng nhầm thành $\\frac{3}{8}$.',
          explanation: '$P = 1 - \\left(\\frac{1}{2}\\right)^3 = 1 - \\frac{1}{8} = \\frac{7}{8}$. Chọn **D**.'
        },
        {
          id: 'q_ch8_m7', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Cho $A, B$ độc lập với $P(A) = 0{,}6, P(B) = 0{,}7$. Xác suất $P(\\overline{A}\\overline{B})$ (cả hai đều không xảy ra) là:',
          options: ['$0{,}12$', '$0{,}42$', '$0{,}70$', '$0{,}88$'],
          answer: 0,
          hint: 'Cặp $(\\overline{A}, \\overline{B})$ cũng độc lập.',
          trap: 'Không lấy $1 - P(A)P(B) = 0{,}58$.',
          explanation: '$P(\\overline{A}\\overline{B}) = (1 - 0{,}6)(1 - 0{,}7) = 0{,}4 \\cdot 0{,}3 = 0{,}12$. Chọn **A**.'
        },
        {
          id: 'q_ch8_m8', type: 'mcq', difficulty: 'Vận dụng',
          stem: 'Gieo một con xúc xắc cân đối. Gọi $A$: "xuất hiện mặt chẵn", $B$: "số chấm chia hết cho $3$". Xác suất $P(A \\cup B)$ bằng:',
          options: ['$\\frac{5}{6}$', '$\\frac{1}{6}$', '$\\frac{2}{3}$', '$\\frac{1}{2}$'],
          answer: 2,
          hint: '$A = \\{2; 4; 6\\}, B = \\{3; 6\\}$, nhớ trừ giao $AB = \\{6\\}$.',
          trap: 'Đừng quên mặt $6$ xuất hiện ở cả $A$ lẫn $B$!',
          explanation: '$P(A \\cup B) = \\frac{3}{6} + \\frac{2}{6} - \\frac{1}{6} = \\frac{4}{6} = \\frac{2}{3}$. Chọn **C**.'
        },
        {
          id: 'q_ch8_tf1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Một lớp có 40 học sinh: 25 bạn thích Toán, 20 bạn thích Lý và 10 bạn thích cả Toán và Lý. Chọn ngẫu nhiên 1 học sinh ($A$: thích Toán, $B$: thích Lý). Xét tính đúng sai:',
          statements: [
            { label: 'a', text: '$P(A) = 0{,}625$ và $P(B) = 0{,}5$.', answer: true, explain: '$\\frac{25}{40} = 0{,}625$, $\\frac{20}{40} = 0{,}5$.' },
            { label: 'b', text: '$P(AB) = 0{,}25$.', answer: true, explain: '$\\frac{10}{40} = 0{,}25$.' },
            { label: 'c', text: 'Xác suất học sinh thích ít nhất 1 trong 2 môn là $0{,}875$.', answer: true, explain: '$P(A \\cup B) = 0{,}625 + 0{,}5 - 0{,}25 = 0{,}875$.' },
            { label: 'd', text: 'Hai biến cố $A$ và $B$ độc lập nhau.', answer: false, explain: '$P(A)P(B) = 0{,}3125 \\neq 0{,}25 = P(AB)$.' }
          ],
          trap: 'Phải so sánh $P(AB)$ với $P(A)\\cdot P(B)$ mới kết luận được độc lập.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch8_tf2', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Một hộp chứa 4 bi đỏ và 6 bi xanh. Lấy ngẫu nhiên 1 bi, ghi màu rồi **bỏ lại hộp**; sau đó lấy tiếp lần 2 một bi. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Hai biến cố lấy được bi đỏ ở lần 1 và lần 2 là độc lập.', answer: true, explain: 'Vì có hoàn lại nên không gian mẫu lần 2 không đổi.' },
            { label: 'b', text: 'Xác suất cả hai lần đều lấy được bi đỏ là $0{,}16$.', answer: true, explain: '$0{,}4 \\cdot 0{,}4 = 0{,}16$.' },
            { label: 'c', text: 'Xác suất cả hai lần đều lấy được bi xanh là $0{,}36$.', answer: true, explain: '$0{,}6 \\cdot 0{,}6 = 0{,}36$.' },
            { label: 'd', text: 'Xác suất hai lần lấy được bi khác màu là $0{,}24$.', answer: false, explain: 'Phải cộng 2 nhánh (Đ-X và X-Đ): $0{,}4\\cdot 0{,}6 + 0{,}6\\cdot 0{,}4 = 0{,}48$.' }
          ],
          trap: 'Khác màu có 2 nhánh trên sơ đồ cây nên phải nhân đôi $0{,}24 \\to 0{,}48$.',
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
          id: 'q_ch8_s3', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Cho hai biến cố $A, B$ có $P(A) = 0{,}5$, $P(B) = 0{,}45$ và $P(AB) = 0{,}2$. Tính $P(A \\cup B)$.',
          answer: 0.75, tolerance: 0.005,
          hint: 'Dùng công thức cộng tổng quát.',
          trap: 'Đừng quên trừ phần giao $P(AB) = 0{,}2$.',
          explanation: '$P(A \\cup B) = 0{,}5 + 0{,}45 - 0{,}2 = 0{,}75$. Khi thi thật tô **0,75**.'
        },
        {
          id: 'q_ch8_s4', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Hai biến cố độc lập $A, B$ có $P(A) = 0{,}5$ và $P(B) = 0{,}2$. Tính xác suất có ít nhất một biến cố xảy ra.',
          answer: 0.6, tolerance: 0.005,
          hint: '$1 - (1 - P(A))(1 - P(B))$.',
          trap: 'Không cộng thẳng $0{,}5 + 0{,}2 = 0{,}7$.',
          explanation: '$P = 1 - 0{,}5\\cdot 0{,}8 = 1 - 0{,}4 = 0{,}6$. Khi thi thật tô **0,6**.'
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
        },
        {
          id: 'q_ch8_e2', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Hộp 1 có 3 bi đỏ, 2 bi xanh. Hộp 2 có 4 bi đỏ, 1 bi xanh. Lấy ngẫu nhiên từ mỗi hộp 1 viên bi. Dùng sơ đồ hình cây tính xác suất: (a) Cả hai bi đều màu đỏ; (b) Hai bi khác màu.',
          hint: 'Hai phép thử độc lập, xác suất mỗi hộp lần lượt $\\frac{3}{5}, \\frac{2}{5}$ và $\\frac{4}{5}, \\frac{1}{5}$.',
          trap: 'Ở ý (b) có 2 nhánh rời nhau: (Đỏ hộp 1 – Xanh hộp 2) và (Xanh hộp 1 – Đỏ hộp 2).',
          rubric: [
            'Lập đúng xác suất từng nhánh trên sơ đồ cây (0,3đ)',
            'Ý (a): $P(\\text{ĐĐ}) = \\frac{3}{5}\\cdot\\frac{4}{5} = \\frac{12}{25} = 0{,}48$ (0,3đ)',
            'Ý (b): $P(\\text{ĐX}) + P(\\text{XĐ}) = \\frac{3}{5}\\cdot\\frac{1}{5} + \\frac{2}{5}\\cdot\\frac{4}{5} = \\frac{11}{25} = 0{,}44$ (0,4đ)'
          ],
          explanation: '(a) Hai lần lấy độc lập nên $P(\\text{ĐĐ}) = \\frac{3}{5}\\cdot\\frac{4}{5} = \\frac{12}{25} = 0{,}48$. (b) $P(\\text{khác màu}) = \\frac{3}{5}\\cdot\\frac{1}{5} + \\frac{2}{5}\\cdot\\frac{4}{5} = \\frac{3 + 8}{25} = \\frac{11}{25} = 0{,}44$.'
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
      subtitle: 'Định nghĩa, 3 bài toán tiếp tuyến, bảng đạo hàm hàm hợp đầy đủ và đạo hàm cấp hai',
      lessons: [
        {
          id: 'ch9_l31',
          lessonNumber: 31,
          title: 'Bài 31: Định nghĩa và ý nghĩa của đạo hàm',
          theoryHtml:
            '<p><strong>Số gia &amp; định nghĩa đạo hàm tại điểm $x_0$:</strong> Đặt $\\Delta x = x - x_0$, $\\Delta y = f(x_0 + \\Delta x) - f(x_0)$:</p>' +
            '<div class="formula-block">$$f\'(x_0) = \\lim_{x \\to x_0} \\frac{f(x) - f(x_0)}{x - x_0} = \\lim_{\\Delta x \\to 0} \\frac{\\Delta y}{\\Delta x}$$</div>' +
            '<p><strong>Mối liên hệ với tính liên tục:</strong> Có đạo hàm tại $x_0$ $\\implies$ <strong>liên tục</strong> tại $x_0$. Chiều ngược lại <em>không đúng</em> (phản ví dụ kinh điển: $y = |x|$ liên tục tại $x = 0$ nhưng không có đạo hàm tại $0$ vì đạo hàm phải $= 1 \\neq -1 =$ đạo hàm trái).</p>' +
            '<p><strong>Ý nghĩa hình học &amp; phương trình tiếp tuyến:</strong> $k = f\'(x_0)$ là hệ số góc tiếp tuyến của đồ thị $y = f(x)$ tại $M(x_0; y_0)$:</p>' +
            '<div class="formula-block">$$y = f\'(x_0)(x - x_0) + y_0$$</div>' +
            '<p><strong>Ý nghĩa vật lí:</strong> Vận tốc tức thời $v(t) = s\'(t)$; cường độ dòng điện tức thời $I(t) = q\'(t)$.</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>3 dạng bài toán viết phương trình tiếp tuyến:</strong>' +
                '<ol>' +
                  '<li><strong>Tại điểm $M(x_0; y_0)$:</strong> Tính $y_0 = f(x_0)$ (nếu chưa cho) và $k = f\'(x_0)$, thế vào $y = k(x - x_0) + y_0$.</li>' +
                  '<li><strong>Biết hệ số góc $k$:</strong> Nếu song song đường thẳng $y = ax + b$ thì giải $f\'(x_0) = a$ (nhớ loại đường <em>trùng</em>!); nếu vuông góc thì giải $f\'(x_0) = -\\frac{1}{a}$.</li>' +
                  '<li><strong>Đi qua điểm $A(x_A; y_A)$:</strong> Gọi tiếp điểm $M(x_0; f(x_0))$, lập $y_A = f\'(x_0)(x_A - x_0) + f(x_0)$ rồi giải tìm $x_0$.</li>' +
                '</ol>' +
              '</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Dùng phím <kbd>SHIFT</kbd> <kbd>∫</kbd> ($\\left.\\frac{d}{dx}\\right|_{x=x_0}$) để bấm thẳng hệ số góc tiếp tuyến $f\'(x_0)$ và đối chiếu trên đồ thị động.</p>',
          trap: 'Khi viết tiếp tuyến tại $x_0$, nhớ tính $y_0 = f(x_0)$ từ hàm gốc, KHÔNG thay vào $f\'$. Ở dạng "song song đường thẳng $d$", bắt buộc kiểm tra để loại tiếp tuyến bị **trùng** với $d$.',
          labLink: { tab: 'graph2d', mode: 'tangent', label: 'Mở đồ thị Tiếp tuyến Đạo hàm' }
        },
        {
          id: 'ch9_l32',
          lessonNumber: 32,
          title: 'Bài 32: Các quy tắc tính đạo hàm',
          theoryHtml:
            '<div class="formula-block">$$(u \\pm v)\' = u\' \\pm v\',\\quad (uv)\' = u\'v + uv\',\\quad \\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2},\\quad y\'_x = y\'_u \\cdot u\'_x$$</div>' +
            '<p><strong>Công thức tính nhanh phân thức bậc nhất / bậc nhất:</strong> $\\left(\\frac{ax + b}{cx + d}\\right)\' = \\frac{ad - bc}{(cx + d)^2}$.</p>' +
            '<div class="table-scroll"><table class="stats-table">' +
              '<thead><tr><th>Hàm sơ cấp</th><th>Hàm hợp $u = u(x)$</th></tr></thead>' +
              '<tbody>' +
                '<tr><td>$(x^\\alpha)\' = \\alpha x^{\\alpha-1}$</td><td>$(u^\\alpha)\' = \\alpha u^{\\alpha-1}\\cdot u\'$</td></tr>' +
                '<tr><td>$(\\sqrt{x})\' = \\frac{1}{2\\sqrt{x}}$</td><td>$(\\sqrt{u})\' = \\frac{u\'}{2\\sqrt{u}}$</td></tr>' +
                '<tr><td>$\\left(\\frac{1}{x}\\right)\' = -\\frac{1}{x^2}$</td><td>$\\left(\\frac{1}{u}\\right)\' = -\\frac{u\'}{u^2}$</td></tr>' +
                '<tr><td>$(\\sin x)\' = \\cos x$</td><td>$(\\sin u)\' = u\'\\cos u$</td></tr>' +
                '<tr><td>$(\\cos x)\' = -\\sin x$</td><td>$(\\cos u)\' = -u\'\\sin u$</td></tr>' +
                '<tr><td>$(\\tan x)\' = \\frac{1}{\\cos^2 x}$</td><td>$(\\tan u)\' = \\frac{u\'}{\\cos^2 u}$</td></tr>' +
                '<tr><td>$(\\cot x)\' = -\\frac{1}{\\sin^2 x}$</td><td>$(\\cot u)\' = -\\frac{u\'}{\\sin^2 u}$</td></tr>' +
                '<tr><td>$(e^x)\' = e^x$</td><td>$(e^u)\' = u\'\\cdot e^u$</td></tr>' +
                '<tr><td>$(a^x)\' = a^x\\ln a$</td><td>$(a^u)\' = u\'\\cdot a^u\\ln a$</td></tr>' +
                '<tr><td>$(\\ln x)\' = \\frac{1}{x}$</td><td>$(\\ln u)\' = \\frac{u\'}{u}$</td></tr>' +
                '<tr><td>$(\\log_a x)\' = \\frac{1}{x\\ln a}$</td><td>$(\\log_a u)\' = \\frac{u\'}{u\\ln a}$</td></tr>' +
              '</tbody>' +
            '</table></div>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Hàm hợp:</strong> Luôn nhớ nhân thêm $u\'(x)$ ở cuối (VD: $(\\sin 2x)\' = 2\\cos 2x$, $(e^{3x})\' = 3e^{3x}$, $(\\ln(x^2+1))\' = \\frac{2x}{x^2+1}$).</li>' +
              '<li><strong>Đạo hàm thương:</strong> Sắp xếp đúng thứ tự biến $x$ trước hằng số trong $\\frac{ax+b}{cx+d}$ trước khi tính $ad - bc$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Kiểm tra đạo hàm bằng Casio: tính $\\left.\\frac{d}{dx}(f(x))\\right|_{x=1{,}2} - g(1{,}2)$ với $g(x)$ là kết quả đạo hàm em vừa tính; ra $0$ (cỡ $10^{-10}$) là chuẩn. Nhớ bật chế độ <strong>Radian</strong> khi có lượng giác!</p>',
          trap: 'Hay quên dấu trừ ở $(\\cos u)\', (\\cot u)\', (\\frac{1}{u})\'$; quên nhân thêm $u\'$; và nhầm $(a^x)\' = x\\cdot a^{x-1}$ (đúng là $a^x\\ln a$).'
        },
        {
          id: 'ch9_l33',
          lessonNumber: 33,
          title: 'Bài 33: Đạo hàm cấp hai',
          theoryHtml:
            '<div class="formula-block">$$f\'\'(x) = [f\'(x)]\',\\qquad a(t) = v\'(t) = s\'\'(t)$$</div>' +
            '<p><strong>Ý nghĩa cơ học:</strong> Đạo hàm cấp hai của quãng đường $s(t)$ theo thời gian chính là <strong>gia tốc tức thời</strong> $a(t)$ của chuyển động.</p>' +
            '<p><strong>Công thức nhanh dao động điều hòa:</strong> Nếu $s(t) = A\\cos(\\omega t + \\varphi)$ thì $v(t) = -\\omega A\\sin(\\omega t + \\varphi)$ và $a(t) = -\\omega^2 A\\cos(\\omega t + \\varphi) = -\\omega^2 s(t)$.</p>',
          methodsHtml:
            '<ul>' +
              '<li><strong>Quy trình 3 bước tính $f\'\'(x_0)$:</strong> (B1) Tính đạo hàm cấp một $f\'(x)$ và rút gọn; (B2) Đạo hàm tiếp $f\'(x)$ để được $f\'\'(x)$; (B3) Thế $x = x_0$ vào $f\'\'(x)$.</li>' +
            '</ul>',
          casioTipsHtml:
            '<p>Muốn kiểm tra gia tốc $a(t_0)$ trên Casio, nhập biểu thức vận tốc $v(t)$ rồi bấm <kbd>SHIFT</kbd> <kbd>∫</kbd> tại $t = t_0$ để đối chiếu trực tiếp.</p>',
          trap: 'Thay $t_0$ vào $s\'(t)$ (vận tốc) khi đề hỏi gia tốc $a(t_0) = s\'\'(t_0)$, hoặc thiếu nhân hệ số $\\omega$ hai lần khi đạo hàm $\\sin(\\omega t), \\cos(\\omega t)$.'
        }
      ],
      flashcards: [
        { id: 'fc_ch9_1', front: 'Định nghĩa $f\'(x_0)$ và phản ví dụ liên tục $\\nRightarrow$ có đạo hàm', back: '$f\'(x_0) = \\lim_{x\\to x_0}\\frac{f(x)-f(x_0)}{x-x_0}$; VD $y = |x|$ tại $0$', note: 'Có đạo hàm tại $x_0 \\Rightarrow$ liên tục tại $x_0$ (đúng).', trap: '$y = |x|$ liên tục tại $0$ nhưng KHÔNG có đạo hàm tại $0$.' },
        { id: 'fc_ch9_2', front: '3 dạng toán viết phương trình tiếp tuyến $y = f\'(x_0)(x - x_0) + y_0$', back: '(1) Tại điểm; (2) Biết hệ số góc $k$; (3) Đi qua điểm $A$', note: 'Song song $y=ax+b$: $f\'(x_0) = a$; vuông góc: $f\'(x_0) = -\\frac{1}{a}$.', trap: 'Nhớ loại tiếp tuyến bị trùng đường thẳng đã cho.' },
        { id: 'fc_ch9_3', front: 'Ý nghĩa vật lí của đạo hàm cấp một', back: 'Vận tốc $v(t) = s\'(t)$; cường độ dòng điện $I(t) = q\'(t)$', note: 'Đạo hàm của đại lượng theo thời gian là tốc độ biến thiên tức thời.', trap: 'Thay $t_0$ vào $s\'$, không phải $s$.' },
        { id: 'fc_ch9_4', front: 'Đạo hàm tích, thương & phân thức $\\frac{ax+b}{cx+d}$', back: '$(uv)\'=u\'v+uv\'$; $\\left(\\frac{u}{v}\\right)\'=\\frac{u\'v-uv\'}{v^2}$; $\\left(\\frac{ax+b}{cx+d}\\right)\'=\\frac{ad-bc}{(cx+d)^2}$', note: 'Tự sắp xếp $x$ trước hằng số rồi mới tính $ad - bc$.', trap: 'Đừng viết $ad + bc$ hoặc quên bình phương mẫu.' },
        { id: 'fc_ch9_5', front: 'Đạo hàm hàm hợp $u^\\alpha$, $\\sqrt{u}$, $\\frac{1}{u}$', back: '$\\alpha u^{\\alpha-1}u\'$; $\\frac{u\'}{2\\sqrt{u}}$; $-\\frac{u\'}{u^2}$', note: 'Mọi hàm hợp đều kết thúc bằng nhân $u\'$.', trap: 'Hay quên dấu trừ của $\\left(\\frac{1}{u}\\right)\'$.' },
        { id: 'fc_ch9_6', front: 'Đạo hàm $\\sin u$ và $\\cos u$', back: '$(\\sin u)\' = u\'\\cos u$; $(\\cos u)\' = -u\'\\sin u$', note: 'VD: $(\\cos 3x)\' = -3\\sin 3x$.', trap: 'Cực kì hay quên dấu trừ của $(\\cos u)\'$.' },
        { id: 'fc_ch9_7', front: 'Đạo hàm $\\tan u$ và $\\cot u$', back: '$(\\tan u)\' = \\frac{u\'}{\\cos^2 u}$; $(\\cot u)\' = -\\frac{u\'}{\\sin^2 u}$', note: 'Tất cả hàm có chữ "co" ($\\cos, \\cot$) đều có dấu trừ!', trap: 'Đừng nhầm mẫu $\\sin^2 u$ với $\\cos^2 u$.' },
        { id: 'fc_ch9_8', front: 'Đạo hàm $e^u$ và $a^u$ ($0 < a \\neq 1$)', back: '$(e^u)\' = u\'\\cdot e^u$; $(a^u)\' = u\'\\cdot a^u\\ln a$', note: 'Vì $\\ln e = 1$ nên $(e^u)\'$ không có hệ số $\\ln$.', trap: 'Quên nhân $\\ln a$ khi cơ số khác $e$.' },
        { id: 'fc_ch9_9', front: 'Đạo hàm $\\ln u$ và $\\log_a u$ ($u > 0$)', back: '$(\\ln u)\' = \\frac{u\'}{u}$; $(\\log_a u)\' = \\frac{u\'}{u\\ln a}$', note: 'VD: $(\\ln(2x+1))\' = \\frac{2}{2x+1}$.', trap: 'Nhầm $\\ln a$ nằm trên tử thay vì dưới mẫu.' },
        { id: 'fc_ch9_10', front: 'Phân biệt $(a^x)\'$ và $(x^a)\'$', back: '$(a^x)\' = a^x\\ln a$ (ẩn ở mũ); $(x^a)\' = a\\cdot x^{a-1}$ (ẩn ở cơ số)', note: 'So sánh nhanh $(2^x)\' = 2^x\\ln 2$ và $(x^2)\' = 2x$.', trap: 'Rất hay lấy nhầm $(2^x)\' = x\\cdot 2^{x-1}$!' },
        { id: 'fc_ch9_11', front: 'Đạo hàm cấp hai & ý nghĩa cơ học', back: '$f\'\'(x) = [f\'(x)]\'$; gia tốc $a(t) = v\'(t) = s\'\'(t)$', note: 'Tính xong $f\'(x)$ rồi mới lấy đạo hàm tiếp lần nữa.', trap: 'Đừng dừng lại ở $s\'(t_0)$ khi đề hỏi gia tốc.' },
        { id: 'fc_ch9_12', front: 'Gia tốc dao động điều hòa $s(t) = A\\cos(\\omega t + \\varphi)$', back: '$a(t) = -\\omega^2 A\\cos(\\omega t + \\varphi) = -\\omega^2 s(t)$', note: 'Liên kết trực tiếp với Vật lí 11 (Dao động điều hòa).', trap: 'Quên bình phương $\\omega$ hoặc quên dấu trừ.' }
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
          id: 'q_ch9_m5', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Khẳng định nào sau đây là **ĐÚNG** về hàm số $y = |x|$ tại điểm $x_0 = 0$?',
          options: [
            'Không liên tục và không có đạo hàm tại $x_0 = 0$.',
            'Liên tục và có đạo hàm bằng $1$ tại $x_0 = 0$.',
            'Liên tục tại $x_0 = 0$ nhưng không có đạo hàm tại $x_0 = 0$.',
            'Có đạo hàm bằng $0$ tại $x_0 = 0$.'
          ],
          answer: 2,
          hint: 'So sánh giới hạn phải ($+1$) và giới hạn trái ($-1$) của $\\frac{|x|}{x}$.',
          trap: 'Đây là phản ví dụ chứng minh "liên tục $\\nRightarrow$ có đạo hàm".',
          explanation: 'Ta có $\\lim_{x\\to 0} |x| = 0 = y(0)$ (liên tục), nhưng $\\lim_{x\\to 0^+}\\frac{|x|}{x} = 1 \\neq -1 = \\lim_{x\\to 0^-}\\frac{|x|}{x}$ nên không có đạo hàm tại $0$. Chọn **C**.'
        },
        {
          id: 'q_ch9_m6', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Đạo hàm của hàm số $y = e^{3x}$ là:',
          options: ['$e^{3x}$', '$3e^{3x}$', '$3x e^{3x-1}$', '$\\frac{1}{3}e^{3x}$'],
          answer: 1,
          hint: 'Dùng $(e^u)\' = u\'\\cdot e^u$.',
          trap: 'Quên nhân $u\' = 3$.',
          explanation: '$y\' = (3x)\'e^{3x} = 3e^{3x}$. Chọn **B**.'
        },
        {
          id: 'q_ch9_m7', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Đạo hàm của hàm số $y = 2^x$ là:',
          options: ['$x\\cdot 2^{x-1}$', '$2^x$', '$\\frac{2^x}{\\ln 2}$', '$2^x\\ln 2$'],
          answer: 3,
          hint: 'Dùng $(a^x)\' = a^x\\ln a$ với $a = 2$.',
          trap: 'Đừng nhầm với công thức hàm lũy thừa $(x^2)\' = 2x$!',
          explanation: '$y\' = 2^x\\ln 2$. Chọn **D**.'
        },
        {
          id: 'q_ch9_m8', type: 'mcq', difficulty: 'Thông hiểu',
          stem: 'Đạo hàm của hàm số $y = \\ln(x^2 + 1)$ là:',
          options: ['$\\frac{2x}{x^2 + 1}$', '$\\frac{1}{x^2 + 1}$', '$\\frac{x}{x^2 + 1}$', '$\\frac{2x}{(x^2 + 1)^2}$'],
          answer: 0,
          hint: 'Dùng $(\\ln u)\' = \\frac{u\'}{u}$ với $u = x^2 + 1$.',
          trap: 'Quên nhân $u\' = 2x$ trên tử số.',
          explanation: '$y\' = \\frac{(x^2 + 1)\'}{x^2 + 1} = \\frac{2x}{x^2 + 1}$. Chọn **A**.'
        },
        {
          id: 'q_ch9_m9', type: 'mcq', difficulty: 'Nhận biết',
          stem: 'Với $\\cos x \\neq 0$, đạo hàm của hàm số $y = \\tan x$ là:',
          options: ['$-\\frac{1}{\\cos^2 x}$', '$\\frac{1}{\\sin^2 x}$', '$\\frac{1}{\\cos^2 x}$', '$-\\frac{1}{\\sin^2 x}$'],
          answer: 2,
          hint: 'Đạo hàm của $\\tan x$ luôn dương.',
          trap: 'Phân biệt $(\\tan x)\' = \\frac{1}{\\cos^2 x}$ và $(\\cot x)\' = -\\frac{1}{\\sin^2 x}$.',
          explanation: '$(\\tan x)\' = \\frac{1}{\\cos^2 x}$. Chọn **C**.'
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
          id: 'q_ch9_tf2', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hàm số $f(x) = \\cos(2x)$. Xét tính đúng sai của các mệnh đề sau:',
          statements: [
            { label: 'a', text: 'Đạo hàm cấp một là $f\'(x) = -2\\sin(2x)$.', answer: true, explain: '$(\\cos u)\' = -u\'\\sin u$ với $u = 2x$.' },
            { label: 'b', text: 'Đạo hàm cấp hai là $f\'\'(x) = -4\\cos(2x)$.', answer: true, explain: '$f\'\'(x) = (-2\\sin 2x)\' = -4\\cos(2x)$.' },
            { label: 'c', text: 'Luôn có đẳng thức $f\'\'(x) + 4f(x) = 0$.', answer: true, explain: '$-4\\cos(2x) + 4\\cos(2x) = 0$.' },
            { label: 'd', text: 'Hệ số góc tiếp tuyến của đồ thị tại $x = 0$ bằng $2$.', answer: false, explain: '$f\'(0) = -2\\sin 0 = 0$, không phải $2$.' }
          ],
          trap: 'Chú ý dấu trừ và nhân thêm $\\omega = 2$ ở mỗi lần lấy đạo hàm.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'q_ch9_tf3', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hàm số $y = \\frac{x + 1}{x - 1}$ có đồ thị $(C)$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Đạo hàm là $y\' = \\frac{-2}{(x - 1)^2}$ với mọi $x \\neq 1$.', answer: true, explain: '$ad - bc = 1(-1) - 1(1) = -2$.' },
            { label: 'b', text: 'Hệ số góc tiếp tuyến của $(C)$ tại $x_0 = 2$ bằng $-2$.', answer: true, explain: '$y\'(2) = \\frac{-2}{(2-1)^2} = -2$.' },
            { label: 'c', text: 'Tiếp tuyến tại điểm $M(2; 3)$ có phương trình là $y = -2x + 7$.', answer: true, explain: '$y = -2(x - 2) + 3 = -2x + 7$.' },
            { label: 'd', text: 'Tồn tại tiếp tuyến của $(C)$ có hệ số góc bằng $1$.', answer: false, explain: 'Vì $y\' = \\frac{-2}{(x-1)^2} < 0$ với mọi $x \\neq 1$ nên không thể bằng $1$.' }
          ],
          trap: 'Dấu của đạo hàm $y\'$ cho biết ngay dấu của hệ số góc mọi tiếp tuyến.',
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
          id: 'q_ch9_s3', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Cho hàm số $f(x) = \\frac{x - 2}{x + 1}$. Tính $f\'(1)$ (dạng số thập phân).',
          answer: 0.75, tolerance: 0.005,
          hint: 'Dùng $\\left(\\frac{ax+b}{cx+d}\\right)\' = \\frac{ad - bc}{(cx+d)^2}$.',
          trap: 'Cẩn thận dấu âm trong $1\\cdot 1 - (-2)\\cdot 1 = 3$.',
          explanation: '$f\'(x) = \\frac{3}{(x+1)^2} \\Rightarrow f\'(1) = \\frac{3}{4} = 0{,}75$. Khi thi thật tô **0,75**.'
        },
        {
          id: 'q_ch9_s4', type: 'short_answer', difficulty: 'Thông hiểu',
          stem: 'Điện lượng truyền trong dây dẫn có phương trình $q(t) = t^2 + 3t$ (tính bằng C, $t$ tính bằng giây). Tính cường độ dòng điện tức thời $I(2)$ (A).',
          answer: 7, tolerance: 0.01,
          hint: 'Dùng $I(t) = q\'(t)$.',
          trap: 'Không thay $t = 2$ trực tiếp vào $q(t) = 10$.',
          explanation: '$I(t) = q\'(t) = 2t + 3 \\Rightarrow I(2) = 2\\cdot 2 + 3 = 7\\text{ A}$. Đáp số: **7**.'
        },
        {
          id: 'q_ch9_e1', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Viết phương trình tiếp tuyến của đồ thị hàm số $y = x^3 - 3x + 1$ biết tiếp tuyến song song với đường thẳng $d: y = 9x + 2$.',
          hint: 'Hệ số góc tiếp tuyến bằng $9$, giải $y\'(x_0) = 9$.',
          trap: 'Kiểm tra tiếp tuyến tìm được có bị **trùng** với đường thẳng $d$ hay không để loại!',
          rubric: [
            'Tính $y\' = 3x^2 - 3$, giải $3x_0^2 - 3 = 9 \\Leftrightarrow x_0 = 2$ hoặc $x_0 = -2$ (0,4đ)',
            'Tại $x_0 = 2, y_0 = 3$: $y = 9(x-2)+3 = 9x - 15$ (thỏa mãn) (0,3đ)',
            'Tại $x_0 = -2, y_0 = -1$: $y = 9(x+2)-1 = 9x + 17$ (thỏa mãn) (0,3đ)'
          ],
          explanation: 'Cả hai đường thẳng $y = 9x - 15$ và $y = 9x + 17$ đều khác $d: y = 9x + 2$, nên nhận cả hai tiếp tuyến.'
        },
        {
          id: 'q_ch9_e2', type: 'essay', difficulty: 'Vận dụng',
          stem: 'Viết phương trình tiếp tuyến của đồ thị $(C): y = \\frac{x + 1}{x - 1}$, biết tiếp tuyến vuông góc với đường thẳng $\\Delta: y = \\frac{1}{2}x + 3$.',
          hint: 'Hai đường vuông góc có tích hai hệ số góc bằng $-1$, nên $k = -2$.',
          trap: 'Đừng giải nhầm $y\'(x_0) = \\frac{1}{2}$ (song song) thay vì $y\'(x_0) = -2$ (vuông góc).',
          rubric: [
            'Suy ra hệ số góc tiếp tuyến $k = -\\frac{1}{1/2} = -2$ (0,2đ)',
            'Tính $y\' = \\frac{-2}{(x-1)^2}$, giải $\\frac{-2}{(x_0-1)^2} = -2 \\Leftrightarrow x_0 = 2$ hoặc $x_0 = 0$ (0,4đ)',
            'Viết đúng hai tiếp tuyến: $y = -2x + 7$ và $y = -2x - 1$ (0,4đ)'
          ],
          explanation: 'Vì tiếp tuyến $\\perp \\Delta$ nên $k = -2$. Giải $y\'(x_0) = -2 \\Leftrightarrow (x_0 - 1)^2 = 1 \\Leftrightarrow x_0 = 2$ ($y_0 = 3$) hoặc $x_0 = 0$ ($y_0 = -1$). Hai tiếp tuyến là $y = -2(x - 2) + 3 = -2x + 7$ và $y = -2(x - 0) - 1 = -2x - 1$.'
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
      keys: ['Nhập f(x)', 'CALC', 'x = x0 ± 10^-7'],
      steps: [
        'Khi $x \\to x_0^+$: bấm <kbd>CALC</kbd>, nhập <code>x0 + 10^-7</code>.',
        'Khi $x \\to x_0^-$: nhập <code>x0 - 10^-7</code>. Nếu 2 kết quả khác nhau thì không tồn tại giới hạn tại $x_0$.',
        'Khi $x \\to +\\infty$: nhập <code>10^10</code>. Khi $x \\to -\\infty$: nhập <code>-10^10</code> (lưu ý bẫy $\\sqrt{x^2} = -x$).',
        'Với dạng $\\infty - \\infty$ chứa căn: nên dùng <code>10^6</code> hoặc <code>-10^6</code> để tránh mất chữ số có nghĩa của máy.'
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
      title: '4. Kiểm tra nghiệm PT Lượng giác, Mũ, Lôgarit & Lãi kép',
      chapter: 'Chương I & VI',
      keys: ['Nhập VT − VP', 'SHIFT', 'CALC', 'SOLVE'],
      steps: [
        'Chuyển hết sang vế trái: nhập $(\\text{VT}) - (\\text{VP})$, rồi dùng <kbd>CALC</kbd> thử nghiệm (chú ý PT $\\log$ phải thử cả điều kiện xác định dương chặt).',
        'Với PT mũ, lôgarit và bài toán lãi kép $P(1+r)^x = A$: bấm <kbd>SHIFT</kbd> <kbd>CALC</kbd> (SOLVE) để tìm nhanh số kì $x$ (nếu hỏi vượt mốc thì làm tròn lên).',
        'Với họ nghiệm lượng giác $x = \\alpha + k\\pi$: thử với $k = 0$ và $k = 1$ để chắc chắn chu kì đúng (tránh nhầm $+k\\pi$ với $+k2\\pi$).',
        'Với bất phương trình mũ/log: thay giá trị thử nằm trong và ngoài khoảng đáp án để chốt nhanh chiều dấu.'
      ],
      tip: 'Luôn dùng phím <kbd>OPTN</kbd> kiểm tra đúng đơn vị độ/radian và kiểm tra lại ĐKXĐ biểu thức trong $\\log$ phải $> 0$.'
    }
  ];

  global.MATH11_DATA = MATH11_DATA;
  global.MATH11_DIAGNOSTIC = MATH11_DIAGNOSTIC;
  global.MATH11_CASIO_GUIDES = MATH11_CASIO_GUIDES;

  /* =========================================================
     BỘ 4 ĐỀ THI CHÍNH THỨC 90 PHÚT CHUẨN MA TRẬN BỘ GD&ĐT (2025)
     Mỗi đề: 12 MCQ (3,0đ) + 4 Đúng/Sai (4,0đ) + 6 TLN (3,0đ) = 22 câu · 10,0đ
     ========================================================= */
  var MATH11_EXAMS_90 = [
    {
      id: 'exam90_1',
      number: 'Đề số 1',
      title: 'Đề Thi Giữa Học Kỳ 1 (90 phút)',
      scope: 'Chương I (Lượng giác) · Chương II (Dãy số, CSC, CSN) · Bài 10–11 (Ch.IV)',
      minutes: 90,
      questions: [
        /* Phần I: 12 MCQ */
        { id: 'ex1_m1', chapterId: 'ch1', type: 'mcq', difficulty: 'Nhận biết', stem: 'Số đo góc $150^\\circ$ đổi sang đơn vị radian bằng:', options: ['$\\frac{3\\pi}{4}$', '$\\frac{5\\pi}{6}$', '$\\frac{2\\pi}{3}$', '$\\frac{7\\pi}{6}$'], answer: 1, hint: 'Nhân $150$ với $\\frac{\\pi}{180}$.', trap: 'Rút gọn phân số $\\frac{150}{180}$ cẩn thận.', explanation: '$150 \\cdot \\frac{\\pi}{180} = \\frac{5\\pi}{6}$. Chọn **B**.' },
        { id: 'ex1_m2', chapterId: 'ch1', type: 'mcq', difficulty: 'Nhận biết', stem: 'Khẳng định nào sau đây là **ĐÚNG** với mọi góc $a, b$?', options: ['$\\cos(a - b) = \\cos a\\cos b + \\sin a\\sin b$', '$\\cos(a - b) = \\cos a\\cos b - \\sin a\\sin b$', '$\\sin(a - b) = \\sin a\\cos b + \\cos a\\sin b$', '$\\cos(a + b) = \\cos a\\cos b + \\sin a\\sin b$'], answer: 0, hint: 'Nhớ mẹo: cos thì cos cos sin sin và đổi dấu.', trap: 'Không đổi dấu sai ở công thức $\\cos(a - b)$.', explanation: 'Theo công thức cộng: $\\cos(a - b) = \\cos a\\cos b + \\sin a\\sin b$. Chọn **A**.' },
        { id: 'ex1_m3', chapterId: 'ch1', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Tập giá trị của hàm số $y = 3\\sin x - 1$ là:', options: ['$[-3; 3]$', '$[-2; 4]$', '$[-4; 2]$', '$[-1; 3]$'], answer: 2, hint: 'Bắt đầu từ $-1 \\le \\sin x \\le 1$.', trap: 'Quên trừ $1$ ở cả hai đầu mút.', explanation: '$-1 \\le \\sin x \\le 1 \\Leftrightarrow -3 \\le 3\\sin x \\le 3 \\Leftrightarrow -4 \\le y \\le 2$. Chọn **C**.' },
        { id: 'ex1_m4', chapterId: 'ch1', type: 'mcq', difficulty: 'Nhận biết', stem: 'Chu kì tuần hoàn của hàm số $y = \\cos 2x$ là:', options: ['$2\\pi$', '$\\pi$', '$\\frac{\\pi}{2}$', '$4\\pi$'], answer: 1, hint: 'Dùng $T = \\frac{2\\pi}{|\\omega|}$.', trap: 'Đừng nhân đôi $2\\pi$ thành $4\\pi$.', explanation: '$T = \\frac{2\\pi}{2} = \\pi$. Chọn **B**.' },
        { id: 'ex1_m5', chapterId: 'ch1', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Tất cả các nghiệm của phương trình $\\sin x = 1$ là:', options: ['$x = \\frac{\\pi}{2} + k\\pi$', '$x = k\\pi$', '$x = -\\frac{\\pi}{2} + k2\\pi$', '$x = \\frac{\\pi}{2} + k2\\pi$'], answer: 3, hint: 'Trên đường tròn lượng giác, $\\sin x = 1$ tại duy nhất 1 điểm trên cùng.', trap: 'Điểm đặc biệt $1$ và $-1$ luôn cộng $k2\\pi$ (không phải $k\\pi$).', explanation: '$\\sin x = 1 \\Leftrightarrow x = \\frac{\\pi}{2} + k2\\pi$ ($k \\in \\mathbb{Z}$). Chọn **D**.' },
        { id: 'ex1_m6', chapterId: 'ch2', type: 'mcq', difficulty: 'Nhận biết', stem: 'Cho dãy số $(u_n)$ với $u_n = 2n + 1$. Số hạng thứ $5$ của dãy bằng:', options: ['$11$', '$10$', '$9$', '$12$'], answer: 0, hint: 'Thay $n = 5$.', trap: 'Không lấy $u_4 = 9$.', explanation: '$u_5 = 2\\cdot 5 + 1 = 11$. Chọn **A**.' },
        { id: 'ex1_m7', chapterId: 'ch2', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Cho cấp số cộng $(u_n)$ có $u_1 = -2$ và công sai $d = 3$. Giá trị $u_6$ bằng:', options: ['$16$', '$10$', '$13$', '$15$'], answer: 2, hint: 'Dùng $u_6 = u_1 + 5d$.', trap: 'Hệ số của $d$ là $5$, không phải $6$.', explanation: '$u_6 = -2 + 5\\cdot 3 = 13$. Chọn **C**.' },
        { id: 'ex1_m8', chapterId: 'ch2', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Cho cấp số nhân $(u_n)$ có $u_1 = 3$ và công bội $q = -2$. Giá trị $u_4$ bằng:', options: ['$24$', '$-24$', '$-48$', '$12$'], answer: 1, hint: 'Dùng $u_4 = u_1\\cdot q^3$.', trap: 'Lũy thừa bậc lẻ $(-2)^3 = -8$ giữ nguyên dấu âm.', explanation: '$u_4 = 3\\cdot (-2)^3 = 3\\cdot (-8) = -24$. Chọn **B**.' },
        { id: 'ex1_m9', chapterId: 'ch2', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Tổng $5$ số hạng đầu tiên của cấp số cộng có $u_1 = 1, d = 2$ bằng:', options: ['$15$', '$20$', '$30$', '$25$'], answer: 3, hint: 'Dãy là $1, 3, 5, 7, 9$.', trap: 'Đừng quên chia $2$ trong công thức $S_n = \\frac{n(u_1+u_n)}{2}$.', explanation: '$u_5 = 9 \\Rightarrow S_5 = \\frac{5(1 + 9)}{2} = 25$. Chọn **D**.' },
        { id: 'ex1_m10', chapterId: 'ch4', type: 'mcq', difficulty: 'Nhận biết', stem: 'Trong không gian, có bao nhiêu mặt phẳng đi qua $3$ điểm phân biệt không thẳng hàng?', options: ['$1$', '$0$', '$2$', 'Vô số'], answer: 0, hint: 'Tính chất thừa nhận cơ bản.', trap: 'Chỉ khi 3 điểm thẳng hàng mới có vô số mặt phẳng.', explanation: 'Qua 3 điểm không thẳng hàng xác định duy nhất $1$ mặt phẳng. Chọn **A**.' },
        { id: 'ex1_m11', chapterId: 'ch4', type: 'mcq', difficulty: 'Nhận biết', stem: 'Trong không gian, hai đường thẳng không có điểm chung thì:', options: ['Chắc chắn song song', 'Chắc chắn chéo nhau', 'Song song hoặc chéo nhau', 'Cắt nhau tại vô cực'], answer: 2, hint: 'Xét hai trường hợp đồng phẳng và không đồng phẳng.', trap: 'Hay quên trường hợp hai đường thẳng chéo nhau.', explanation: 'Nếu đồng phẳng thì song song; nếu không đồng phẳng thì chéo nhau. Chọn **C**.' },
        { id: 'ex1_m12', chapterId: 'ch4', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Cho hình chóp $S.ABCD$ đáy hình bình hành. Giao tuyến của $(SAD)$ và $(SBC)$ là đường thẳng:', options: ['Đi qua $S$ và song song $AB$', 'Đi qua $S$ và song song $AD$', 'Là đường thẳng $SO$', 'Là đường thẳng $BD$'], answer: 1, hint: '$S$ chung và $AD \\parallel BC$.', trap: 'Đừng nhầm với giao tuyến $(SAB)\\cap(SCD)$ song song $AB$.', explanation: 'Theo hệ quả định lí giao tuyến 3 mặt phẳng: giao tuyến đi qua $S$ và song song với $AD, BC$. Chọn **B**.' },
        /* Phần II: 4 Đúng/Sai (4,0đ) */
        {
          id: 'ex1_tf1', chapterId: 'ch1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Xét phương trình lượng giác $2\\cos x - 1 = 0$ trên đoạn $[0; 2\\pi]$. Xét tính đúng sai của các mệnh đề sau:',
          statements: [
            { label: 'a', text: 'Phương trình đã cho tương đương $\\cos x = \\frac{1}{2}$.', answer: true, explain: 'Chuyển vế và chia cho $2$.' },
            { label: 'b', text: '$x = \\frac{\\pi}{3}$ là một nghiệm của phương trình trên $[0; 2\\pi]$.', answer: true, explain: '$\\cos\\frac{\\pi}{3} = \\frac{1}{2}$.' },
            { label: 'c', text: 'Phương trình có đúng $2$ nghiệm trên đoạn $[0; 2\\pi]$.', answer: true, explain: 'Hai nghiệm là $x = \\frac{\\pi}{3}$ và $x = \\frac{5\\pi}{3}$.' },
            { label: 'd', text: 'Tổng tất cả các nghiệm trên đoạn $[0; 2\\pi]$ bằng $\\pi$.', answer: false, explain: 'Tổng hai nghiệm là $\\frac{\\pi}{3} + \\frac{5\\pi}{3} = 2\\pi$, không phải $\\pi$.' }
          ],
          trap: 'Đừng quên nghiệm đối xứng $x = -\\frac{\\pi}{3} + 2\\pi = \\frac{5\\pi}{3}$ thuộc $[0; 2\\pi]$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'ex1_tf2', chapterId: 'ch1', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Độ cao $h$ (mét) của một cabin vòng quay so với mặt đất tại thời điểm $t$ (giây) được cho bởi $h(t) = 15 - 12\\cos\\left(\\frac{\\pi}{15}t\\right)$ ($t \\ge 0$). Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Tại thời điểm $t = 0$, cabin ở vị trí thấp nhất cách mặt đất $3\\text{ m}$.', answer: true, explain: '$h(0) = 15 - 12\\cos 0 = 15 - 12 = 3\\text{ m}$.' },
            { label: 'b', text: 'Chu kì của một vòng quay đầy đủ là $T = 30$ giây.', answer: true, explain: '$T = \\frac{2\\pi}{\\pi/15} = 30$ giây.' },
            { label: 'c', text: 'Độ cao lớn nhất cabin đạt được là $27\\text{ m}$.', answer: true, explain: 'Khi $\\cos = -1$: $h_{\\max} = 15 + 12 = 27\\text{ m}$.' },
            { label: 'd', text: 'Thời điểm đầu tiên cabin đạt độ cao $15\\text{ m}$ là $t = 10$ giây.', answer: false, explain: '$h(t) = 15 \\Leftrightarrow \\cos\\left(\\frac{\\pi}{15}t\\right) = 0 \\Leftrightarrow \\frac{\\pi}{15}t = \\frac{\\pi}{2} \\Leftrightarrow t = 7{,}5$ giây.' }
          ],
          trap: 'Chú ý $h_{\\min} = 15 - 12 = 3$ và giải chính xác $\\cos = 0$ tại $\\frac{\\pi}{2}$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'ex1_tf3', chapterId: 'ch2', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Một rạp hát có $12$ hàng ghế xếp theo cấp số cộng: hàng đầu tiên có $16$ ghế, mỗi hàng sau nhiều hơn hàng ngay trước nó $3$ ghế. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Số ghế các hàng tạo thành cấp số cộng có $u_1 = 16, d = 3$.', answer: true, explain: 'Mỗi hàng sau tăng đều $3$ ghế.' },
            { label: 'b', text: 'Hàng ghế thứ $5$ có $28$ ghế.', answer: true, explain: '$u_5 = 16 + 4\\cdot 3 = 28$.' },
            { label: 'c', text: 'Hàng ghế cuối cùng (hàng thứ $12$) có $49$ ghế.', answer: true, explain: '$u_{12} = 16 + 11\\cdot 3 = 49$.' },
            { label: 'd', text: 'Tổng số ghế của cả rạp hát là $400$ ghế.', answer: false, explain: '$S_{12} = \\frac{12(16 + 49)}{2} = 6\\cdot 65 = 390$ ghế.' }
          ],
          trap: 'Kiểm tra kỹ $u_{12} = u_1 + 11d$ trước khi tính tổng $S_{12}$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'ex1_tf4', chapterId: 'ch4', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình bình hành tâm $O$. Gọi $M$ là trung điểm của cạnh $SC$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Giao tuyến của hai mặt phẳng $(SAC)$ và $(SBD)$ là đường thẳng $SO$.', answer: true, explain: '$S$ và $O = AC \\cap BD$ là hai điểm chung phân biệt.' },
            { label: 'b', text: 'Đường thẳng $AM$ nằm trong mặt phẳng $(SAC)$.', answer: true, explain: 'Vì $A \\in (SAC)$ và $M \\in SC \\subset (SAC)$.' },
            { label: 'c', text: 'Giao điểm $I$ của $AM$ và $(SBD)$ chính là giao điểm của $AM$ và $SO$.', answer: true, explain: 'Chọn mp phụ $(SAC) \\supset AM$, có $(SAC)\\cap(SBD) = SO$.' },
            { label: 'd', text: 'Hai đường thẳng $SA$ và $BC$ cắt nhau.', answer: false, explain: '$SA$ và $BC$ không đồng phẳng nên chúng **chéo nhau**.' }
          ],
          trap: 'Không bao giờ cho hai đường chéo nhau cắt nhau khi chưa có mặt phẳng chứa cả hai.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        /* Phần III: 6 Trả lời ngắn (3,0đ) */
        { id: 'ex1_s1', chapterId: 'ch1', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Cho $\\sin\\alpha = \\frac{3}{5}$ và $\\frac{\\pi}{2} < \\alpha < \\pi$. Tính giá trị $\\cos\\alpha$ (dạng số thập phân).', answer: -0.8, tolerance: 0.01, hint: 'Góc phần tư II nên $\\cos\\alpha < 0$.', trap: 'Rất hay quên dấu trừ khi khai căn $\\cos\\alpha = -\\sqrt{1 - \\sin^2\\alpha}$!', explanation: '$\\cos\\alpha = -\\sqrt{1 - \\frac{9}{25}} = -\\frac{4}{5} = -0{,}8$. Khi thi thật tô **-0,8**.' },
        { id: 'ex1_s2', chapterId: 'ch1', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Phương trình $\\sin 2x = \\frac{1}{2}$ có bao nhiêu nghiệm thuộc đoạn $[0; 2\\pi]$?', answer: 4, tolerance: 0.01, hint: 'Đặt $t = 2x \\in [0; 4\\pi]$ rồi đếm giao điểm của $y = \\sin t$ với $y = \\frac{1}{2}$.', trap: 'Mỗi chu kì $2\\pi$ có $2$ nghiệm nên $2$ chu kì $[0; 4\\pi]$ có $4$ nghiệm.', explanation: 'Trên $[0; 4\\pi]$, đường $y = \\frac{1}{2}$ cắt $y = \\sin t$ tại $4$ điểm phân biệt. Đáp số: **4**.' },
        { id: 'ex1_s3', chapterId: 'ch2', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Cho cấp số cộng $(u_n)$ thỏa $u_2 = 5$ và $u_5 = 14$. Tính tổng $10$ số hạng đầu $S_{10}$.', answer: 155, tolerance: 0.01, hint: 'Tìm $d = \\frac{u_5 - u_2}{3} = 3$, suy ra $u_1 = 2$.', trap: 'Tính đúng $u_1 = u_2 - d = 2$ trước khi tính $S_{10}$.', explanation: '$d = 3, u_1 = 2, u_{10} = 2 + 9\\cdot 3 = 29 \\Rightarrow S_{10} = \\frac{10(2 + 29)}{2} = 155$. Đáp số: **155**.' },
        { id: 'ex1_s4', chapterId: 'ch2', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Hằng ngày An bỏ ống heo tiết kiệm theo cấp số cộng: ngày đầu bỏ $10$ nghìn đồng, mỗi ngày sau tăng thêm $2$ nghìn đồng. Hỏi tổng số tiền An tiết kiệm sau $15$ ngày là bao nhiêu nghìn đồng?', answer: 360, tolerance: 0.01, hint: '$u_1 = 10, d = 2, n = 15$.', trap: 'Tính $u_{15} = 10 + 14\\cdot 2 = 38$, không phải $10 + 15\\cdot 2$.', explanation: '$S_{15} = \\frac{15(10 + 38)}{2} = 15\\cdot 24 = 360$ nghìn đồng. Đáp số: **360**.' },
        { id: 'ex1_s5', chapterId: 'ch4', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Trong $\\triangle SAB$, lấy trung điểm $M$ của $SA$ và điểm $N$ trên $SB$ sao cho $\\frac{SN}{SB} = \\frac{1}{3}$. Gọi $I = MN \\cap AB$. Tính tỉ số $\\frac{IA}{IB}$ (dạng số thập phân).', answer: 0.5, tolerance: 0.01, hint: 'Áp dụng Menelaus: $\\frac{MS}{MA}\\cdot\\frac{IA}{IB}\\cdot\\frac{NB}{NS} = 1$.', trap: 'Nhớ $\\frac{NB}{NS} = 2$, không phải $\\frac{1}{2}$.', explanation: '$1 \\cdot \\frac{IA}{IB} \\cdot 2 = 1 \\Rightarrow \\frac{IA}{IB} = \\frac{1}{2} = 0{,}5$. Khi thi thật tô **0,5**.' },
        { id: 'ex1_s6', chapterId: 'ch4', type: 'short_answer', difficulty: 'Vận dụng cao', stem: 'Cho hình chóp $S.ABCD$ đáy hình bình hành tâm $O$, $M$ trung điểm $SC$. Gọi $I = AM \\cap (SBD)$. Tính tỉ số $\\frac{SI}{SO}$ (làm tròn $2$ chữ số thập phân).', answer: 0.67, tolerance: 0.01, hint: 'Trong $\\triangle SAC$, $SO$ và $AM$ là hai đường trung tuyến nên $I$ là trọng tâm!', trap: 'Tính từ đỉnh $S$: $\\frac{SI}{SO} = \\frac{2}{3}$, không phải $\\frac{1}{3}$.', explanation: 'Vì $I$ là trọng tâm $\\triangle SAC$ nên $\\frac{SI}{SO} = \\frac{2}{3} \\approx 0{,}67$. Khi thi thật tô **0,67**.' }
      ]
    },
    {
      id: 'exam90_2',
      number: 'Đề số 2',
      title: 'Đề Thi Cuối Học Kỳ 1 (90 phút)',
      scope: 'Toàn bộ Tập 1: Chương I → Chương V (Bài 1 → Bài 17)',
      minutes: 90,
      questions: [
        /* Phần I: 12 MCQ */
        { id: 'ex2_m1', chapterId: 'ch1', type: 'mcq', difficulty: 'Nhận biết', stem: 'Công thức nhân đôi nào sau đây là **ĐÚNG**?', options: ['$\\cos 2a = 2\\sin^2 a - 1$', '$\\cos 2a = 1 + 2\\sin^2 a$', '$\\cos 2a = 1 - 2\\sin^2 a$', '$\\cos 2a = \\sin^2 a - \\cos^2 a$'], answer: 2, hint: 'Nhớ $\\cos 2a = \\cos^2 a - \\sin^2 a$ và thay $\\cos^2 a = 1 - \\sin^2 a$.', trap: 'Chú ý dấu trừ đứng trước $2\\sin^2 a$.', explanation: '$\\cos 2a = 1 - 2\\sin^2 a$. Chọn **C**.' },
        { id: 'ex2_m2', chapterId: 'ch1', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Nghiệm của phương trình $\\tan x = 1$ là:', options: ['$x = \\frac{\\pi}{4} + k2\\pi$', '$x = \\frac{\\pi}{4} + k\\pi$', '$x = -\\frac{\\pi}{4} + k\\pi$', '$x = \\frac{\\pi}{2} + k\\pi$'], answer: 1, hint: 'Hàm $\\tan x$ có chu kì $\\pi$.', trap: 'Họ nghiệm của $\\tan, \\cot$ luôn cộng $k\\pi$, không phải $k2\\pi$.', explanation: '$\\tan x = 1 \\Leftrightarrow x = \\frac{\\pi}{4} + k\\pi$ ($k \\in \\mathbb{Z}$). Chọn **B**.' },
        { id: 'ex2_m3', chapterId: 'ch2', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Cho cấp số nhân $(u_n)$ có các số hạng dương, $u_1 = 2$ và $u_3 = 18$. Công bội $q$ bằng:', options: ['$3$', '$9$', '$-3$', '$6$'], answer: 0, hint: '$u_3 = u_1\\cdot q^2$.', trap: 'Đề cho các số hạng dương nên loại $q = -3$.', explanation: '$q^2 = \\frac{18}{2} = 9 \\Rightarrow q = 3$ (do $q > 0$). Chọn **A**.' },
        { id: 'ex2_m4', chapterId: 'ch2', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Dãy số $(u_n)$ với $u_n = \\frac{1}{2^n}$ ($n \\ge 1$) có tính chất:', options: ['Tăng và không bị chặn', 'Tăng và bị chặn trên', 'Giảm và không bị chặn', 'Giảm và bị chặn'], answer: 3, hint: 'Ta luôn có $0 < \\frac{1}{2^n} \\le \\frac{1}{2}$.', trap: 'Phân số có mẫu tăng dần thì dãy giảm.', explanation: 'Với mọi $n \\ge 1$, $u_{n+1} < u_n$ và $0 < u_n \\le \\frac{1}{2}$ nên dãy giảm và bị chặn. Chọn **D**.' },
        { id: 'ex2_m5', chapterId: 'ch3', type: 'mcq', difficulty: 'Nhận biết', stem: 'Giá trị đại diện của nhóm số liệu $[20; 30)$ là:', options: ['$10$', '$25$', '$20$', '$30$'], answer: 1, hint: 'Lấy trung bình cộng hai đầu mút.', trap: 'Đừng nhầm với độ dài nhóm $h = 10$.', explanation: '$x_i = \\frac{20 + 30}{2} = 25$. Chọn **B**.' },
        { id: 'ex2_m6', chapterId: 'ch3', type: 'mcq', difficulty: 'Nhận biết', stem: 'Khi tính mốt $M_o$ của mẫu số liệu ghép nhóm, nếu nhóm **đầu tiên** có tần số lớn nhất thì ta quy ước:', options: ['$n_0 = 0$', '$n_0 = 1$', '$n_0 = n_1$', 'Không có mốt'], answer: 0, hint: 'Không có nhóm nào đứng trước nhóm 1.', trap: 'Đừng bỏ qua quy ước $n_0 = 0$.', explanation: 'Theo SGK Toán 11 KNTT, quy ước $n_0 = 0$ khi nhóm đầu tiên chứa mốt. Chọn **A**.' },
        { id: 'ex2_m7', chapterId: 'ch4', type: 'mcq', difficulty: 'Nhận biết', stem: 'Đường thẳng $d$ song song với mặt phẳng $(\\alpha)$ khi:', options: ['$d$ cắt $(\\alpha)$ tại $1$ điểm', '$d \\subset (\\alpha)$', '$d \\not\\subset (\\alpha)$ và $d \\parallel d\' \\subset (\\alpha)$', '$d$ không cắt đường $a \\subset (\\alpha)$'], answer: 2, hint: 'Nhớ đủ 3 điều kiện dấu hiệu nhận biết $d \\parallel (\\alpha)$.', trap: 'Hay quên điều kiện $d \\not\\subset (\\alpha)$.', explanation: 'Nếu $d \\not\\subset (\\alpha)$ và $d \\parallel d\' \\subset (\\alpha)$ thì $d \\parallel (\\alpha)$. Chọn **C**.' },
        { id: 'ex2_m8', chapterId: 'ch4', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Điều kiện đủ để hai mặt phẳng phân biệt $(P)$ và $(Q)$ song song với nhau là:', options: ['$(P)$ chứa $1$ đường song song $(Q)$', '$(P)$ chứa $2$ đường song song cùng song song $(Q)$', 'Mọi đường trong $(P)$ song song với $1$ đường trong $(Q)$', '$(P)$ chứa $2$ đường thẳng cắt nhau cùng song song $(Q)$'], answer: 3, hint: 'Hai đường thẳng phải cắt nhau.', trap: 'Hai đường song song cùng song song $(Q)$ là chưa đủ.', explanation: 'Theo định lí dấu hiệu nhận biết $(P) \\parallel (Q)$. Chọn **D**.' },
        { id: 'ex2_m9', chapterId: 'ch4', type: 'mcq', difficulty: 'Nhận biết', stem: 'Qua phép chiếu song song, hình biểu diễn chuẩn của một **hình vuông** trong không gian nói chung là:', options: ['Hình vuông', 'Hình bình hành', 'Hình thang cân', 'Hình tròn'], answer: 1, hint: 'Phép chiếu song song bảo toàn song song nhưng không bảo toàn góc vuông.', trap: 'Không nhất thiết vẽ thành hình vuông.', explanation: 'Hình vuông chiếu song song nói chung thành hình bình hành. Chọn **B**.' },
        { id: 'ex2_m10', chapterId: 'ch5', type: 'mcq', difficulty: 'Nhận biết', stem: 'Giá trị của $\\lim\\frac{4n^2 - 1}{2n^2 + 3}$ bằng:', options: ['$2$', '$0$', '$-\\frac{1}{3}$', '$+\\infty$'], answer: 0, hint: 'Bậc tử bằng bậc mẫu ($n^2$).', trap: 'Lấy tỉ số hệ số cao nhất, bỏ qua hằng số.', explanation: '$\\lim\\frac{4 - 1/n^2}{2 + 3/n^2} = \\frac{4}{2} = 2$. Chọn **A**.' },
        { id: 'ex2_m11', chapterId: 'ch5', type: 'mcq', difficulty: 'Nhận biết', stem: 'Giá trị của $\\lim\\left(\\frac{3}{4}\\right)^n$ bằng:', options: ['$+\\infty$', '$0$', '$1$', '$\\frac{3}{4}$'], answer: 1, hint: 'Kiểm tra $|q| = \\frac{3}{4} < 1$.', trap: 'Giới hạn của $q^n$ với $|q| < 1$ luôn bằng $0$.', explanation: 'Vì $\\left|\\frac{3}{4}\\right| < 1$ nên $\\lim\\left(\\frac{3}{4}\\right)^n = 0$. Chọn **B**.' },
        { id: 'ex2_m12', chapterId: 'ch5', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Giá trị của $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$ bằng:', options: ['$0$', '$3$', '$6$', '$9$'], answer: 2, hint: 'Phân tích $x^2 - 9 = (x - 3)(x + 3)$.', trap: 'Khử nhân tử chung $(x - 3)$ trước khi thay $x = 3$.', explanation: '$\\lim_{x\\to 3}(x + 3) = 6$. Chọn **C**.' },
        /* Phần II: 4 Đúng/Sai (4,0đ) */
        {
          id: 'ex2_tf1', chapterId: 'ch3', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Khảo sát thời gian tự học mỗi ngày (giờ) của $40$ học sinh lớp 11 thu được bảng tần số ghép nhóm sau. Xét tính đúng sai:',
          tableHtml: '<table class="stats-table"><thead><tr><th>Thời gian (giờ)</th><th>$[0; 2)$</th><th>$[2; 4)$</th><th>$[4; 6)$</th><th>$[6; 8)$</th><th>$[8; 10)$</th></tr></thead><tbody><tr><td class="row-head">Số học sinh</td><td>$4$</td><td>$6$</td><td>$12$</td><td>$10$</td><td>$8$</td></tr></tbody></table>',
          statements: [
            { label: 'a', text: 'Cỡ mẫu là $n = 40$ và giá trị đại diện các nhóm lần lượt là $1, 3, 5, 7, 9$.', answer: true, explain: '$4 + 6 + 12 + 10 + 8 = 40$.' },
            { label: 'b', text: 'Số trung bình cộng $\\bar{x} = 5{,}6$ giờ.', answer: true, explain: '$\\bar{x} = \\frac{4\\cdot 1 + 6\\cdot 3 + 12\\cdot 5 + 10\\cdot 7 + 8\\cdot 9}{40} = \\frac{224}{40} = 5{,}6$.' },
            { label: 'c', text: 'Tứ phân vị thứ nhất $Q_1 = 4$ và thứ ba $Q_3 = 7{,}6$.', answer: true, explain: '$n/4 = 10 \\Rightarrow Q_1 = 2 + \\frac{10-4}{6}\\cdot 2 = 4$; $3n/4 = 30 \\Rightarrow Q_3 = 6 + \\frac{30-22}{10}\\cdot 2 = 7{,}6$.' },
            { label: 'd', text: 'Mốt của mẫu số liệu bằng $M_o = 5{,}2$.', answer: false, explain: 'Nhóm mốt $[4; 6)$: $M_o = 4 + \\frac{12 - 6}{(12 - 6) + (12 - 10)}\\cdot 2 = 4 + \\frac{6}{8}\\cdot 2 = 5{,}5$.' }
          ],
          trap: 'Nhớ tần số tích lũy $C$ chỉ cộng các nhóm đứng **trước** nhóm chứa tứ phân vị.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai ($M_o = 5{,}5$).'
        },
        {
          id: 'ex2_tf2', chapterId: 'ch4', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $6$. Mặt phẳng $(\\alpha) \\parallel (ABCD)$ cắt cạnh $SA$ tại $M$ sao cho $\\frac{SM}{SA} = \\frac{1}{3}$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Thiết diện tạo bởi $(\\alpha)$ và hình chóp là một hình vuông.', answer: true, explain: 'Các giao tuyến song song với từng cạnh đáy tương ứng.' },
            { label: 'b', text: 'Độ dài mỗi cạnh của thiết diện bằng $2$.', answer: true, explain: 'Theo định lí Thalès: $a_{\\text{td}} = \\frac{1}{3}\\cdot 6 = 2$.' },
            { label: 'c', text: 'Diện tích thiết diện bằng $12$.', answer: false, explain: 'Diện tích tỉ lệ với $k^2 = \\frac{1}{9}$: $S_{\\text{td}} = \\frac{1}{9}\\cdot 36 = 4$ (không phải $\\frac{1}{3}\\cdot 36$).' },
            { label: 'd', text: 'Tỉ số chu vi thiết diện và chu vi đáy bằng $\\frac{1}{3}$.', answer: true, explain: 'Chu vi tỉ lệ bậc nhất theo đúng tỉ số $k = \\frac{1}{3}$.' }
          ],
          trap: 'Chu vi tỉ lệ với $k$, còn **diện tích** phải tỉ lệ với $k^2$!',
          explanation: 'Kết quả: a Đúng, b Đúng, c Sai, d Đúng.'
        },
        {
          id: 'ex2_tf3', chapterId: 'ch2', type: 'true_false', difficulty: 'Vận dụng cao',
          stem: 'Cho hình vuông $C_1$ có cạnh $a_1 = 4$. Nối các trung điểm của $C_1$ ta được hình vuông $C_2$, lặp lại vô hạn để có dãy $C_1, C_2, C_3, \\dots$ Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Diện tích hình vuông đầu tiên là $S_1 = 16$.', answer: true, explain: '$S_1 = 4^2 = 16$.' },
            { label: 'b', text: 'Diện tích hình vuông thứ hai là $S_2 = 8$.', answer: true, explain: 'Cạnh $a_2 = 2\\sqrt{2} \\Rightarrow S_2 = 8$.' },
            { label: 'c', text: 'Dãy diện tích $(S_n)$ là một cấp số nhân lùi vô hạn có $q = \\frac{1}{2}$.', answer: true, explain: 'Mỗi bước diện tích giảm đúng một nửa.' },
            { label: 'd', text: 'Tổng diện tích tất cả các hình vuông bằng $24$.', answer: false, explain: '$S = \\frac{S_1}{1 - q} = \\frac{16}{1 - 1/2} = 32$, không phải $24$.' }
          ],
          trap: 'Đừng quên chia cho $(1 - q) = \\frac{1}{2}$ (nhân đôi lên $32$).',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'ex2_tf4', chapterId: 'ch5', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hàm số $f(x) = \\begin{cases} \\frac{x^2 - 4}{x - 2} & \\text{khi } x \\neq 2 \\\\ 2m & \\text{khi } x = 2 \\end{cases}$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Giá trị của hàm số tại $x = 2$ là $f(2) = 2m$.', answer: true, explain: 'Thay $x = 2$ vào nhánh thứ hai.' },
            { label: 'b', text: 'Giới hạn $\\lim_{x \\to 2} f(x) = 4$.', answer: true, explain: '$\\lim_{x\\to 2}(x + 2) = 4$.' },
            { label: 'c', text: 'Hàm số liên tục tại $x = 2$ khi $m = 2$.', answer: true, explain: '$2m = 4 \\Leftrightarrow m = 2$.' },
            { label: 'd', text: 'Với $m = 0$, hàm số bị gián đoạn tại $x = 5$.', answer: false, explain: 'Tại $x = 5 \\neq 2$, hàm phân thức có mẫu khác $0$ nên luôn liên tục.' }
          ],
          trap: 'Tham số $m$ chỉ ảnh hưởng tính liên tục tại điểm chuyển nhánh $x = 2$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        /* Phần III: 6 Trả lời ngắn (3,0đ) */
        { id: 'ex2_s1', chapterId: 'ch1', type: 'short_answer', difficulty: 'Thông hiểu', stem: 'Tìm giá trị lớn nhất của hàm số $y = 2\\sin x + 5$ trên $\\mathbb{R}$.', answer: 7, tolerance: 0.01, hint: '$\\sin x \\le 1$.', trap: 'Đừng quên cộng thêm $5$.', explanation: '$y_{\\max} = 2\\cdot 1 + 5 = 7$. Đáp số: **7**.' },
        { id: 'ex2_s2', chapterId: 'ch5', type: 'short_answer', difficulty: 'Thông hiểu', stem: 'Tính tổng cấp số nhân lùi vô hạn $S = 5 + \\frac{5}{2} + \\frac{5}{4} + \\frac{5}{8} + \\cdots$.', answer: 10, tolerance: 0.01, hint: '$S = \\frac{u_1}{1 - q}$ với $u_1 = 5, q = \\frac{1}{2}$.', trap: 'Đừng dừng lại ở $5 + 2{,}5 + 1{,}25$.', explanation: '$S = \\frac{5}{1 - 1/2} = 10$. Đáp số: **10**.' },
        {
          id: 'ex2_s3', chapterId: 'ch3', type: 'short_answer', difficulty: 'Vận dụng',
          stem: 'Tính trung vị $M_e$ của mẫu số liệu ghép nhóm sau:',
          tableHtml: '<table class="stats-table"><thead><tr><th>Nhóm</th><th>$[0; 10)$</th><th>$[10; 20)$</th><th>$[20; 30)$</th></tr></thead><tbody><tr><td class="row-head">Tần số</td><td>$4$</td><td>$10$</td><td>$6$</td></tr></tbody></table>',
          answer: 16, tolerance: 0.01, hint: '$n = 20 \\Rightarrow \\frac{n}{2} = 10$, nhóm $[10; 20)$ có $C = 4, n_m = 10$.', trap: 'Cộng $C = 4$ (không cộng $10$!).', explanation: '$M_e = 10 + \\frac{10 - 4}{10}\\cdot 10 = 16$. Đáp số: **16**.'
        },
        { id: 'ex2_s4', chapterId: 'ch4', type: 'short_answer', difficulty: 'Thông hiểu', stem: 'Ba mặt phẳng đôi một song song chắn trên cát tuyến $d_1$ các đoạn $AB = 2, BC = 6$, và trên cát tuyến $d_2$ đoạn $A\'B\' = 3$. Tính độ dài $B\'C\'$.', answer: 9, tolerance: 0.01, hint: 'Thalès trong không gian: $\\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'}$.', trap: 'Ghép đúng đoạn tương ứng giữa cùng hai mặt phẳng.', explanation: '$B\'C\' = 6\\cdot \\frac{3}{2} = 9$. Đáp số: **9**.' },
        { id: 'ex2_s5', chapterId: 'ch5', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Tính giới hạn $\\lim_{x \\to -\\infty} \\frac{\\sqrt{9x^2 + 2x}}{2x + 1}$ (dạng số thập phân).', answer: -1.5, tolerance: 0.01, hint: 'Khi $x \\to -\\infty$, $\\sqrt{x^2} = -x$.', trap: 'Đáp án là **âm** $-1{,}5$, không phải $+1{,}5$!', explanation: '$\\frac{-x\\sqrt{9 + 2/x}}{x(2 + 1/x)} \\to -\\frac{3}{2} = -1{,}5$. Khi thi thật tô **-1,5**.' },
        { id: 'ex2_s6', chapterId: 'ch5', type: 'short_answer', difficulty: 'Vận dụng cao', stem: 'Tìm tham số $m$ để hàm số $f(x) = \\begin{cases} \\frac{\\sqrt{x + 3} - 2}{x - 1} & \\text{khi } x > 1 \\\\ m - \\frac{3}{4} & \\text{khi } x \\le 1 \\end{cases}$ liên tục tại $x = 1$.', answer: 1, tolerance: 0.01, hint: 'Liên hợp tìm $\\lim_{x\\to 1^+} f(x) = \\frac{1}{4}$.', trap: 'Cộng $\\frac{3}{4}$ vào $\\frac{1}{4}$ cẩn thận.', explanation: '$\\lim_{x\\to 1^+}\\frac{1}{\\sqrt{x+3}+2} = \\frac{1}{4}$. Cho $m - \\frac{3}{4} = \\frac{1}{4} \\Leftrightarrow m = 1$. Đáp số: **1**.' }
      ]
    },
    {
      id: 'exam90_3',
      number: 'Đề số 3',
      title: 'Đề Thi Giữa Học Kỳ 2 (90 phút)',
      scope: 'Chương VI (Mũ & Lôgarit) · Chương VII Bài 22–25 (Vuông góc & Nhị diện)',
      minutes: 90,
      questions: [
        /* Phần I: 12 MCQ */
        { id: 'ex3_m1', chapterId: 'ch6', type: 'mcq', difficulty: 'Nhận biết', stem: 'Với $a > 0$, biểu thức $a^{\\frac{1}{2}}\\cdot a^{\\frac{1}{3}}$ bằng:', options: ['$a^{\\frac{5}{6}}$', '$a^{\\frac{1}{6}}$', '$a^{\\frac{2}{5}}$', '$a^{\\frac{1}{5}}$'], answer: 0, hint: 'Cộng hai số mũ cùng cơ số.', trap: 'Không nhân hai số mũ.', explanation: '$a^{\\frac{1}{2}+\\frac{1}{3}} = a^{\\frac{5}{6}}$. Chọn **A**.' },
        { id: 'ex3_m2', chapterId: 'ch6', type: 'mcq', difficulty: 'Nhận biết', stem: 'Giá trị của $\\log_3 27$ bằng:', options: ['$9$', '$3$', '$4$', '$2$'], answer: 1, hint: '$27 = 3^3$.', trap: 'Không lấy $27/3 = 9$.', explanation: '$\\log_3(3^3) = 3$. Chọn **B**.' },
        { id: 'ex3_m3', chapterId: 'ch6', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Tập xác định của hàm số $y = \\log_2(x - 5)$ là:', options: ['$[5; +\\infty)$', '$\\mathbb{R} \\setminus \\{5\\}$', '$(5; +\\infty)$', '$(-\\infty; 5)$'], answer: 2, hint: 'Biểu thức dưới dấu $\\log$ phải dương chặt.', trap: 'Không lấy dấu ngoặc vuông $[5; +\\infty)$.', explanation: '$x - 5 > 0 \\Leftrightarrow x > 5$. Chọn **C**.' },
        { id: 'ex3_m4', chapterId: 'ch6', type: 'mcq', difficulty: 'Nhận biết', stem: 'Hàm số nào sau đây **nghịch biến** trên $\\mathbb{R}$?', options: ['$y = 2^x$', '$y = e^x$', '$y = (1{,}5)^x$', '$y = (0{,}8)^x$'], answer: 3, hint: 'Kiểm tra cơ số $0 < a < 1$.', trap: 'Chỉ cơ số nhỏ hơn $1$ mới nghịch biến.', explanation: 'Vì $0 < 0{,}8 < 1$ nên $y = (0{,}8)^x$ nghịch biến trên $\\mathbb{R}$. Chọn **D**.' },
        { id: 'ex3_m5', chapterId: 'ch6', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Nghiệm của phương trình $3^{x+1} = 27$ là:', options: ['$x = 2$', '$x = 3$', '$x = 4$', '$x = 1$'], answer: 0, hint: 'Viết $27 = 3^3$.', trap: 'Đừng quên trừ $1$ khi chuyển vế.', explanation: '$x + 1 = 3 \\Leftrightarrow x = 2$. Chọn **A**.' },
        { id: 'ex3_m6', chapterId: 'ch6', type: 'mcq', difficulty: 'Nhận biết', stem: 'Đường tiệm cận ngang của đồ thị hàm số $y = 2^x$ là:', options: ['$x = 0$', '$y = 0$', '$y = 1$', '$x = 1$'], answer: 1, hint: 'Khi $x \\to -\\infty$, $2^x \\to 0$.', trap: 'Đừng nhầm với tiệm cận đứng $x = 0$ của $y = \\log_2 x$.', explanation: 'Hàm mũ $y = a^x$ nhận trục $Ox$ ($y = 0$) làm tiệm cận ngang. Chọn **B**.' },
        { id: 'ex3_m7', chapterId: 'ch7', type: 'mcq', difficulty: 'Nhận biết', stem: 'Góc giữa hai đường thẳng bất kì trong không gian luôn thuộc đoạn:', options: ['$[0^\\circ; 180^\\circ]$', '$(0^\\circ; 90^\\circ)$', '$[0^\\circ; 90^\\circ]$', '$[0^\\circ; 360^\\circ]$'], answer: 2, hint: 'Góc hai đường không bao giờ tù.', trap: 'Chỉ góc nhị diện mới có thể tới $180^\\circ$.', explanation: '$0^\\circ \\le (a, b) \\le 90^\\circ$. Chọn **C**.' },
        { id: 'ex3_m8', chapterId: 'ch7', type: 'mcq', difficulty: 'Nhận biết', stem: 'Đường thẳng $d$ vuông góc với mặt phẳng $(\\alpha)$ nếu $d$ vuông góc với:', options: ['Một đường bất kì trong $(\\alpha)$', 'Hai đường song song trong $(\\alpha)$', 'Ba đường song song trong $(\\alpha)$', 'Hai đường cắt nhau trong $(\\alpha)$'], answer: 3, hint: 'Định lí dấu hiệu $d \\perp (\\alpha)$.', trap: 'Hai đường phải cắt nhau.', explanation: 'Cần $d$ vuông góc với 2 đường thẳng **cắt nhau** nằm trong $(\\alpha)$. Chọn **D**.' },
        { id: 'ex3_m9', chapterId: 'ch7', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Trong hình lập phương $ABCD.A\'B\'C\'D\'$, góc giữa hai đường thẳng $AB$ và $C\'D\'$ bằng:', options: ['$0^\\circ$', '$45^\\circ$', '$60^\\circ$', '$90^\\circ$'], answer: 0, hint: 'Hai cạnh $AB$ và $C\'D\'$ song song nhau.', trap: 'Hai đường song song có góc bằng $0^\\circ$.', explanation: 'Vì $AB \\parallel C\'D\'$ nên $(AB, C\'D\') = 0^\\circ$. Chọn **A**.' },
        { id: 'ex3_m10', chapterId: 'ch7', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông và $SA \\perp (ABCD)$. Đường thẳng $CD$ vuông góc với mặt phẳng nào?', options: ['$(SAB)$', '$(SAD)$', '$(SBC)$', '$(SAC)$'], answer: 1, hint: '$CD \\perp AD$ và $CD \\perp SA$.', trap: 'Tìm mặt phẳng chứa 2 đường cắt nhau cùng vuông góc $CD$.', explanation: 'Vì $CD \\perp AD, CD \\perp SA \\Rightarrow CD \\perp (SAD)$. Chọn **B**.' },
        { id: 'ex3_m11', chapterId: 'ch7', type: 'mcq', difficulty: 'Nhận biết', stem: 'Số đo của góc nhị diện $[P, d, Q]$ luôn nằm trong đoạn:', options: ['$[0^\\circ; 90^\\circ]$', '$(0^\\circ; 180^\\circ)$', '$[0^\\circ; 180^\\circ]$', '$[90^\\circ; 180^\\circ]$'], answer: 2, hint: 'Góc phẳng nhị diện có thể nhọn, vuông hoặc tù.', trap: 'Phân biệt với góc giữa 2 mặt phẳng $[0^\\circ; 90^\\circ]$.', explanation: '$0^\\circ \\le [P, d, Q] \\le 180^\\circ$. Chọn **C**.' },
        { id: 'ex3_m12', chapterId: 'ch7', type: 'mcq', difficulty: 'Nhận biết', stem: 'Trong một hình chóp đều, chân đường cao hạ từ đỉnh trùng với:', options: ['Một đỉnh của đáy', 'Trung điểm một cạnh đáy', 'Điểm bất kì trên cạnh bên', 'Tâm của đa giác đáy'], answer: 3, hint: 'Các cạnh bên của hình chóp đều bằng nhau.', trap: 'Trùng tâm đường tròn ngoại tiếp (tâm đáy).', explanation: 'Hình chóp đều luôn có chân đường cao trùng tâm đáy $O$. Chọn **D**.' },
        /* Phần II: 4 Đúng/Sai (4,0đ) */
        {
          id: 'ex3_tf1', chapterId: 'ch6', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Xét bất phương trình $\\log_{0,5}(x - 1) > -2$. Các khẳng định sau đúng hay sai?',
          statements: [
            { label: 'a', text: 'Điều kiện xác định là $x > 1$.', answer: true, explain: '$x - 1 > 0 \\Leftrightarrow x > 1$.' },
            { label: 'b', text: 'Khi mũ hóa với cơ số $0{,}5$, bất phương trình trở thành $x - 1 < (0{,}5)^{-2} = 4$.', answer: true, explain: 'Cơ số $0{,}5 \\in (0; 1)$ nên đổi chiều $>$ thành $<$.' },
            { label: 'c', text: 'Bất phương trình có đúng $3$ nghiệm nguyên ($2, 3, 4$).', answer: true, explain: 'Kết hợp được $1 < x < 5 \\Rightarrow x \\in \\{2; 3; 4\\}$.' },
            { label: 'd', text: 'Tập nghiệm của bất phương trình là $(-\\infty; 5)$.', answer: false, explain: 'Thiếu chặn dưới ĐKXĐ $x > 1$; đúng là $(1; 5)$.' }
          ],
          trap: 'BPT lôgarit cơ số $0 < a < 1$ luôn có **hai đầu**: $0 < f(x) < a^b$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'ex3_tf2', chapterId: 'ch6', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Xét các công thức lôgarit trong Vật lí & Hóa học: $\\text{pH} = -\\log[\\text{H}^+]$ và $L = 10\\log\\frac{I}{I_0}$ (dB, với $I_0 = 10^{-12}\\text{ W/m}^2$). Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Dung dịch có $[\\text{H}^+] = 10^{-3}\\text{ mol/L}$ thì có $\\text{pH} = 3$.', answer: true, explain: '$-\\log(10^{-3}) = 3$.' },
            { label: 'b', text: 'Âm có cường độ $I = 10^{-5}\\text{ W/m}^2$ có mức cường độ âm $L = 70\\text{ dB}$.', answer: true, explain: '$L = 10\\log(10^7) = 70\\text{ dB}$.' },
            { label: 'c', text: 'Khi $L$ tăng thêm $10\\text{ dB}$ thì cường độ âm $I$ tăng gấp $10$ lần.', answer: true, explain: '$10\\log(I_2/I_1) = 10 \\Rightarrow I_2/I_1 = 10$.' },
            { label: 'd', text: 'Dung dịch có $\\text{pH} = 2$ có nồng độ $[\\text{H}^+]$ gấp $2$ lần dung dịch có $\\text{pH} = 4$.', answer: false, explain: 'Thang pH là lôgarit cơ số $10$, nên gấp $10^{4-2} = 100$ lần.' }
          ],
          trap: 'Độ lệch $k$ đơn vị trên thang pH tương ứng tỉ lệ $10^k$ lần.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'ex3_tf3', chapterId: 'ch7', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $a$, $SA \\perp (ABCD)$ và $SA = a$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: '$BC \\perp (SAB)$.', answer: true, explain: '$BC \\perp AB$ và $BC \\perp SA$.' },
            { label: 'b', text: 'Góc giữa $SB$ và mặt đáy $(ABCD)$ bằng $45^\\circ$.', answer: true, explain: '$\\tan\\widehat{SBA} = \\frac{SA}{AB} = 1 \\Rightarrow 45^\\circ$.' },
            { label: 'c', text: 'Góc phẳng nhị diện $[S, BC, A]$ bằng $\\widehat{SBA} = 45^\\circ$.', answer: true, explain: '$AB \\perp BC$ và $SB \\perp BC$ (vì $BC \\perp (SAB)$).' },
            { label: 'd', text: 'Góc giữa $SC$ và mặt đáy $(ABCD)$ cũng bằng $45^\\circ$.', answer: false, explain: '$\\tan\\widehat{SCA} = \\frac{SA}{AC} = \\frac{a}{a\\sqrt{2}} = \\frac{\\sqrt{2}}{2} \\neq 1$.' }
          ],
          trap: 'Hình chiếu của $SC$ là đường chéo $AC = a\\sqrt{2}$, không phải cạnh $a$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'ex3_tf4', chapterId: 'ch7', type: 'true_false', difficulty: 'Vận dụng cao',
          stem: 'Cho lăng trụ tam giác đều $ABC.A\'B\'C\'$ có cạnh đáy bằng $a$ và cạnh bên $AA\' = \\frac{a\\sqrt{3}}{2}$. Gọi $M$ là trung điểm $BC$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Đường thẳng $AA\'$ vuông góc với mặt phẳng đáy $(ABC)$.', answer: true, explain: 'Tính chất lăng trụ đều (lăng trụ đứng).' },
            { label: 'b', text: 'Độ dài đường cao $AM$ của tam giác đều $ABC$ bằng $\\frac{a\\sqrt{3}}{2}$.', answer: true, explain: 'Công thức đường cao tam giác đều cạnh $a$.' },
            { label: 'c', text: 'Góc phẳng nhị diện $[A\', BC, A]$ là $\\widehat{A\'MA} = 45^\\circ$.', answer: true, explain: '$AM \\perp BC, A\'M \\perp BC$ và $\\tan\\widehat{A\'MA} = \\frac{AA\'}{AM} = 1$.' },
            { label: 'd', text: 'Góc giữa đường thẳng $A\'B$ và mặt phẳng $(ABC)$ bằng $60^\\circ$.', answer: false, explain: '$\\tan\\widehat{A\'BA} = \\frac{AA\'}{AB} = \\frac{\\sqrt{3}}{2} \\neq \\sqrt{3}$.' }
          ],
          trap: 'Phân biệt khoảng cách $AM = \\frac{a\\sqrt{3}}{2}$ và cạnh đáy $AB = a$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        /* Phần III: 6 Trả lời ngắn (3,0đ) */
        { id: 'ex3_s1', chapterId: 'ch6', type: 'short_answer', difficulty: 'Thông hiểu', stem: 'Tìm nghiệm **dương** của phương trình $\\log_2(x^2) = 6$.', answer: 8, tolerance: 0.01, hint: '$x^2 = 2^6 = 64$.', trap: 'Phương trình có 2 nghiệm $\\pm 8$, đề hỏi nghiệm dương.', explanation: '$x^2 = 64 \\Leftrightarrow x = \\pm 8$. Nghiệm dương là $x = 8$. Đáp số: **8**.' },
        { id: 'ex3_s2', chapterId: 'ch6', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Có bao nhiêu nghiệm nguyên của bất phương trình $\\log_{\\frac{1}{2}}(x - 2) > -3$?', answer: 7, tolerance: 0.01, hint: 'Đổi chiều: $0 < x - 2 < 2^3 = 8$.', trap: 'Khoảng mở $(2; 10)$ có $7$ số nguyên: $3, 4, 5, 6, 7, 8, 9$.', explanation: '$2 < x < 10 \\Rightarrow$ có $9 - 3 + 1 = 7$ nghiệm nguyên. Đáp số: **7**.' },
        { id: 'ex3_s3', chapterId: 'ch6', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Một người gửi $100$ triệu đồng lãi kép định kỳ $10\\%$/năm. Sau đúng $2$ năm, tổng số tiền nhận được là bao nhiêu triệu đồng?', answer: 121, tolerance: 0.01, hint: '$A = 100(1 + 0{,}1)^2$.', trap: 'Không phải lãi đơn $120$ triệu.', explanation: '$A = 100\\cdot (1{,}1)^2 = 121$ triệu đồng. Đáp số: **121**.' },
        { id: 'ex3_s4', chapterId: 'ch6', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Một nguồn âm có cường độ $I = 10^{-5}\\text{ W/m}^2$ (với $I_0 = 10^{-12}\\text{ W/m}^2$). Tính mức cường độ âm $L = 10\\log\\frac{I}{I_0}$ (đơn vị dB).', answer: 70, tolerance: 0.01, hint: '$\\frac{I}{I_0} = 10^7$.', trap: 'Nhớ nhân hệ số $10$ phía trước $\\log$.', explanation: '$L = 10\\log(10^7) = 10\\cdot 7 = 70\\text{ dB}$. Đáp số: **70**.' },
        { id: 'ex3_s5', chapterId: 'ch7', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $a$, $SA \\perp (ABCD)$ và $SA = a\\sqrt{3}$. Tính số đo góc phẳng nhị diện $[S, BC, A]$ (đơn vị độ).', answer: 60, tolerance: 0.01, hint: 'Góc là $\\widehat{SBA}$ với $\\tan\\widehat{SBA} = \\frac{SA}{AB}$.', trap: 'Kiểm tra đúng giao tuyến $BC$ và hai tia vuông góc $BA, BS$.', explanation: '$\\tan\\widehat{SBA} = \\frac{a\\sqrt{3}}{a} = \\sqrt{3} \\Rightarrow \\widehat{SBA} = 60^\\circ$. Đáp số: **60**.' },
        { id: 'ex3_s6', chapterId: 'ch7', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $2$, $SA \\perp (ABCD)$ và $SA = 2\\sqrt{2}$. Tính góc giữa $SC$ và $(ABCD)$ (đơn vị độ).', answer: 45, tolerance: 0.01, hint: 'Tính đường chéo $AC = 2\\sqrt{2}$.', trap: 'Hình chiếu là $AC$, không phải $AB$.', explanation: '$\\tan\\widehat{SCA} = \\frac{SA}{AC} = \\frac{2\\sqrt{2}}{2\\sqrt{2}} = 1 \\Rightarrow 45^\\circ$. Đáp số: **45**.' }
      ]
    },
    {
      id: 'exam90_4',
      number: 'Đề số 4',
      title: 'Đề Thi Cuối Học Kỳ 2 / Tổng Ôn Cả Năm (90 phút)',
      scope: 'Trọng tâm Tập 2 (Ch.VI–IX: ~82%) + nền tảng Tập 1 (Ch.I, III, V)',
      minutes: 90,
      questions: [
        /* Phần I: 12 MCQ */
        { id: 'ex4_m1', chapterId: 'ch1', type: 'mcq', difficulty: 'Nhận biết', stem: 'Với mọi góc lượng giác $x$, đẳng thức nào sau đây luôn đúng?', options: ['$\\sin^2 x - \\cos^2 x = 1$', '$\\sin^2 x + \\cos^2 x = 0$', '$\\sin^2 x + \\cos^2 x = 1$', '$\\sin x + \\cos x = 1$'], answer: 2, hint: 'Hệ thức lượng giác cơ bản nhất.', trap: 'Không nhầm với $\\cos 2x = \\cos^2 x - \\sin^2 x$.', explanation: 'Ta luôn có $\\sin^2 x + \\cos^2 x = 1$. Chọn **C**.' },
        { id: 'ex4_m2', chapterId: 'ch3', type: 'mcq', difficulty: 'Nhận biết', stem: 'Trong mẫu số liệu ghép nhóm, cỡ mẫu $n$ được tính bằng:', options: ['Số lượng các nhóm', 'Tổng tất cả các tần số $\\sum n_i$', 'Độ dài mỗi nhóm', 'Trung bình các giá trị đại diện'], answer: 1, hint: 'Cộng cột tần số.', trap: 'Cỡ mẫu là tổng tần số, không phải số nhóm.', explanation: '$n = n_1 + n_2 + \\cdots + n_k$. Chọn **B**.' },
        { id: 'ex4_m3', chapterId: 'ch5', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Giá trị của $\\lim_{x \\to -\\infty} \\frac{\\sqrt{x^2 + 1}}{x}$ bằng:', options: ['$-1$', '$1$', '$0$', '$-\\infty$'], answer: 0, hint: 'Khi $x \\to -\\infty$, $\\sqrt{x^2} = -x$.', trap: 'Bẫy dấu âm khi rút $x$ ra khỏi căn.', explanation: '$\\frac{-x\\sqrt{1 + 1/x^2}}{x} \\to -1$. Chọn **A**.' },
        { id: 'ex4_m4', chapterId: 'ch6', type: 'mcq', difficulty: 'Nhận biết', stem: 'Giá trị của $\\log_4 16$ bằng:', options: ['$4$', '$2$', '$\\frac{1}{2}$', '$8$'], answer: 1, hint: '$16 = 4^2$.', trap: 'Không chia $16/4 = 4$.', explanation: '$\\log_4(4^2) = 2$. Chọn **B**.' },
        { id: 'ex4_m5', chapterId: 'ch6', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Tập nghiệm của bất phương trình $\\left(\\frac{1}{3}\\right)^x > \\frac{1}{9}$ là:', options: ['$(2; +\\infty)$', '$[2; +\\infty)$', '$(0; 2)$', '$(-\\infty; 2)$'], answer: 3, hint: 'Cơ số $\\frac{1}{3} < 1$ nên đổi chiều.', trap: 'Bất phương trình mũ không yêu cầu $x > 0$.', explanation: '$\\left(\\frac{1}{3}\\right)^x > \\left(\\frac{1}{3}\\right)^2 \\Leftrightarrow x < 2$. Chọn **D**.' },
        { id: 'ex4_m6', chapterId: 'ch7', type: 'mcq', difficulty: 'Nhận biết', stem: 'Khối chóp có diện tích đáy $S$ và chiều cao $h$ có thể tích bằng:', options: ['$\\frac{1}{3}Sh$', '$Sh$', '$\\frac{1}{2}Sh$', '$3Sh$'], answer: 0, hint: 'Nhớ hệ số $\\frac{1}{3}$.', trap: 'Đừng nhầm với thể tích khối lăng trụ $Sh$.', explanation: '$V_{\\text{chóp}} = \\frac{1}{3}Sh$. Chọn **A**.' },
        { id: 'ex4_m7', chapterId: 'ch7', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Độ dài đường chéo của hình hộp chữ nhật có ba kích thước $3, 4, 12$ là:', options: ['$19$', '$5$', '$13$', '$15$'], answer: 2, hint: '$d = \\sqrt{a^2 + b^2 + c^2}$.', trap: 'Dùng Pi-ta-go 3 chiều.', explanation: '$d = \\sqrt{9 + 16 + 144} = \\sqrt{169} = 13$. Chọn **C**.' },
        { id: 'ex4_m8', chapterId: 'ch8', type: 'mcq', difficulty: 'Nhận biết', stem: 'Cho hai biến cố **xung khắc** $A, B$ với $P(A) = 0{,}3$ và $P(B) = 0{,}4$. Xác suất $P(A \\cup B)$ bằng:', options: ['$0{,}12$', '$0{,}7$', '$0{,}58$', '$0{,}1$'], answer: 1, hint: 'Xung khắc nên $P(AB) = 0$.', trap: 'Đừng trừ $0{,}12$.', explanation: '$P(A \\cup B) = 0{,}3 + 0{,}4 = 0{,}7$. Chọn **B**.' },
        { id: 'ex4_m9', chapterId: 'ch8', type: 'mcq', difficulty: 'Nhận biết', stem: 'Cho hai biến cố **độc lập** $A, B$ với $P(A) = 0{,}5$ và $P(B) = 0{,}6$. Xác suất $P(AB)$ bằng:', options: ['$0{,}3$', '$1{,}1$', '$0{,}8$', '$0{,}1$'], answer: 0, hint: 'Công thức nhân $P(AB) = P(A)P(B)$.', trap: 'Không cộng hai xác suất.', explanation: '$P(AB) = 0{,}5 \\cdot 0{,}6 = 0{,}3$. Chọn **A**.' },
        { id: 'ex4_m10', chapterId: 'ch9', type: 'mcq', difficulty: 'Nhận biết', stem: 'Đạo hàm của hàm số $y = e^{2x}$ là:', options: ['$e^{2x}$', '$2x e^{2x-1}$', '$2e^{2x}$', '$\\frac{1}{2}e^{2x}$'], answer: 2, hint: '$(e^u)\' = u\'e^u$.', trap: 'Quên nhân $u\' = 2$.', explanation: '$y\' = 2e^{2x}$. Chọn **C**.' },
        { id: 'ex4_m11', chapterId: 'ch9', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Đạo hàm của hàm số $y = \\cos 3x$ là:', options: ['$3\\sin 3x$', '$-\\sin 3x$', '$3\\cos 3x$', '$-3\\sin 3x$'], answer: 3, hint: '$(\\cos u)\' = -u\'\\sin u$.', trap: 'Nhớ cả dấu trừ và hệ số $3$.', explanation: '$y\' = -3\\sin 3x$. Chọn **D**.' },
        { id: 'ex4_m12', chapterId: 'ch9', type: 'mcq', difficulty: 'Thông hiểu', stem: 'Đạo hàm của hàm số $y = \\frac{3x + 1}{x - 1}$ là:', options: ['$\\frac{4}{(x-1)^2}$', '$\\frac{-4}{(x-1)^2}$', '$\\frac{-2}{(x-1)^2}$', '$\\frac{2}{(x-1)^2}$'], answer: 1, hint: '$ad - bc = 3(-1) - 1(1) = -4$.', trap: 'Cẩn thận dấu âm của $ad - bc$.', explanation: '$y\' = \\frac{-4}{(x-1)^2}$. Chọn **B**.' },
        /* Phần II: 4 Đúng/Sai (4,0đ) */
        {
          id: 'ex4_tf1', chapterId: 'ch7', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $a$, $SA \\perp (ABCD)$ và $SA = a\\sqrt{3}$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Khoảng cách từ $B$ đến mặt phẳng $(SAD)$ bằng $a$.', answer: true, explain: '$BA \\perp (SAD)$ nên $d(B, (SAD)) = BA = a$.' },
            { label: 'b', text: 'Khoảng cách giữa hai đường thẳng chéo nhau $SA$ và $CD$ bằng $a$.', answer: true, explain: '$AD$ là đoạn vuông góc chung nên $d(SA, CD) = AD = a$.' },
            { label: 'c', text: 'Thể tích khối chóp $S.ABCD$ bằng $\\frac{a^3\\sqrt{3}}{3}$.', answer: true, explain: '$V = \\frac{1}{3}a^2\\cdot a\\sqrt{3} = \\frac{a^3\\sqrt{3}}{3}$.' },
            { label: 'd', text: 'Khoảng cách từ $A$ đến $(SBD)$ bằng $a$.', answer: false, explain: '$\\frac{1}{d^2} = \\frac{1}{3a^2} + \\frac{2}{a^2} = \\frac{7}{3a^2} \\Rightarrow d = \\frac{a\\sqrt{21}}{7} \\neq a$.' }
          ],
          trap: 'Khoảng cách từ $A$ tới $(SBD)$ phải dùng $AO = \\frac{a\\sqrt{2}}{2}$, không phải $AB = a$.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'ex4_tf2', chapterId: 'ch8', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Một hệ thống gồm $3$ động cơ hoạt động độc lập nhau. Xác suất bị hỏng trong một ca làm việc của từng động cơ lần lượt là $0{,}1$; $0{,}2$ và $0{,}3$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Xác suất cả $3$ động cơ đều hoạt động tốt là $0{,}504$.', answer: true, explain: '$0{,}9 \\cdot 0{,}8 \\cdot 0{,}7 = 0{,}504$.' },
            { label: 'b', text: 'Xác suất cả $3$ động cơ đều bị hỏng là $0{,}006$.', answer: true, explain: '$0{,}1 \\cdot 0{,}2 \\cdot 0{,}3 = 0{,}006$.' },
            { label: 'c', text: 'Xác suất có ít nhất $1$ động cơ hoạt động tốt là $0{,}994$.', answer: true, explain: '$1 - 0{,}006 = 0{,}994$.' },
            { label: 'd', text: 'Xác suất chỉ có đúng động cơ thứ nhất bị hỏng là $0{,}1$.', answer: false, explain: 'Phải nhân thêm xác suất 2 động cơ kia hoạt động tốt: $0{,}1\\cdot 0{,}8\\cdot 0{,}7 = 0{,}056$.' }
          ],
          trap: 'Bài nhiều giai đoạn: mỗi kết quả cụ thể phải nhân xác suất của **tất cả** các nhánh.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'ex4_tf3', chapterId: 'ch9', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Cho hàm số $y = x^3 - 3x^2 + 2$ có đồ thị $(C)$. Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Đạo hàm cấp một là $y\' = 3x^2 - 6x$.', answer: true, explain: 'Lấy đạo hàm từng hạng tử đa thức.' },
            { label: 'b', text: 'Đạo hàm cấp hai là $y\'\' = 6x - 6$.', answer: true, explain: '$y\'\' = (3x^2 - 6x)\' = 6x - 6$.' },
            { label: 'c', text: 'Phương trình tiếp tuyến của $(C)$ tại điểm có hoành độ $x_0 = 2$ là $y = -2$.', answer: true, explain: '$y(2) = -2$ và $y\'(2) = 0 \\Rightarrow y = 0(x - 2) - 2 = -2$.' },
            { label: 'd', text: 'Hệ số góc nhỏ nhất của mọi tiếp tuyến của $(C)$ bằng $0$.', answer: false, explain: '$y\' = 3(x - 1)^2 - 3 \\ge -3$, nhỏ nhất bằng $-3$ tại $x = 1$.' }
          ],
          trap: 'Hệ số góc nhỏ nhất tìm từ GTNN của $y\'(x)$, có thể âm.',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        {
          id: 'ex4_tf4', chapterId: 'ch6', type: 'true_false', difficulty: 'Vận dụng',
          stem: 'Khối lượng một chất phóng xạ còn lại sau $t$ ngày là $m(t) = 160\\cdot 2^{-t/4}$ (gam). Xét tính đúng sai:',
          statements: [
            { label: 'a', text: 'Khối lượng ban đầu ($t = 0$) của chất phóng xạ là $160\\text{ g}$.', answer: true, explain: '$m(0) = 160\\cdot 2^0 = 160\\text{ g}$.' },
            { label: 'b', text: 'Chu kì bán rã của chất này là $T = 4$ ngày.', answer: true, explain: 'Cứ sau $4$ ngày số mũ giảm $1$ nên khối lượng chia đôi.' },
            { label: 'c', text: 'Sau $8$ ngày, khối lượng chất còn lại là $40\\text{ g}$.', answer: true, explain: '$m(8) = 160\\cdot 2^{-2} = 40\\text{ g}$.' },
            { label: 'd', text: 'Sau $12$ ngày, khối lượng chất còn lại là $10\\text{ g}$.', answer: false, explain: '$m(12) = 160\\cdot 2^{-3} = \\frac{160}{8} = 20\\text{ g}$, không phải $10\\text{ g}$.' }
          ],
          trap: 'Chú ý $2^{-3} = \\frac{1}{8}$ (3 lần chia đôi: $160 \\to 80 \\to 40 \\to 20$).',
          explanation: 'Kết quả: a Đúng, b Đúng, c Đúng, d Sai.'
        },
        /* Phần III: 6 Trả lời ngắn (3,0đ) */
        { id: 'ex4_s1', chapterId: 'ch7', type: 'short_answer', difficulty: 'Vận dụng cao', stem: 'Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $4$, $SA \\perp (ABCD)$ và $SA = 3$. Tính khoảng cách giữa hai đường thẳng chéo nhau $AB$ và $SC$ (dạng số thập phân).', answer: 2.4, tolerance: 0.01, hint: 'Vì $AB \\parallel CD \\subset (SCD)$ nên $d(AB, SC) = d(A, (SCD))$.', trap: 'Chuyển khoảng cách 2 đường chéo nhau về bài toán 3 nét kẻ từ $A$ đến $(SCD)$.', explanation: 'Ta có $AB \\parallel (SCD) \\supset SC$ nên $d(AB, SC) = d(A, (SCD)) = \\frac{SA\\cdot AD}{\\sqrt{SA^2 + AD^2}} = \\frac{3\\cdot 4}{5} = 2{,}4$. Khi thi thật tô **2,4**.' },
        { id: 'ex4_s2', chapterId: 'ch7', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Tính thể tích khối chóp cụt tứ giác đều có cạnh đáy lớn $a = 6$, cạnh đáy nhỏ $b = 2$ và chiều cao $h = 6$.', answer: 104, tolerance: 0.01, hint: '$S = 36, S\' = 4$, dùng $V = \\frac{1}{3}h(S + \\sqrt{SS\'} + S\')$.', trap: 'Đừng quên $\\sqrt{36\\cdot 4} = 12$ ở giữa.', explanation: '$V = \\frac{6}{3}(36 + 12 + 4) = 2\\cdot 52 = 104$. Đáp số: **104**.' },
        { id: 'ex4_s3', chapterId: 'ch8', type: 'short_answer', difficulty: 'Thông hiểu', stem: 'Hai xạ thủ độc lập bắn vào bia với xác suất trúng lần lượt $0{,}8$ và $0{,}9$. Tính xác suất có ít nhất một người bắn trúng.', answer: 0.98, tolerance: 0.005, hint: '$1 - (1 - 0{,}8)(1 - 0{,}9)$.', trap: 'Không cộng $0{,}8 + 0{,}9$.', explanation: '$P = 1 - 0{,}2\\cdot 0{,}1 = 1 - 0{,}02 = 0{,}98$. Khi thi thật tô **0,98**.' },
        { id: 'ex4_s4', chapterId: 'ch8', type: 'short_answer', difficulty: 'Thông hiểu', stem: 'Cho hai biến cố $A, B$ có $P(A) = 0{,}4$, $P(B) = 0{,}5$ và $P(AB) = 0{,}25$. Tính $P(A \\cup B)$.', answer: 0.65, tolerance: 0.005, hint: 'Dùng $P(A \\cup B) = P(A) + P(B) - P(AB)$.', trap: 'Hai biến cố này không độc lập nên không dùng $P(A)P(B)$.', explanation: '$P(A \\cup B) = 0{,}4 + 0{,}5 - 0{,}25 = 0{,}65$. Khi thi thật tô **0,65**.' },
        { id: 'ex4_s5', chapterId: 'ch9', type: 'short_answer', difficulty: 'Vận dụng', stem: 'Tiếp tuyến của đồ thị hàm số $y = x^3 - 3x^2 + 1$ tại điểm có hoành độ $x_0 = 1$ có phương trình $y = kx + b$. Tính $k + b$.', answer: -1, tolerance: 0.01, hint: 'Tính $y_0 = y(1) = -1$ và $k = y\'(1) = -3$.', trap: 'Nhớ viết dạng thu gọn $y = kx + b$ rồi mới cộng $k + b$.', explanation: '$y = -3(x - 1) - 1 = -3x + 2 \\Rightarrow k = -3, b = 2 \\Rightarrow k + b = -1$. Đáp số: **-1**.' },
        { id: 'ex4_s6', chapterId: 'ch9', type: 'short_answer', difficulty: 'Vận dụng cao', stem: 'Một chất điểm chuyển động theo phương trình $s(t) = -t^3 + 9t^2 + 5t + 2$ ($s$: m, $t$: s). Tính vận tốc lớn nhất của chất điểm (tại thời điểm gia tốc $a(t) = 0$).', answer: 32, tolerance: 0.01, hint: 'Tính $v(t) = s\'(t)$, giải $a(t) = v\'(t) = 0$ tìm $t$ rồi thay vào $v(t)$.', trap: 'Phải thay $t = 3$ vào **vận tốc** $v(t)$, không phải quãng đường $s(t)$!', explanation: '$v(t) = -3t^2 + 18t + 5$, $a(t) = -6t + 18 = 0 \\Leftrightarrow t = 3$. Vậy $v_{\\max} = v(3) = -27 + 54 + 5 = 32\\text{ m/s}$. Đáp số: **32**.' }
      ]
    }
  ];

  global.MATH11_EXAMS_90 = MATH11_EXAMS_90;
})(typeof window !== 'undefined' ? window : globalThis);
