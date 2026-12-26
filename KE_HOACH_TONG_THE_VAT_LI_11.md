# Đặc Tả Tổng Thể & Kế Hoạch Xây Dựng App Ôn Thi Vật Lí 11 (Kết Nối Tri Thức)

> **Tài liệu nguồn duy nhất (Single Source of Truth)** · Phiên bản **`2.0 (Bản chốt đầy đủ — Sẵn sàng triển khai)`** · Ngày chốt: `26/12/2026`  
> Đã hợp nhất trọn vẹn từ: *(1) Bản Prompt gốc*, *(2) File kế hoạch gốc (`Kế hoạch tạo app ôn thi Vật lý 11 cho học sinh mất gốc.md`)*, *(3) Bản góp ý hoàn thiện nội bộ*, *(4) Hai ảnh Ma trận chính thức Giữa kì I & Cuối kì I năm học 2026–2027*, và *(5) Xác nhận chấm phần Đúng/Sai theo **bậc thang `0,1 / 0,25 / 0,5 / 1,0`**.*  
> **Quy tắc tối thượng:** Mọi thiết kế giao diện, dữ liệu JSON, thuật toán chấm điểm và prompt triển khai đều bám sát duy nhất tài liệu này; **không viết code nửa vời**, **không bỏ lửng chỗ mơ hồ** và **không chép nguyên văn sách giáo khoa hay website giải bài**.

---

## Phần 1 — Tổng quan sản phẩm & Chốt thống nhất mâu thuẫn

### 1.1. Mục tiêu & Hồ sơ sản phẩm

| Hạng mục | Quyết định đã chốt |
| --- | --- |
| **Người học mục tiêu** | Học sinh lớp 11 đang yếu hoặc mất gốc Vật lí, tự học **20–30 phút/ngày**, chủ yếu trên **điện thoại (tối ưu từ 360 px)** và dùng thêm máy tính khi luyện đề |
| **Chương trình bám sát** | **GDPT 2018 — SGK Kết nối tri thức với cuộc sống** (áp dụng thống nhất toàn quốc từ năm học 2026–2027) |
| **Phạm vi bản đầu (MVP)** | **Hiển thị đủ toàn bộ năm học Vật lí 11** (`Chặng 0` + **4 chương · 26 bài**: Ch.1 Dao động, Ch.2 Sóng, Ch.3 Điện trường, Ch.4 Dòng điện–mạch điện) ngay trên Trang chủ & `/hoc`; ưu tiên lấp dày trước HK1 + **2 Đề thử chính thức (GKI & CKI)** + Sổ công thức / Flashcard 3D + Đề cương JSON của tôi |
| **Dạng ứng dụng** | **PWA (Progressive Web App)**: cài được lên màn hình chính, học được khi mất mạng, không cần backend ở bản đầu |
| **Ngôn ngữ & giọng điệu** | Tiếng Việt tự nhiên, câu ngắn, giải thích như đàn anh/gia sư nói chuyện trực tiếp; **không** dùng văn phong sách giáo khoa khô cứng hay khen sáo rỗng |
| **Đăng nhập & dữ liệu cá nhân** | Bản đầu **không cần tài khoản**, không thu thập tên/SĐT/email; toàn bộ tiến độ lưu cục bộ bằng **IndexedDB (Dexie)** có sao lưu/khôi phục file JSON |
| **Đo lường hiệu quả** | Học sinh làm **1 đề đầu vào** và **1 đề cuối cùng độ khó** để đo mức tăng điểm thực tế; mục tiêu đề xuất **≥ 6,5/10** |

### 1.2. Năm việc trước khi viết code (Đã chốt 4/5, còn 1 việc vận hành)

1. **Chốt kì thi đang nhắm:** ✅ **ĐÃ CHỐT** — Bản MVP tập trung trọn vẹn HK1 (*Chặng 0 + Dao động + Sóng*).
2. **Dùng duy nhất tài liệu này làm đặc tả:** ✅ **ĐÃ CHỐT** — Không dán chồng chéo prompt cũ và kế hoạch cũ cho AI.
3. **Ma trận đề & cách chấm Đúng/Sai của trường:** ✅ **ĐÃ CHỐT** — Đã nhận cả **Ma trận Giữa kì I (100% Chủ đề 1: Dao động)** và **Ma trận Cuối kì I (100% Chủ đề 2: Sóng)** năm học 2026–2027 (đều `45 phút · 10,0đ · 40% Biết / 30% Hiểu / 30% Vận dụng`), và chốt mặc định **`tfScoring = "bac_thang"` (`0,1 / 0,25 / 0,5 / 1,0`)**. *(Vẫn giữ tùy chọn `"deu"` `0,25đ/ý` trong cấu hình nâng cao khi mở rộng cho trường khác).*
4. **Chỉ định người duyệt nội dung Vật lí:** *(Việc vận hành trước khi phát hành thật)* — Chọn giáo viên hoặc người vững Lí duyệt đề, đáp án, hình vẽ và giải thích từng phương án rồi mới bật `reviewed: true`. *(Duyệt 825 câu × 2–3 phút ≈ 28–41 giờ; bản cấp tốc chỉ gom ~170 câu cốt lõi).*
5. **Thu hẹp phạm vi bản đầu:** ✅ **ĐÃ CHỐT** — Ưu tiên độ chính xác câu hỏi, lời giải dễ hiểu, lưu tiến độ bền vững và thi thử chuẩn hơn các tiện ích phụ (Pomodoro, nhạc lo-fi...).

### 1.3. Bảng chốt 12 điểm mâu thuẫn (Single Source of Truth)

| # | Điểm khác nhau | Prompt gốc | Kế hoạch cũ (ZIP) | **Quyết định chốt duy nhất** |
| --- | --- | --- | --- | --- |
| 1 | **Phạm vi bản đầu** | Ưu tiên HK1: Dao động & Sóng | Chương 1 trước, rồi 3 chương | **Chặng 0 + Chương 1 (Dao động) + Chương 2 (Sóng)**; giữ kiến trúc sẵn để mở rộng HK2 (Chương 3, 4) |
| 2 | **Lưu trữ tiến độ** | `localStorage` | IndexedDB (`Dexie`) | **IndexedDB (`Dexie`)** kèm `schemaVersion`, xuất & nhập file sao lưu JSON *(chỉ dùng `localStorage` cho lựa chọn giao diện nhỏ như theme nếu cần)* |
| 3 | **Học ngoại tuyến** | Không nhắc | PWA | **PWA** (`vite-plugin-pwa`, `registerType: 'prompt'`), đóng gói sẵn font `Be Vietnam Pro` và font `KaTeX` trong app |
| 4 | **Giao diện mặc định** | Nền tối (Dark Mode) | Nền sáng (Light Mode) | **Theo hệ thống (`prefers-color-scheme`)**, cho đổi Dark/Light bất kỳ lúc nào; **cả hai chế độ đều đạt WCAG 2.2 AA ≥ 4,5:1 trên cả nền trang lẫn nền thẻ** |
| 5 | **Dạng câu hỏi** | 4 dạng chuẩn GDPT 2018 | 3 dạng luyện, nhưng đề thử có tự luận 3 điểm | **4 dạng thống nhất:** `multiple_choice`, `true_false`, `short_answer`, `essay` (tự luận **tự chấm theo rubric từng ý**, tách điểm máy chấm `7,0` và tự chấm `3,0`) |
| 6 | **Hệ thống gợi ý** | 1 nấc | 3 nấc | **3 nấc tăng dần:** (1) Nhắc khái niệm → (2) Chỉ công thức & lưu ý đổi đơn vị → (3) Mở khung từng bước giải |
| 7 | **Cấu trúc lời giải** | 4 bước cố định | Từng dòng + giải thích từng đáp án sai | **Lời giải chuẩn 4 bước linh hoạt** (câu lý thuyết được bỏ Bước 2 & 3) **+ giải thích riêng cho từng phương án sai / từng ý Đúng–Sai** |
| 8 | **Số câu mỗi lượt luyện** | Cụm 5 câu | 8–10 câu | **Mỗi lượt 5 câu** để không gây ngợp (xong cụm có nút học tiếp cụm mới) |
| 9 | **Flashcard công thức** | Bắt buộc ngay | Để Bản 2 | **Làm luôn ở MVP**, dùng **chung 1 nguồn dữ liệu** với Sổ tay công thức (`src/content/formulas.ts`) |
| 10 | **Cờ duyệt nội dung** | 20 câu dùng ngay | Chỉ hiện câu đã duyệt | Giữ `reviewed: boolean`. **Bản chạy thật** chỉ hiện `reviewed: true`; **Chế độ thử (dev/preview)** hiện tất cả kèm nhãn rõ `"Chưa duyệt"` |
| 11 | **Cách giao cho AI code** | Xuất toàn bộ 1 lần | Chia từng giai đoạn | **Triển khai từng giai đoạn (1 → 7)**, xong mỗi giai đoạn dừng để kiểm tra/nghiệm thu rồi mới sang bước sau |
| 12 | **Tên trường dữ liệu** | `multiple_choice`, `difficulty` | `mcq`, `level` | **Chốt 1 schema Zod duy nhất** (chi tiết Phần 6) |

---

## Phần 2 — Triết lí sư phạm, Lộ trình học & Đặc tả thuật toán nghiệp vụ

### 2.1. Năm nguyên tắc cốt lõi & Giảm dần hỗ trợ (Scaffolding 3 bậc)

1. **Chẩn đoán trước, học sau:** Thiếu mảng nào bù đúng mảng đó — luôn có nút **"Em chưa biết"** và **"Bỏ qua để làm sau"** để học sinh không nản.
2. **Mỗi lần một ý:** Một thẻ lý thuyết chỉ truyền đạt đúng 1 khái niệm, đọc trong khoảng 1 phút.
3. **Hiểu bằng hình trước công thức:** Xem hình/mô phỏng trước khi đọc ký hiệu LaTeX.
4. **Sai thì được chỉ tận nơi:** Mỗi đáp án sai có lời giải thích riêng và hỏi 1 chạm xem em vướng ở khâu nào.
5. **Ôn lại đúng lúc:** Câu từng sai tự quay lại theo lịch co giãn theo số ngày trước kì thi.

**Scaffolding 3 bậc trong từng bài:**
- **Bậc 1 — Ví dụ mẫu:** Hiện từng dòng (tóm tắt → đổi đơn vị → công thức → thay số/Casio → bẫy).
- **Bậc 2 — Bài điền 1 bước còn thiếu:** Điền khuyết đúng chỗ hay vấp (chỉ đổi đơn vị, hoặc chỉ chọn công thức đúng).
- **Bậc 3 — Tự làm trọn bài:** Tự đặt bút giải toàn bộ câu hỏi và đối chiếu lời giải.

### 2.2. Sơ đồ luồng học tập (Không khóa chương · Có lối ra · Mở đề theo phạm vi)

```mermaid
flowchart TD
    A["Vào app / Chẩn đoán đầu vào (15–20 câu, có nút 'Em chưa biết')"] --> B{"Gốc Toán–Lý vững?"}
    B -- "Còn hổng" --> C["Chặng 0: Bù gốc (chỉ mở gợi ý mô-đun còn thiếu)"]
    B -- "Đã vững hoặc Bỏ qua" --> D["Chọn chương (Mở tự do, không khóa chương)"]
    C --> D
    D --> E["Học từng bài (7 bước chuẩn: Thẻ, Mô phỏng, Ví dụ, Điền bước, Luyện cụm 5 câu)"]
    E --> F{"Chốt chương >= 70%?"}
    F -- "Đạt (>= 70%)" --> G["Cập nhật mức nắm vững & Gợi ý bài tiếp theo"]
    F -- "Chưa đạt (Lần 1)" --> H["Ôn phần yếu theo tag kĩ năng & câu hay sai"]
    H --> E
    F -- "Chưa đạt 2 lần liên tiếp" --> I["Hiện ví dụ mẫu khác + bài dễ hơn -> Cho đi tiếp (gắn cờ 'Cần ôn lại')"]
    I --> G
    G --> J["Thi thử theo phạm vi kì thi (Giữa kì I: Dao động / Cuối kì I: Sóng)"]
    J --> K["Phân tích điểm (máy + tự chấm) & So sánh đề đầu vào – đề cuối"]
```

### 2.3. Lộ trình 12 tuần & Chế độ cấp tốc 7 ngày

| Giai đoạn (12 tuần · 20–30p/ngày) | Trọng tâm | Mốc đầu ra |
| --- | --- | --- |
| **Tuần 1–2** | Chẩn đoán & Chặng 0 | Đổi đơn vị, rút công thức, đọc đường tròn lượng giác |
| **Tuần 3–4** | Chương 1: Dao động (Bài 1–7) + **Đề thử GKI** | Đọc phương trình, đồ thị, tính chu kì, năng lượng |
| **Tuần 5–6** | Chương 2: Sóng (Bài 8–15) + **Đề thử CKI** | Làm chắc bước sóng, giao thoa, khe Young, sóng dừng |
| **Tuần 7–8** | Chương 3: Điện trường (Bài 16–21) *(Bản 2)* | Lực Coulomb, cường độ, hiệu điện thế, tụ điện |
| **Tuần 9–10** | Chương 4: Dòng điện & mạch (Bài 22–26) *(Bản 2)* | Mạch có nguồn, suất điện động, điện trở trong |
| **Tuần 11–12** | Luyện đề tổng hợp & rà câu sai | Làm trọn đề đúng áp lực thời gian |

**Chế độ cấp tốc 7 ngày (cho 1 kì thi sắp tới):**
- **Ngày 1:** Quét nhanh Chặng 0 (đơn vị + biến đổi công thức) + Flashcard công thức cốt lõi.
- **Ngày 2–5:** Mỗi ngày 1–2 bài theo trọng số điểm cao nhất (GKI ưu tiên *Năng lượng 37,5%* & *Vận tốc–gia tốc 25%*; CKI ưu tiên *Mô tả sóng 37,5%* & *Giao thoa 35%*).
- **Ngày 6:** Làm **Đề thử #1** + sửa toàn bộ câu sai theo tag kĩ năng.
- **Ngày 7:** Làm **Đề thử #2** + lướt Sổ câu sai & nghỉ sớm giữ đầu tỉnh táo.

### 2.4. Cấu trúc bài học chuẩn 7 bước (~25 phút/bài)

| Bước | Nội dung | Thời lượng |
| --- | --- | --- |
| 1. Khởi động | 2 câu kiểm tra gốc của đúng bài đó; sai thì mở thẻ bù tương ứng | 1 phút |
| 2. Nhìn hiện tượng | Ví dụ đời sống kèm hình động hoặc mô phỏng tương tác | 2 phút |
| 3. Thẻ lý thuyết | 5–8 thẻ, mỗi thẻ đúng 1 ý | 6 phút |
| 4. Giải phẫu công thức | Chạm từng ký hiệu để xem tên, đơn vị chuẩn SI, cách rút nhanh | 3 phút |
| 5. Ví dụ mẫu | Hiện từng dòng: tóm tắt → đổi đơn vị → công thức → thay số → bẫy | 4 phút |
| 6. Luyện tập (cụm 5 câu) | 1–2 câu điền bước (`guidedFill`) + 3–4 câu tự giải có gợi ý 3 nấc | 8 phút |
| 7. Chốt bài | 1 phiếu tóm tắt + 1 lỗi sai kinh điển cần tránh | 1 phút |

### 2.5. Đặc tả đầy đủ các thuật toán nghiệp vụ

#### A. Bài chẩn đoán đầu vào (18 câu — map tự động sang Chặng 0)
- Phủ 6 mô-đun nền tảng: `0.1 Đổi đơn vị` (3 câu), `0.2 Biến đổi công thức` (3 câu), `0.3 Lượng giác & rad` (3 câu), `0.4 Đọc đồ thị` (3 câu), `0.5 Cơ học lớp 10` (3 câu), `0.6 Vectơ / Điện cơ bản` (3 câu — chỉ khuyên học khi chọn HK2).
- **Quy tắc đề xuất:** Trong mỗi mô-đun, nếu học sinh trả lời **sai ≥ 1 câu HOẶC bấm `"Em chưa biết"` ≥ 1 câu** → đánh dấu mô-đun đó là **`Cần bù`** (ưu tiên đưa lên đầu Trang chủ). Nếu đúng hết 3/3 → đánh dấu **`Vững`**. Bấm `"Bỏ qua"` → cho vào thẳng Trang chủ và không gắn cờ đỏ.

#### B. Tag nguyên nhân sai 1 chạm (Error Diagnostics)
- Sau khi kiểm tra 1 câu sai, hiển thị 5 chip chọn nhanh *(tùy chọn, 1 chạm lưu thẳng vào `attempts.errorReason`)*:
  `doi-don-vi` · `chon-cong-thuc` · `bien-doi` · `bam-may` · `doc-de`.
- Trang Tiến độ thống kê số lỗi theo từng `errorReason` trong 30 ngày gần nhất và gợi ý bài luyện đúng điểm yếu nhất.

#### C. Công thức Độ nắm vững (Mastery)
- **Chỉ tính lần làm đầu tiên (`isFirstAttempt === true`)** của mỗi câu. Câu làm đúng **sau khi đã xem lời giải (`hintLevelUsed === 3` hoặc `revealedSolution === true`)** **không** được tính là đúng lần đầu.
- Dưới **5 câu** đã làm trong bài/chuyên đề → hiển thị **`"Chưa đủ dữ liệu"`**.
- Ngưỡng phân loại: `< 70%` **Cần ôn thêm** · `70% – 84%` **Đạt** · `≥ 85%` **Vững**.
- Khi `question.version` tăng (do sửa đáp án/đề), mọi bản ghi `attempts` và `srsQueue` có `questionVersion < question.version` bị bỏ qua khi tính Mastery và tự động gỡ khỏi hàng đợi ôn tập.

#### D. Lịch ôn câu sai ngắt quãng co theo ngày thi (`Asia/Ho_Chi_Minh`)

| Số ngày còn lại trước ngày thi (`daysUntilExam`) | Mốc giãn cách (ngày) sau mỗi lần đúng | Khi làm sai lại |
| --- | --- | --- |
| `> 14 ngày` (hoặc chưa cài ngày thi) | `[1, 3, 7, 14]` | Reset về bước 0 (`1` ngày) |
| `8 – 14 ngày` | `[1, 2, 5, 9]` | Reset về bước 0 (`1` ngày) |
| `4 – 7 ngày` | `[1, 2, 4]` | Reset về bước 0 (`1` ngày) |
| `≤ 3 ngày` (nước rút) | `[0.5, 1, 2]` *(0,5 ngày = 12 giờ)* | Reset về bước 0 (`0,5` ngày) |

- Tính `daysUntilExam` bằng chênh lệch ngày dương lịch theo múi giờ **`Asia/Ho_Chi_Minh` (UTC+7)** để không lệch 1 ngày lúc 0h–7h sáng.

#### E. Chuỗi ngày học (Streak)
- 1 ngày lịch (UTC+7) được tính là **"Đã học"** nếu học sinh hoàn thành **≥ 1 trong 3 mốc**: (1) xong 1 bài học, HOẶC (2) trả lời ≥ 5 câu luyện, HOẶC (3) nộp 1 đề thử.
- Không phạt gắt hay tạo áp lực xếp hạng; chỉ hiển thị nhẹ ở Trang chủ và mục Tôi.

#### F. Chuẩn hóa & Chấm câu Trả lời ngắn (`number-parse.ts` + `grading.ts`)
1. Xóa khoảng trắng thừa, chuyển `,` thập phân giữa các chữ số thành `.`, chuẩn hóa dấu trừ Unicode `−` → `-`, chấp nhận `×10^`, `*10^`, `e`/`E` (VD: `" 0,5 "` → `0.5`; `"3×10^8"` → `3e8`; `"−2,4"` → `-2.4`).
2. Nếu `maxChars` được bật *(chỉ áp dụng đề kiểu tốt nghiệp 4 ký tự)*: đếm độ dài chuỗi đã chuẩn hóa **kể cả dấu `-` và dấu `,`**. Ví dụ `"-1,5"` = 4 ký tự (hợp lệ), `"-12,5"` = 5 ký tự (cảnh báo trước khi nộp).
3. Chấm đúng nếu:
   - Có `rounding.decimals`: làm tròn cả `userVal` và `expected` đến `decimals` chữ số thập phân rồi so sánh bằng nhau *(hoặc trong `tolerance` nếu khai báo)*.
   - Không có `rounding.decimals`: mặc định `|userVal - expected| <= 0.01`.
4. Luôn báo rõ quy cách làm tròn ngay trong đề bài (VD: *"làm tròn đến 1 chữ số thập phân"*).

#### G. Quy tắc sinh đề thi & xử lý khi thiếu câu hỏi trong pool
- Ưu tiên bốc câu có `examPoolOnly: true` để đề thử **không trùng câu đã luyện**.
- Lọc đúng `chapter`, `topicId`, `type`, `difficulty` (với `true_false` kiểm tra thêm `statementLevels`), chỉ lấy câu `reviewed: true` ở bản chạy thật (hoặc kèm nhãn `"Chưa duyệt"` ở chế độ thử).
- **Trường hợp thiếu câu hỏi** (VD người dùng tự tạo đề từ đề cương riêng): không bao giờ crash; hiện cảnh báo liệt kê rõ từng ô `MatrixSlot` đang thiếu bao nhiêu câu và cho chọn *Lấy bù từ câu luyện đã có* hoặc *Quay lại bổ sung đề cương*.

#### H. Quy trình Báo lỗi nội dung (không cần máy chủ)
Mỗi câu hỏi có nút **"Báo lỗi"** mở hộp chọn 2 cách:
1. **Sao chép gửi Zalo / tin nhắn** theo mẫu cố định:
   ```text
   [BÁO LỖI VL11] ID: {id} | v{version} | App: {appVersion} | Màn hình: {width}px
   Lý do: {loi-dap-an | loi-de | loi-latex | loi-hinh | khac}
   Bài làm của em: {userAnswer}
   Ghi chú: {note}
   ```
2. **Mở Google Form đã điền sẵn (pre-filled URL)** nếu người quản trị cấu hình `VITE_REPORT_FORM_URL` trong `.env`.

#### I. Chuẩn phím bấm máy tính Casio (bắt buộc thử trên máy thật trước khi duyệt)

| Thao tác | Casio fx-580VN X | Casio fx-880BTG | Lưu ý bẫy |
| --- | --- | --- | --- |
| Chuyển chế độ **radian** | `SHIFT` → `MENU` → `2` (Đơn vị góc) → `2` (Radian) | `HOME` → `SETTINGS` → `Calc Settings` → `Angle Unit` → `Radian` | Bắt buộc bật `R` khi bấm `cos(ωt + φ)` có $\pi$ |
| Đổi phân số ↔ thập phân | Phím `S⇔D` | Phím `FORMAT` → `Decimal` / `Standard` | Không bấm nhầm khi đang gõ dấu phẩy |
| Nhập $3\cdot 10^8$ | `3` → `×10ˣ` → `8` | `3` → `×10ˣ` → `8` | Khi chia dưới mẫu phải đóng ngoặc `(150×10⁶)` |

---

## Phần 3 — Phạm vi kiến thức, Công thức, Hằng số & Ánh xạ `topicId` (KNTT 2026–2027)

> **Lưu ý:** Cần đối chiếu lại tiêu đề bài với SGK in trước khi phát hành chính thức. Bài 10, 15, 26 là nhóm bài thực hành chuẩn. **Ba chuyên đề học tập tự chọn chưa đưa vào bản đầu.**

### 3.1. Bảng hằng số chuẩn & Chuyển đổi đơn vị dùng chung toàn app

**Hằng số vật lí chuẩn (phải ghi rõ trong đề bài khi sử dụng):**
- Tốc độ ánh sáng trong chân không: $c = 3 \cdot 10^8\text{ m/s}$
- Gia tốc trọng trường: $g = 9{,}8\text{ m/s}^2$ hoặc $10\text{ m/s}^2$
- Hằng số Coulomb *(HK2)*: $k = 9 \cdot 10^9\text{ N}\cdot\text{m}^2/\text{C}^2$
- Độ lớn điện tích nguyên tố *(HK2)*: $|e| = 1{,}6 \cdot 10^{-19}\text{ C}$

**Bảng đơn vị tích hợp trong Bộ đổi đơn vị nhanh (Unit Converter Mini):**

| Nhóm | Phép đổi | Quy tắc nhân/chia | Áp dụng chính |
| --- | --- | --- | --- |
| Chiều dài | $\text{cm} \leftrightarrow \text{m}$ | $\div 100$ / $\times 100$ | Ch.1, Ch.2, Ch.3 |
| Chiều dài | $\text{mm} \leftrightarrow \text{m}$ | $\div 10^3$ / $\times 10^3$ | Ch.2 (khe Young), Ch.4 |
| Bước sóng | $\mu\text{m} \leftrightarrow \text{m}$ | $\times 10^{-6}$ / $\times 10^{6}$ | Ch.2 (khe Young, Sóng ĐT) |
| Bước sóng | $\text{nm} \leftrightarrow \text{m}$ | $\times 10^{-9}$ / $\times 10^{9}$ | Ch.2 (ánh sáng) |
| Khối lượng | $\text{g} \leftrightarrow \text{kg}$ | $\div 1000$ / $\times 1000$ | **Ch.1 (động năng, cơ năng, CLLX)** |
| Thời gian | $\text{phút} \leftrightarrow \text{s}$ | $\times 60$ / $\div 60$ | **Ch.1 (đếm số dao động)**, Ch.4 |
| Thời gian | $\text{ms} \leftrightarrow \text{s}$ | $\div 1000$ / $\times 1000$ | Ch.1, Ch.2 |
| Tần số | $\text{kHz} \leftrightarrow \text{Hz}$ | $\times 10^3$ / $\div 10^3$ | Ch.2 (sóng âm, vô tuyến) |
| Tần số | $\text{MHz} \leftrightarrow \text{Hz}$ | $\times 10^6$ / $\div 10^6$ | Ch.2 (sóng điện từ) |
| Điện *(HK2)* | $\mu\text{C} \leftrightarrow \text{C}$; $\text{nF}, \mu\text{F} \leftrightarrow \text{F}$; $\text{mA} \leftrightarrow \text{A}$; $\text{kWh} \leftrightarrow \text{J}$ | $10^{-6}$; $10^{-9}, 10^{-6}$; $10^{-3}$; $3{,}6\cdot 10^6$ | Ch.3, Ch.4 |

### 3.2. Bảng ánh xạ 1–1 `topicId` ↔ Bài học SGK ↔ Ma trận chính thức 2026–2027

| Mã `topicId` | Chương | Tên đơn vị kiến thức trên ma trận | Bài học SGK KNTT | Tỉ trọng đề thi |
| --- | --- | --- | --- | --- |
| `c1-dddh` | Ch.1 | Dao động điều hoà | Bài 1 | **15%** (GKI) |
| `c1-mo-ta` | Ch.1 | Mô tả dao động điều hoà | Bài 2 | **17,5%** (GKI) |
| `c1-van-toc-gia-toc` | Ch.1 | Vận tốc, gia tốc trong DĐĐH | Bài 3, Bài 4 | **25%** (GKI) |
| `c1-nang-luong` | Ch.1 | Động năng, thế năng. Chuyển hoá năng lượng | Bài 5, Bài 7 | **37,5%** (GKI) |
| `c1-tat-dan-cong-huong` | Ch.1 | Dao động tắt dần, cưỡng bức, cộng hưởng | Bài 6 | **5%** (GKI) |
| `c2-mo-ta-song` | Ch.2 | Mô tả sóng | Bài 8, Bài 10 | **37,5%** (CKI) |
| `c2-song-ngang-doc` | Ch.2 | Sóng ngang, sóng dọc, sự truyền năng lượng | Bài 9 | **10%** (CKI) |
| `c2-song-dien-tu` | Ch.2 | Sóng điện từ | Bài 11 | **10%** (CKI) |
| `c2-giao-thoa` | Ch.2 | Giao thoa sóng *(sóng cơ + khe Young)* | Bài 12, Bài 12b | **35%** (CKI) |
| `c2-song-dung` | Ch.2 | Sóng dừng | Bài 13, Bài 15 | **7,5%** (CKI) |

### 3.3. Chặng 0: Bù gốc Toán và Lý (7 mô-đun)

| Mô-đun | Kĩ năng tối thiểu phải đạt | Dùng cho |
| --- | --- | --- |
| 0.1. Đổi đơn vị & lũy thừa 10 | Đổi `cm, mm, μm, nm, g, phút, ms, kHz, MHz` (và `μC, nF, μF, mA` cho HK2) | Cả năm |
| 0.2. Biến đổi công thức | Rút 1 đại lượng từ công thức; tỉ lệ thuận/nghịch | Cả năm |
| 0.3. Lượng giác cơ bản | Đường tròn lượng giác, $\sin, \cos$, radian ($\pi = 180^\circ$) | Ch.1, Ch.2 |
| 0.4. Đọc đồ thị | Đọc đơn vị trục, cực đại, chu kì, khoảng cách 2 điểm cắt trục, độ dốc | Ch.1, Ch.2, Ch.4 |
| 0.5. Vectơ | Cộng 2 vectơ cùng phương, ngược phương, vuông góc | Ch.3 |
| 0.6. Cơ học lớp 10 | Vận tốc, gia tốc, định luật II Newton, công, động năng, thế năng | Ch.1, Ch.3 |
| 0.7. Điện cơ bản THCS | Mạch nối tiếp, song song, vôn kế, ampe kế | Ch.4 |

### 3.4. Chương 1: Dao động (MVP — Trọng tâm Giữa kì I)

| Bài | Công thức & kĩ năng lõi | Lỗi / bẫy hay gặp |
| --- | --- | --- |
| 1. Dao động điều hoà (`c1-dddh`) | $x = A\cos(\omega t + \varphi)$; quỹ đạo $L = 2A$; quãng đường 1 chu kì $S = 4A$ | Nhầm biên độ $A$ với chiều dài quỹ đạo $L = 2A$ |
| 2. Mô tả dao động điều hoà (`c1-mo-ta`) | $T = \frac{\Delta t}{N} = \frac{1}{f} = \frac{2\pi}{\omega}$; độ lệch pha $\Delta\varphi = \varphi_2 - \varphi_1$ | Quên đổi **phút → giây** khi tính $T = \Delta t/N$ |
| 3. Vận tốc, gia tốc (`c1-van-toc-gia-toc`) | $v = -\omega A\sin(\omega t + \varphi)$; $a = -\omega^2 x$; $v_{\max} = \omega A$; $a_{\max} = \omega^2 A$ | Sai dấu; nhầm tốc độ ($|v|$) với vận tốc ($v$) |
| 4. Bài tập DĐĐH (`c1-van-toc-gia-toc`) | Đọc phương trình, đồ thị $x-t$; hệ thức độc lập $x^2 + \frac{v^2}{\omega^2} = A^2$ | Để máy tính ở chế độ độ (`DEG`) thay vì radian (`RAD`) |
| 5. Động năng, thế năng & Con lắc (`c1-nang-luong`) | $W_đ = \frac{1}{2}mv^2$; $W_t = \frac{1}{2}m\omega^2 x^2 = \frac{1}{2}kx^2$; $W = \frac{1}{2}m\omega^2 A^2 = \frac{1}{2}kA^2$. CLLX: $T = 2\pi\sqrt{\frac{m}{k}}$. Con lắc đơn: $T = 2\pi\sqrt{\frac{l}{g}}$ | Không đổi **cm → m** và **g → kg** khi tính năng lượng (J) |
| 6. Tắt dần, cưỡng bức, cộng hưởng (`c1-tat-dan-cong-huong`) | Điều kiện cộng hưởng: $f_{\text{cưỡng bức}} = f_0$ (hoặc $\omega = \omega_0$) | Nhầm tần số riêng $f_0$ với tần số ngoại lực |
| 7. Bài tập chuyển hoá năng lượng (`c1-nang-luong`) | Bảo toàn $W = W_đ + W_t$; chu kì biến thiên $W_đ, W_t$: $T' = T/2$, $f' = 2f$ | Cho rằng động năng biến thiên cùng chu kì $T$ với li độ |

### 3.5. Chương 2: Sóng (MVP — Trọng tâm Cuối kì I)

| Bài | Công thức & kĩ năng lõi | Lỗi / bẫy hay gặp |
| --- | --- | --- |
| 8. Mô tả sóng & PT sóng (`c2-mo-ta-song`) | $\lambda = vT = \frac{v}{f}$; $\Delta\varphi = \frac{2\pi d}{\lambda}$; $I = \frac{P}{S}$ (W/m²); PT sóng từ $O$ đến $M$ cách $d$: $u_M = A\cos\left(\omega t - \frac{2\pi d}{\lambda}\right)$; $v_{\max} = \omega A$; đỉnh 1 → đỉnh $n$: $(n-1)\lambda$; mẹo từ $u = A\cos(\omega t - ax)$: $v = \frac{\omega}{a}$ | Nhầm $v$ với $v_{\max}$; lấy $n\lambda$ thay vì $(n-1)\lambda$; nhầm cùng/ngược/vuông pha |
| 9. Sóng ngang, dọc, năng lượng (`c2-song-ngang-doc`) | Sóng ngang ($\perp$ phương truyền); sóng dọc ($\parallel$ phương truyền); sóng cơ **không** truyền trong chân không; $v_{\text{rắn}} > v_{\text{lỏng}} > v_{\text{khí}}$ | Nghĩ sóng mang phần tử vật chất trôi đi; đọc sót chữ *"không"* |
| 10. Thực hành: tần số sóng âm (`c2-mo-ta-song`) | Đọc chu kì $T$ trên dao động kí điện tử rồi suy $f = 1/T$ | Đọc sai thang thời gian (`ms/div`) |
| 11. Sóng điện từ (`c2-song-dien-tu`) | $c = 3\cdot 10^8\text{ m/s}$; $\lambda = \frac{c}{f}$; sóng ngang, truyền được trong chân không. Bước sóng giảm dần: **Vô tuyến → Hồng ngoại → Ánh sáng nhìn thấy → Tử ngoại → Tia X → Tia gamma** | Sai thứ tự bước sóng vs tần số; quên đổi `kHz` ($\times 10^3$), `MHz` ($\times 10^6$) |
| 12. Giao thoa sóng cơ (`c2-giao-thoa`) *(2 nguồn cùng pha)* | Nguồn kết hợp (cùng $f$, $\Delta\varphi$ không đổi). CĐ: $d_2 - d_1 = k\lambda$; CT: $d_2 - d_1 = (k + 0{,}5)\lambda$ ($k \in \mathbb{Z}$). Trên $S_1 S_2$: CĐ–CĐ hoặc CT–CT liên tiếp là $\frac{\lambda}{2}$; CĐ–CT liền kề là $\frac{\lambda}{4}$; số CĐ: $-\frac{L}{\lambda} < k < \frac{L}{\lambda}$ | Nhầm giao thoa 2 nguồn với độ lệch pha 1 nguồn ($\Delta\varphi = \frac{2\pi d}{\lambda}$) |
| 12b. Giao thoa khe Young (`c2-giao-thoa`) | $i = \frac{\lambda D}{a}$ (**mẹo đơn vị:** $\lambda(\mu\text{m}), a(\text{mm}), D(\text{m}) \Rightarrow i(\text{mm})$). Vân sáng bậc $k$: $x_s = \pm ki$. Vân tối thứ $n$: $x_t = \pm(n - 0{,}5)i$ *(tức $k = n - 1$)*. Khoảng cách 2 vân: cùng phía → **trừ**, khác phía → **cộng** | Thay nhầm $(n + 0{,}5)i$ cho "vân tối thứ $n$"; quên đổi `nm → μm` ($\div 1000$) |
| 13. Sóng dừng (`c2-song-dung`) | **2 đầu cố định:** $L = n\frac{\lambda}{2}$ (bụng $= n$, nút $= n+1$). **1 đầu cố định – 1 đầu tự do:** $L = (2n+1)\frac{\lambda}{4}$ (bụng $=$ nút $= n+1$). Nút–nút / bụng–bụng: $\frac{\lambda}{2}$; nút–bụng: $\frac{\lambda}{4}$; bụng 1 → bụng $k$: $(k-1)\frac{\lambda}{2}$ | Đếm nhầm bụng/nút; quên kiểm tra 2 đầu cố định hay 1 đầu tự do |
| 14. Bài tập tổng hợp về sóng | Phối hợp bài 8–13, đồ thị $u-x$, bài kẹp khoảng tần số $f_{\min} \le f \le f_{\max}$ | Dừng ở $k$ thập phân mà không chặn hai đầu khoảng |
| 15. Thực hành: tốc độ truyền âm (`c2-song-dung`) | Sóng dừng trong ống khí (1 đầu kín, 1 đầu hở) | Bỏ qua sai số phép đo và đơn vị |

### 3.6. Cấu trúc mở rộng HK2 (Bản 2 — Thiết kế sẵn schema, chưa biên soạn ở MVP)

- **Chương 3: Điện trường** (Bài 16–21): $F = k\frac{|q_1 q_2|}{\varepsilon r^2}$; $E = \frac{F}{|q|} = k\frac{|Q|}{\varepsilon r^2}$; $E = \frac{U}{d}$; $A = qEd$; $V = \frac{W}{q}$, $U = V_M - V_N$; $C = \frac{Q}{U}$, $W = \frac{1}{2}CU^2$, ghép tụ.
- **Chương 4: Dòng điện, mạch điện** (Bài 22–26): $I = \frac{\Delta q}{\Delta t} = Snve$; $I = \frac{U}{R}$, $R = \rho\frac{l}{S}$; $I = \frac{\xi}{R + r}$, $U = \xi - Ir$; $A = UIt$, $P = UI$, $Q = RI^2 t$; đồ thị $U-I$ đo $\xi, r$.

### 3.7. Quy mô ngân hàng câu hỏi & Tỉ lệ mức độ

- **Tỉ lệ độ khó phân biệt rõ 2 mục tiêu:**
  - **Luyện tập gỡ gốc:** `50% Biết` · `35% Hiểu` · `15% Vận dụng`.
  - **Đề thi thử chuẩn trường 2026–2027 (GKI & CKI):** **`40% Biết (4,0đ) · 30% Hiểu (3,0đ) · 30% Vận dụng (3,0đ)`**.
- **Ưu tiên độ dày câu hỏi theo trọng số điểm của 2 ma trận:**
  - **Giữa kì I:** `c1-nang-luong` (**37,5%**) + `c1-van-toc-gia-toc` (**25%**) = **62,5% tổng điểm**.
  - **Cuối kì I:** `c2-mo-ta-song` (**37,5%**) + `c2-giao-thoa` (**35%**) = **72,5% tổng điểm**.
- **Bản cấp tốc HK1 (MVP):**
  - **~130 câu luyện tập** (~13 bài lý thuyết/bài tập × 10 câu/bài, ưu tiên kết hợp `ParametricTemplate` sinh tham số để học sinh không học thuộc đáp án và giảm công duyệt tay).
  - **40 câu riêng biệt (`examPoolOnly: true`) cho 2 đề thử chuẩn** (`giua-ki-1-2026` & `cuoi-ki-1-2026`).
  - **≥ 25 thẻ Flashcard** sinh trực tiếp từ `src/content/formulas.ts`.
- **Bản đầy đủ cả năm:** ~160–230 thẻ lý thuyết, ~825 câu hỏi.

---

## Phần 4 — Đặc tả chi tiết Tính năng & 2 Ma trận chính thức 2026–2027

### 4.1. Bảng phân pha & Danh sách CẮT khỏi bản đầu

| Giai đoạn | Tính năng đưa vào |
| --- | --- |
| **MVP (Bản 1 — HK1)** | Dashboard + đếm ngược + streak + câu đến hạn ôn · Chặng 0 + Ch.1 + Ch.2 (mở tự do) · Thẻ lý thuyết, ví dụ mẫu từng dòng, bài điền 1 bước · Luyện cụm 5 câu (4 dạng bài, gợi ý 3 nấc, lời giải 4 bước + giải thích từng đáp án sai, tag lỗi 1 chạm, Bookmark, Sticky Note, Báo lỗi) · 2 Đề thử chính thức GKI/CKI (`tfScoring: "bac_thang"`) · Sổ công thức + Flashcard 3D + Unit Converter dùng chung dữ liệu · Import đề cương JSON an toàn + prompt mẫu · Mô phỏng SVG/Canvas (Dao động, Sóng dừng, Khe Young) · IndexedDB (`Dexie`) + Sao lưu/Khôi phục JSON · PWA Offline + Dark/Light đạt WCAG 2.2 AA |
| **Bản 2 (Mở rộng)** | Chương 3 (Điện trường) & Chương 4 (Dòng điện) + mô phỏng đường sức & mạch điện · Chế độ cấp tốc 7 ngày tự lập lịch · Trang quản trị soạn/duyệt câu hỏi · Đọc to thẻ lý thuyết (TTS) |
| **Bản 3 (Nâng cấp)** | Tài khoản & đồng bộ đa thiết bị · Gia sư AI (API qua server, giới hạn lượt/ngày, gắn nhãn AI, chỉ bám bài đã duyệt) · Giao bài lớp học · Huy hiệu (**không xếp hạng công khai**) |
| **✂ Cắt khỏi bản đầu** | **Pomodoro**, **âm thanh nền / nhạc lo-fi** *(tránh phân tâm & bản quyền)*, **gia sư AI**, **đọc to**, **huy hiệu**, **tài khoản**, **lớp học**. |

### 4.2. Sáu module cốt lõi bản MVP

1. **Trang tổng quan (Dashboard) & Banner an toàn:**
   - 3 trọng tâm rõ ràng: **(1) Nút chính `"Học tiếp"`**, **(2) Thẻ `"Câu đến hạn ôn hôm nay"`**, **(3) Đếm ngược ngày thi** + *Việc nên làm hôm nay* + *Streak*.
   - Lối vào rõ ràng tới **Thi thử** (chọn *Giữa kì I* hoặc *Cuối kì I*) ngay trên Trang chủ.
   - Thống kê tiến độ từng chuyên đề (%), tỉ lệ đúng lần đầu, và **kĩ năng yếu nhất** theo tag lỗi.
   - **Banner cảnh báo tự động:** phát hiện **Zalo / Messenger in-app browser** (nhắc mở bằng Chrome/Safari); nhắc **Safari iOS** có thể xóa bộ nhớ sau 7 ngày không mở nếu chưa cài lên Màn hình chính (kèm nút hướng dẫn cài PWA & xuất file sao lưu).

2. **Sổ tay Công thức, Flashcard 3D & Bộ đổi đơn vị nhanh (Quick Drawer):**
   - Mở dạng ngăn kéo khi đang học/luyện; **đóng lại phải giữ nguyên câu đang làm và đáp án đã chọn**. **Tự ẩn hoàn toàn trong lúc thi thử.**
   - Dùng chung 1 file `src/content/formulas.ts` cho cả Sổ tay công thức và Flashcard 3D.
   - **Flashcard 3D:** mặt trước (tên khái niệm / câu hỏi ngắn / đơn vị), mặt sau (công thức KaTeX + mẹo nhớ); 3 nút đánh giá **Chưa nhớ** (lặp sớm) / **Tạm nhớ** / **Đã thuộc**.
   - **Unit Converter Mini:** đầy đủ các cặp ở mục 3.1 (gồm cả `g ↔ kg`, `phút ↔ s`).

3. **Chế độ Luyện tập "Chống mất gốc" (Guided Practice Mode):**
   - Bộ lọc: Chuyên đề (`topicId`), Mức độ (`Biết / Hiểu / Vận dụng`), Dạng bài (`4 dạng`), Trạng thái (`Chưa làm / Đã sai / Đã đánh dấu / Cần ôn lại`).
   - Chia cụm **5 câu/lượt**, có **Gợi ý 3 nấc**.
   - Đủ 4 dạng chuẩn GDPT 2018; lời giải 4 bước linh hoạt (câu lý thuyết được bỏ Bước 2 & 3) + giải thích riêng từng đáp án sai / ý Đ-S.
   - Tiện ích trên từng câu: Bookmark, Sticky Note, Tag nguyên nhân sai 1 chạm, nút Báo lỗi.

4. **Chế độ Thi thử chính thức 2026–2027 (Mock Exam Mode):**
   - Mặc định **`tfScoring: "bac_thang"`** *(1 ý đúng = `0,1đ`, 2 ý = `0,25đ`, 3 ý = `0,5đ`, 4 ý = `1,0đ`)*. Có thể đổi sang `"deu"` (`0,25đ/ý`) trong tùy chọn nâng cao.
   - **Tự luận:** Máy không tự chấm; màn kết quả **tách bạch `Điểm máy chấm (tối đa 7,0)` + `Điểm tự chấm theo rubric (tối đa 3,0)`**.
   - **Đồng hồ bền vững:** lưu `endTime` vào IndexedDB → tải lại trang không mất bài hay thời gian; cảnh báo đỏ `< 5 phút`; hỏi xác nhận trước khi nộp; tự nộp khi hết giờ.
   - **Ẩn toàn bộ công cụ trợ giúp** (Sổ công thức, Đổi đơn vị, Gợi ý, Ghi chú cá nhân) khi đang thi.
   - **Question Palette 4 trạng thái** *(màu + icon/nhãn)*: *Chưa làm*, *Làm dở* (câu Đúng/Sai mới tick 1–3 ý), *Đã làm*, *Cắm cờ Xem lại*.

   **Bảng tóm tắt 2 mẫu đề chính thức 2026–2027 (+ 1 mẫu tham khảo):**

| Mẫu đề | Nhiều lựa chọn | Đúng/Sai (4 ý, bậc thang) | Trả lời ngắn | Tự luận | Thời gian |
| --- | --- | --- | --- | --- | --- |
| **Giữa kì I 2026–2027** (`giua-ki-1-2026`) | 12 câu (3,0đ) | 2 câu (2,0đ) | 4 câu (2,0đ) | 2 bài × 3 ý × 0,5đ (3,0đ) | 45 phút |
| **Cuối kì I 2026–2027** (`cuoi-ki-1-2026`) | 12 câu (3,0đ) | 2 câu (2,0đ) | 4 câu (2,0đ) | 2 bài × 3 ý × 0,5đ (3,0đ) | 45 phút |
| **Kiểu tốt nghiệp THPT** *(tham khảo)* | 18 câu (4,5đ) | 4 câu (4,0đ) | 6 câu (1,5đ, tối đa 4 ký tự) | Không có | 50 phút |

   **Ma trận A — Chính thức Giữa kì I 2026–2027 (100% Chủ đề 1: Dao động · `40B – 30H – 30VD`):**

| Đơn vị kiến thức (`topicId`) | Nhiều lựa chọn (0,25đ) | Đúng/Sai (bậc thang) | Trả lời ngắn (0,5đ) | Tự luận (0,5đ/ý) | Điểm / Tỉ lệ |
| --- | --- | --- | --- | --- | --- |
| Dao động điều hoà (`c1-dddh`) | 2 Biết | — | 1 Hiểu | `1a` (Biết) | **1,50đ (15%)** |
| Mô tả DĐĐH (`c1-mo-ta`) | 2 Biết, 1 VD | — | 1 VD | `1b` (Hiểu) | **1,75đ (17,5%)** |
| Vận tốc, gia tốc (`c1-van-toc-gia-toc`) | 2 Biết | 1 câu (`1B–2H–1VD`) | 1 Hiểu | `1c` (VD) | **2,50đ (25%)** |
| Động năng, thế năng, năng lượng (`c1-nang-luong`) | 2 Biết, 1 VD | 1 câu (`1B–2H–1VD`) | 1 VD | `2a`(B)+`2b`(H)+`2c`(VD) | **3,75đ (37,5%)** |
| Tắt dần, cưỡng bức, cộng hưởng (`c1-tat-dan-cong-huong`) | 2 Biết | — | — | — | **0,50đ (5%)** |
| **Tổng cộng** | **10B, 2VD = 3,0đ** | **2B, 4H, 2VD = 2,0đ** | **2H, 2VD = 2,0đ** | **2B, 2H, 2VD = 3,0đ** | **10,0đ (100%)** |

   **Ma trận B — Chính thức Cuối kì I 2026–2027 (100% Chủ đề 2: Sóng · `40B – 30H – 30VD`):**

| Đơn vị kiến thức (`topicId`) | Nhiều lựa chọn (0,25đ) | Đúng/Sai (bậc thang) | Trả lời ngắn (0,5đ) | Tự luận (0,5đ/ý) | Điểm / Tỉ lệ |
| --- | --- | --- | --- | --- | --- |
| Mô tả sóng (`c2-mo-ta-song`) | 2 Biết, 1 VD | 1 câu (`1B–2H–1VD`) | 1 VD | `1a`(B)+`1b`(H)+`1c`(VD) | **3,75đ (37,5%)** |
| Sóng ngang, dọc, truyền năng lượng (`c2-song-ngang-doc`) | 2 Biết | — | 1 Hiểu | — | **1,00đ (10%)** |
| Sóng điện từ (`c2-song-dien-tu`) | 2 Biết | — | 1 Hiểu | — | **1,00đ (10%)** |
| Giao thoa sóng (`c2-giao-thoa`) | 2 Biết | 1 câu (`1B–2H–1VD`) | 1 VD | `2a`(B)+`2b`(H)+`2c`(VD) | **3,50đ (35%)** |
| Sóng dừng (`c2-song-dung`) | 2 Biết, 1 VD | — | — | — | **0,75đ (7,5%)** |
| **Tổng cộng** | **10B, 2VD = 3,0đ** | **2B, 4H, 2VD = 2,0đ** | **2H, 2VD = 2,0đ** | **2B, 2H, 2VD = 3,0đ** | **10,0đ (100%)** |

   *(Ghi chú minh bạch: Trong ảnh in gốc của trường, cột "Tổng số lệnh hỏi" có vài lỗi cộng đánh máy nhỏ — CKI dòng Giao thoa sóng in `2` VD thay vì `3`; GKI dòng Mô tả DĐĐH in `1` VD thay vì `2` và dòng Năng lượng in `3B, 3VD` thay vì `4B, 4VD`. Tổng điểm và % điểm mọi dòng/cột đều khớp `100,0%`; app bám chính xác từng ô lệnh hỏi).*

   **Cấu hình JSON đầy đủ cho 2 đề thử (`src/content/mock-exams/configs.json`):**

```json
[
  {
    "id": "giua-ki-1-2026",
    "title": "Đề kiểm tra Giữa kì I · Vật lí 11 (2026–2027)",
    "durationMinutes": 45,
    "tfScoring": "bac_thang",
    "matrixSlots": [
      { "topicId": "c1-dddh", "type": "multiple_choice", "difficulty": "biet", "count": 2, "pointsPerItem": 0.25 },
      { "topicId": "c1-dddh", "type": "short_answer", "difficulty": "hieu", "count": 1, "pointsPerItem": 0.5 },
      { "topicId": "c1-mo-ta", "type": "multiple_choice", "difficulty": "biet", "count": 2, "pointsPerItem": 0.25 },
      { "topicId": "c1-mo-ta", "type": "multiple_choice", "difficulty": "van_dung", "count": 1, "pointsPerItem": 0.25 },
      { "topicId": "c1-mo-ta", "type": "short_answer", "difficulty": "van_dung", "count": 1, "pointsPerItem": 0.5 },
      { "topicId": "c1-van-toc-gia-toc", "type": "multiple_choice", "difficulty": "biet", "count": 2, "pointsPerItem": 0.25 },
      { "topicId": "c1-van-toc-gia-toc", "type": "true_false", "difficulty": "hieu", "count": 1, "pointsPerItem": 1.0, "statementLevels": ["biet", "hieu", "hieu", "van_dung"] },
      { "topicId": "c1-van-toc-gia-toc", "type": "short_answer", "difficulty": "hieu", "count": 1, "pointsPerItem": 0.5 },
      { "topicId": "c1-nang-luong", "type": "multiple_choice", "difficulty": "biet", "count": 2, "pointsPerItem": 0.25 },
      { "topicId": "c1-nang-luong", "type": "multiple_choice", "difficulty": "van_dung", "count": 1, "pointsPerItem": 0.25 },
      { "topicId": "c1-nang-luong", "type": "true_false", "difficulty": "hieu", "count": 1, "pointsPerItem": 1.0, "statementLevels": ["biet", "hieu", "hieu", "van_dung"] },
      { "topicId": "c1-nang-luong", "type": "short_answer", "difficulty": "van_dung", "count": 1, "pointsPerItem": 0.5 },
      { "topicId": "c1-tat-dan-cong-huong", "type": "multiple_choice", "difficulty": "biet", "count": 2, "pointsPerItem": 0.25 },
      { "topicId": "c1-dddh", "type": "essay", "difficulty": "hieu", "count": 1, "pointsPerItem": 1.5, "partLabels": ["1a", "1b", "1c"], "partTopics": ["c1-dddh", "c1-mo-ta", "c1-van-toc-gia-toc"], "partLevels": ["biet", "hieu", "van_dung"] },
      { "topicId": "c1-nang-luong", "type": "essay", "difficulty": "hieu", "count": 1, "pointsPerItem": 1.5, "partLabels": ["2a", "2b", "2c"], "partTopics": ["c1-nang-luong", "c1-nang-luong", "c1-nang-luong"], "partLevels": ["biet", "hieu", "van_dung"] }
    ]
  },
  {
    "id": "cuoi-ki-1-2026",
    "title": "Đề kiểm tra Cuối kì I · Vật lí 11 (2026–2027)",
    "durationMinutes": 45,
    "tfScoring": "bac_thang",
    "matrixSlots": [
      { "topicId": "c2-mo-ta-song", "type": "multiple_choice", "difficulty": "biet", "count": 2, "pointsPerItem": 0.25 },
      { "topicId": "c2-mo-ta-song", "type": "multiple_choice", "difficulty": "van_dung", "count": 1, "pointsPerItem": 0.25 },
      { "topicId": "c2-mo-ta-song", "type": "true_false", "difficulty": "hieu", "count": 1, "pointsPerItem": 1.0, "statementLevels": ["biet", "hieu", "hieu", "van_dung"] },
      { "topicId": "c2-mo-ta-song", "type": "short_answer", "difficulty": "van_dung", "count": 1, "pointsPerItem": 0.5 },
      { "topicId": "c2-song-ngang-doc", "type": "multiple_choice", "difficulty": "biet", "count": 2, "pointsPerItem": 0.25 },
      { "topicId": "c2-song-ngang-doc", "type": "short_answer", "difficulty": "hieu", "count": 1, "pointsPerItem": 0.5 },
      { "topicId": "c2-song-dien-tu", "type": "multiple_choice", "difficulty": "biet", "count": 2, "pointsPerItem": 0.25 },
      { "topicId": "c2-song-dien-tu", "type": "short_answer", "difficulty": "hieu", "count": 1, "pointsPerItem": 0.5 },
      { "topicId": "c2-giao-thoa", "type": "multiple_choice", "difficulty": "biet", "count": 2, "pointsPerItem": 0.25 },
      { "topicId": "c2-giao-thoa", "type": "true_false", "difficulty": "hieu", "count": 1, "pointsPerItem": 1.0, "statementLevels": ["biet", "hieu", "hieu", "van_dung"] },
      { "topicId": "c2-giao-thoa", "type": "short_answer", "difficulty": "van_dung", "count": 1, "pointsPerItem": 0.5 },
      { "topicId": "c2-song-dung", "type": "multiple_choice", "difficulty": "biet", "count": 2, "pointsPerItem": 0.25 },
      { "topicId": "c2-song-dung", "type": "multiple_choice", "difficulty": "van_dung", "count": 1, "pointsPerItem": 0.25 },
      { "topicId": "c2-mo-ta-song", "type": "essay", "difficulty": "hieu", "count": 1, "pointsPerItem": 1.5, "partLabels": ["1a", "1b", "1c"], "partTopics": ["c2-mo-ta-song", "c2-mo-ta-song", "c2-mo-ta-song"], "partLevels": ["biet", "hieu", "van_dung"] },
      { "topicId": "c2-giao-thoa", "type": "essay", "difficulty": "hieu", "count": 1, "pointsPerItem": 1.5, "partLabels": ["2a", "2b", "2c"], "partTopics": ["c2-giao-thoa", "c2-giao-thoa", "c2-giao-thoa"], "partLevels": ["biet", "hieu", "van_dung"] }
    ]
  }
]
```

5. **Mục "Đề cương của tôi" (Import JSON an toàn):**
   - Có nút **"Sao chép prompt chuyển đề cương → JSON"** (lấy trực tiếp từ template ở mục 6.6).
   - Quy trình 4 bước: **Dán/tải JSON → Kiểm tra Zod + dò lỗi LaTeX từng câu → Xem trước → Xác nhận nhập**.
   - **Bộ dò lỗi LaTeX (`latex-guard.ts`):** phát hiện chuỗi JSON thô chứa `\lambda`, `\frac`, `\text`, `\nu`, `\rho`, `\beta`, `\varphi`, `\omega` viết thiếu `\\` (vốn làm lỗi parse hoặc âm thầm đổi thành ký tự điều khiển `\f, \t, \n, \r, \b`).
   - **Chống trùng `id`** (tùy chọn *Gắn tiền tố mới* / *Bỏ qua* / *Ghi đè*), **tuyệt đối không render HTML thô** (`KaTeX trust: false`).
   - Dữ liệu đề cương trường chỉ lưu cục bộ trên máy người nhập, không phát hành lại.

6. **Mô phỏng tương tác tự viết (SVG / Canvas, nhẹ & offline):**
   - **Ch.1 — Dao động điều hòa:** thanh trượt $A, \omega, \varphi$; vật chuyển động đồng bộ đồ thị $x-t$ (và tùy chọn $v-t$).
   - **Ch.2 — Sóng dừng:** đổi tần số/số bó sóng, chọn *2 đầu cố định* vs *1 đầu tự do*, đánh dấu rõ bụng và nút.
   - **Ch.2 — Giao thoa khe Young:** đổi $\lambda$ ($\mu$m), $a$ (mm), $D$ (m) → xem trực tiếp khoảng vân $i$ và vân sáng/tối trên màn.

---

## Phần 5 — Thiết kế UI/UX, Di động 360 px, Routing & Bảng màu WCAG 2.2 AA

### 5.1. Nguyên tắc Mobile-first (360 px) & Bản đồ điều hướng (Routing)

- Chữ nội dung `≥ 16 px` (`1rem`), vùng bấm mọi nút tương tác `≥ 44 × 44 px`.
- Bottom Nav 4 tab (`Học · Luyện · Công thức · Tôi`) có `padding-bottom: env(safe-area-inset-bottom)`. Nút **Thi thử** đặt nổi bật ở Trang chủ và header desktop.
- Đóng gói font `Be Vietnam Pro` và font `KaTeX` cục bộ trong app để chạy offline thật; hiệu ứng `< 300 ms`, tôn trọng `prefers-reduced-motion`.

| Đường dẫn (Route) | Màn hình | Bottom Nav | Công cụ trợ giúp |
| --- | --- | --- | --- |
| `/` | Trang chủ (Học tiếp, câu đến hạn, đếm ngược, lối vào Thi thử, Streak) | Hiện | Có |
| `/chan-doan` | Chẩn đoán đầu vào (18 câu, nút `"Em chưa biết"`) | Ẩn | Ẩn |
| `/hoc` | Bản đồ lộ trình Chặng 0 + Ch.1 + Ch.2 (mở tự do) | Hiện (`Học`) | Có |
| `/hoc/:chapterId/:lessonId` | Học 1 bài theo 7 bước + Mô phỏng tích hợp | Ẩn | Có (Quick Drawer) |
| `/luyen` | Luyện tập cụm 5 câu + bộ lọc đa chiều + Sổ câu sai | Hiện (`Luyện`) | Có (Quick Drawer) |
| `/thi` | Chọn mẫu đề thử (`giua-ki-1-2026`, `cuoi-ki-1-2026`) & xem lịch sử điểm | Hiện | Có |
| `/thi/:sessionId` | Phòng thi (`endTime`, Palette 4 trạng thái, xác nhận nộp) | **Ẩn** | **Ẩn hoàn toàn** |
| `/cong-thuc` | Sổ tay công thức + Unit Converter Mini | Hiện (`Công thức`) | Có |
| `/flashcard` | Flashcard 3D lật thẻ (dùng chung `formulas.ts`) | Hiện (`Công thức`) | Có |
| `/de-cuong` | *"Đề cương của tôi"* (Import JSON + Prompt mẫu + xem trước) | Hiện (`Tôi`) | Có |
| `/toi` | Cài đặt ngày thi, Dark/Light, cỡ chữ, Sao lưu/Khôi phục JSON, Báo lỗi | Hiện (`Tôi`) | Có |

### 5.2. Ma trận trạng thái UI bắt buộc

| Trạng thái | Cách xử lí chuẩn |
| --- | --- |
| **Empty (Trống)** | Nêu rõ lí do và 1 nút hành động tiếp theo (VD: *"Chưa có câu sai nào — Làm ngay 1 cụm 5 câu"*). |
| **Loading (Đang tải)** | Skeleton phẳng nhẹ; **không** dùng spinner treo toàn màn khi dữ liệu nằm sẵn trong IndexedDB. |
| **Error Boundary** | Bắt lỗi React runtime, hiển thị thông báo tiếng Việt thân thiện + nút *Tải lại* và nút *Xuất sao lưu khẩn cấp*. |
| **Offline Banner** | Nhắc nhẹ *"Đang học ngoại tuyến — tiến độ vẫn lưu an toàn trên máy"*. |
| **PWA Update Banner** | Dùng `registerType: 'prompt'` hiện nút **"Có bản mới — Cập nhật"**. **CẤM tự động reload** khi người dùng đang ở `/thi/:sessionId` hoặc đang soạn thảo JSON. |

### 5.3. Bảng màu đạt chuẩn tương phản WCAG 2.2 AA (≥ 4,5:1) trên CẢ nền trang lẫn nền thẻ

> Đã kiểm chứng bằng công thức độ chói WCAG 2.2 trên **nền trang** và **nền thẻ** của cả hai chế độ:

| Vai trò | Light (`#F8FAFC` / thẻ `#FFFFFF`) | Tỉ lệ Light (trang / thẻ) | Dark (`#020617` / thẻ `#0F172A`) | Tỉ lệ Dark (trang / thẻ) |
| --- | --- | --- | --- | --- |
| **Chính / Chương 1** | `#4F46E5` | **6,01 / 6,29** | `#818CF8` | **6,76 / 5,98** |
| **Chương 2 (Sóng)** | `#0E7490` | **5,12 / 5,36** | `#22D3EE` | **11,16 / 9,88** |
| **Chương 3 (Điện trường)** | `#B45309` | **4,80 / 5,02** | `#FBBF24` | **12,08 / 10,69** |
| **Chương 4 (Dòng điện)** | `#BE185D` | **5,77 / 6,04** | `#F472B6` | **7,62 / 6,74** |
| **Đúng (Success)** | `#15803D` | **4,79 / 5,02** | `#4ADE80` | **11,58 / 10,25** |
| **Sai (Error)** | `#DC2626` | **4,62 / 4,83** | `#F87171` | **7,29 / 6,45** |
| **Cảnh báo / Bẫy / Đổi đơn vị** | `#B45309` | **4,80 / 5,02** | `#FCD34D` | **13,99 / 12,38** |
| **Chữ chính** | `#0F172A` | **17,06 / 17,85** | `#F1F5F9` | **18,41 / 16,30** |

- Trạng thái Đúng / Sai / Làm dở / Đã đánh dấu luôn kèm **icon Lucide + nhãn chữ** (không chỉ dựa vào màu).

### 5.4. Bàn phím, LaTeX & Phím tắt an toàn

- **KaTeX trên 360 px:** Bọc công thức display trong khung `overflow-x: auto`, ngắt dòng chủ động với công thức dài, **để chữ tiếng Việt bên ngoài `$...$`** để tránh lỗi dấu hoặc tràn khung.
- **Ô nhập số trên iPhone:** Gắn thanh nút phụ trợ ngay dưới ô nhập gồm `±`, `,`, và `×10ⁿ` (do bàn phím `decimal` trên iOS thiếu dấu `-`).
- **Phím tắt máy tính:** `A / B / C / D` chọn đáp án, `Enter` kiểm tra, `← / →` chuyển câu. **Vô hiệu hóa hoàn toàn** khi focus ở `<input>`, `<textarea>`, `<select>`, hoặc `contenteditable`.

---

## Phần 6 — Kiến trúc kỹ thuật, Schema TypeScript, Dexie DB & Bộ ví dụ JSON chuẩn

### 6.1. Tech Stack

- React + Vite + TypeScript + Tailwind CSS + Lucide React
- KaTeX (`trust: false`, `strict: 'warn'`)
- Zod (validate toàn bộ JSON nội dung & JSON import từ người dùng)
- Dexie (IndexedDB) + `vite-plugin-pwa` (`registerType: 'prompt'`)
- SVG / Canvas thuần (mô phỏng & đồ thị tự vẽ từ `figure`)
- Vitest + `scripts/verify-content.ts`
- Hosting tĩnh (Vercel / Netlify / Cloudflare Pages)

### 6.2. Cấu trúc thư mục thống nhất

```text
vatli11-app/
├── public/                     # Manifest, icon PWA
├── src/
│   ├── assets/fonts/           # Be Vietnam Pro & KaTeX (đóng gói offline)
│   ├── components/             # Button, Card, Formula, NumberInput, BottomNav, Drawer, ErrorBoundary
│   ├── content/
│   │   ├── schemas.ts          # Toàn bộ Zod schemas & TypeScript types duy nhất
│   │   ├── formulas.ts         # Dùng chung cho Sổ công thức & Flashcard 3D
│   │   ├── chuong-0/           # lessons.json, questions.json
│   │   ├── chuong-1/           # lessons.json, questions.json (Dao động)
│   │   ├── chuong-2/           # lessons.json, questions.json (Sóng)
│   │   └── mock-exams/         # configs.json (GKI & CKI 2026–2027), exam-questions.json
│   ├── features/
│   │   ├── dashboard/          # Trang chủ, đếm ngược, streak, cảnh báo Zalo/Safari
│   │   ├── diagnostic/         # Chẩn đoán đầu vào (có 'Em chưa biết')
│   │   ├── lesson/             # 7 bước bài học, ví dụ mẫu, điền 1 bước
│   │   ├── practice/           # Cụm 5 câu, gợi ý 3 nấc, lời giải 4 bước, tag lỗi
│   │   ├── mock-exam/          # Thi thử endTime, Palette 4 trạng thái, tách điểm 7/3
│   │   ├── formulas/           # Quick Drawer, Flashcard 3D, Unit Converter
│   │   ├── custom-import/      # "Đề cương của tôi" (Zod + dò LaTeX + preview + prompt mẫu)
│   │   └── settings/           # Theme, cỡ chữ, sao lưu/khôi phục JSON, báo lỗi
│   ├── hooks/                  # useExamTimer, useHotkeys, useProgress, useTheme, useStreak
│   ├── lib/
│   │   ├── db.ts               # Dexie schema + migration theo schemaVersion
│   │   ├── grading.ts          # Chấm 4 dạng câu, tfScoring ('bac_thang' | 'deu'), rounding
│   │   ├── mastery.ts          # Tính độ nắm vững theo lần làm đầu
│   │   ├── spaced-repetition.ts# Lịch ôn co theo daysUntilExam (UTC+7)
│   │   ├── latex-guard.ts      # Phát hiện LaTeX thiếu \\ trong chuỗi JSON thô
│   │   ├── number-parse.ts     # Đọc số ',', '.', dấu ±, ×10^n, maxChars
│   │   └── backup.ts           # Xuất/nhập file sao lưu JSON (merge/overwrite)
│   └── simulations/            # dao-dong/, song-dung/, khe-young/ (HK2: dien-truong/, mach-dien/)
├── scripts/
│   └── verify-content.ts       # Kiểm Zod + giải lại tự động + xuất bảng duyệt cho giáo viên
└── tests/                      # Unit tests Vitest
```

### 6.3. Toàn bộ TypeScript Interfaces chuẩn duy nhất (`src/content/schemas.ts`)

```typescript
export type ChapterId = 'ch0' | 'ch1' | 'ch2' | 'ch3' | 'ch4';
export type Difficulty = 'biet' | 'hieu' | 'van_dung';
export type QuestionType = 'multiple_choice' | 'true_false' | 'short_answer' | 'essay';
export type TfScoringMode = 'bac_thang' | 'deu';
export type ErrorReason = 'doi-don-vi' | 'chon-cong-thuc' | 'bien-doi' | 'bam-may' | 'doc-de';
export type SkillTag = ErrorReason | 'doc-do-thi' | 'ly-thuyet';

// Discriminated union chặt chẽ cho hình vẽ/đồ thị (không dùng Record mơ hồ)
export type QuestionFigure =
  | { kind: 'xt'; A: number; T: number; phiRad: number; unitX: 'cm' | 'm'; cycles?: number; caption?: string }
  | { kind: 'vx'; A: number; omega: number; unitX: 'cm' | 'm'; unitV: 'cm/s' | 'm/s'; caption?: string }
  | { kind: 'ux'; A: number; lambda: number; unitU: 'cm' | 'mm'; unitX: 'cm' | 'm'; cycles?: number; caption?: string }
  | { kind: 'song-dung'; L: number; lambda: number; ends: 'two_fixed' | 'one_free'; unit: 'cm' | 'm'; caption?: string }
  | { kind: 'giao-thoa'; S1S2: number; lambda: number; unit: 'cm' | 'm'; caption?: string }
  | { kind: 'young'; lambdaUm: number; aMm: number; Dm: number; caption?: string }
  | { kind: 'mach-dien'; emf: number; r: number; R: number; topology: 'series' | 'parallel'; caption?: string };

export interface QuestionOption {
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
  explanation: string;
}

export interface TrueFalseStatement {
  key: 'a' | 'b' | 'c' | 'd';
  text: string;
  answer: boolean;
  level: Difficulty;
  explanation: string;
}

export interface QuestionSolution {
  formulaAndUnits: string;       // Bước 1: bắt buộc
  summaryAndConversion?: string; // Bước 2: được bỏ ở câu lý thuyết
  calculation?: string;          // Bước 3: được bỏ ở câu lý thuyết
  finalAnswerAndTrap: string;    // Bước 4: bắt buộc
}

export interface RubricItem {
  label: string;                 // VD: "1a", "1b", "1c"
  topicId?: string;
  level: Difficulty;
  criterion: string;
  points: number;
}

export interface Question {
  id: string;
  lessonId: string;
  chapter: ChapterId;
  topicId: string;               // Khớp 1–1 bảng ánh xạ mục 3.2
  topic: string;
  difficulty: Difficulty;
  type: QuestionType;
  skills: SkillTag[];
  prompt: string;
  figure?: QuestionFigure;
  options?: QuestionOption[];
  statements?: TrueFalseStatement[];
  correctAnswer: 'A' | 'B' | 'C' | 'D' | [boolean, boolean, boolean, boolean] | number | string;
  unit?: string;
  rounding?: { decimals: number; tolerance?: number; maxChars?: number };
  rubric?: RubricItem[];
  hints: [string, string, string];
  solution: QuestionSolution;
  reviewed: boolean;
  version: number;
  source: 'builtin' | 'parametric' | 'custom_import';
  examPoolOnly?: boolean;        // true = chỉ dùng cho đề thử, không lộ khi luyện
}

export interface ParametricTemplate {
  id: string;
  topicId: string;
  type: Exclude<QuestionType, 'essay'>;
  difficulty: Difficulty;
  paramRanges: Record<string, { min: number; max: number; step: number }>;
  generate: (params: Record<string, number>) => Question;
  verify: (q: Question, params: Record<string, number>) => boolean;
}

export interface FormulaItem {
  id: string;
  chapter: ChapterId;
  topicId: string;
  title: string;
  latex: string;
  derived?: string[];
  symbols: { symbol: string; meaning: string; unitSI: string }[];
  condition?: string;
  trap?: string;
  flashcardPrompt: string;
  flashcardHint: string;
}

export interface LessonCard {
  id: string;
  title: string;
  body: string;
  formulaId?: string;
  figure?: QuestionFigure;
}

export interface WorkedExample {
  id: string;
  title: string;
  prompt: string;
  lines: { label: string; text: string; highlightUnit?: boolean }[];
  trapNote: string;
}

export interface GuidedFillExercise {
  id: string;
  prompt: string;
  blankLabel: string;            // VD: "Đổi đơn vị khối lượng (kg)"
  expectedAnswer: number | string;
  unit?: string;
  hint: string;
  explanation: string;
}

export interface Lesson {
  id: string;
  chapter: ChapterId;
  topicId: string;
  order: number;
  title: string;
  estimatedMinutes: number;
  warmupIds: [string, string];
  phenomenon: { title: string; description: string; simId?: 'dao-dong' | 'song-dung' | 'khe-young' };
  cards: LessonCard[];
  formulaAnatomyIds: string[];
  workedExamples: WorkedExample[];
  guidedFills: GuidedFillExercise[];
  practiceIds: string[];
  summaryCard: { keyTakeaway: string; topTrap: string };
}

export interface MatrixSlot {
  topicId: string;
  type: QuestionType;
  difficulty: Difficulty;
  count: number;
  pointsPerItem: number;
  statementLevels?: [Difficulty, Difficulty, Difficulty, Difficulty];
  partLabels?: string[];
  partTopics?: string[];
  partLevels?: Difficulty[];
}

export interface MockExamConfig {
  id: 'giua-ki-1-2026' | 'cuoi-ki-1-2026' | string;
  title: string;
  durationMinutes: number;
  tfScoring: TfScoringMode;      // Mặc định: 'bac_thang'
  matrixSlots: MatrixSlot[];
  shortAnswerMaxChars?: number;
}

export interface AttemptRecord {
  id?: number;
  questionId: string;
  questionVersion: number;
  topicId: string;
  answer: 'A' | 'B' | 'C' | 'D' | [boolean, boolean, boolean, boolean] | number | string;
  isCorrect: boolean;
  isFirstAttempt: boolean;
  usedFullHintOrReveal: boolean;
  errorReason?: ErrorReason;
  answeredAt: number;
}

export interface SrsRecord {
  questionId: string;
  questionVersion: number;
  intervalStep: number;
  dueAt: number;
  lastResult: 'wrong' | 'right';
  updatedAt: number;
}

export interface FlashcardSrsRecord {
  formulaId: string;
  rating: 'again' | 'hard' | 'good';
  dueAt: number;
  updatedAt: number;
}

export interface ExamSession {
  id: string;
  configId: string;
  questionIds: string[];
  startedAt: number;
  endTime: number;
  answers: Record<string, string | number | [boolean | null, boolean | null, boolean | null, boolean | null]>;
  flaggedIds: string[];
  submittedAt?: number;
}

export interface ExamResult {
  sessionId: string;
  configId: string;
  machineScore: number;          // Tối đa 7,0 (Phần I + II + III)
  selfGradedScore: number;       // Tối đa 3,0 (Phần IV tự luận)
  totalScore: number;            // Tổng 10,0
  durationSeconds: number;
  byTopic: Record<string, { earned: number; max: number }>;
  submittedAt: number;
}

export interface BackupFile {
  schemaVersion: 1;
  exportedAt: string;
  appVersion: string;
  settings: { examDate?: string; theme: 'system' | 'light' | 'dark'; fontScale: number; tfScoring: TfScoringMode };
  attempts: AttemptRecord[];
  srsQueue: SrsRecord[];
  flashcardSrs: FlashcardSrsRecord[];
  notes: { questionId: string; text: string; updatedAt: number }[];
  bookmarks: { questionId: string; createdAt: number }[];
  examHistory: ExamResult[];
  customQuestions: Question[];
}
```

### 6.4. Thiết kế Dexie IndexedDB (`src/lib/db.ts`) & Chính sách Backup

| Tên bảng (`store`) | Chỉ mục (Dexie schema) | Mục đích |
| --- | --- | --- |
| `attempts` | `++id, questionId, topicId, answeredAt, [questionId+questionVersion]` | Lịch sử từng lần làm, tính Mastery lần đầu & thống kê `errorReason` |
| `srsQueue` | `questionId, dueAt, questionVersion` | Hàng đợi câu sai đến hạn ôn (tự lọc theo `daysUntilExam`) |
| `flashcardSrs` | `formulaId, dueAt` | Trạng thái nhớ thẻ Flashcard 3D |
| `notes` | `questionId, updatedAt` | Ghi chú cá nhân (Sticky Note) |
| `bookmarks` | `questionId, createdAt` | Câu đánh dấu sao |
| `examSessions` | `id, configId, submittedAt` | Phiên thi đang làm dở (`endTime` sống qua reload) |
| `examResults` | `sessionId, configId, submittedAt` | Kết quả đề đã nộp (tách máy chấm / tự chấm) |
| `customQuestions` | `id, chapter, topicId, type` | Câu hỏi nhập từ *"Đề cương của tôi"* |
| `settings` | `key` | `examDate`, `theme`, `fontScale`, `tfScoring`, `schemaVersion`, `streakDays` |

- **Migration:** Khởi tạo ở `db.version(1)`. Mọi lần đổi cấu trúc phải thêm `db.version(N).upgrade(...)` kèm test kiểm tra không mất dữ liệu cũ.
- **Nhập file sao lưu (`BackupFile`):** Validate toàn bộ bằng Zod trước khi ghi vào transaction Dexie. Cho chọn **`merge`** (gộp bản ghi mới nhất theo `updatedAt`/`answeredAt`, không trùng `questionId`) hoặc **`overwrite`** (yêu cầu xác nhận kép trước khi xóa dữ liệu cũ).

### 6.5. Bộ 4 ví dụ JSON mẫu chuẩn (đủ cả 4 dạng bài GDPT 2018 & đúng escape `\\` LaTeX)

#### Dạng 1 — Trắc nghiệm nhiều lựa chọn (`multiple_choice`, đã sửa lỗi `2,5 cm`)
```json
{
  "id": "c1-b01-q004",
  "lessonId": "c1-b01",
  "chapter": "ch1",
  "topicId": "c1-dddh",
  "topic": "Dao động điều hoà",
  "difficulty": "biet",
  "type": "multiple_choice",
  "skills": ["chon-cong-thuc", "doc-de"],
  "prompt": "Một vật dao động điều hòa trên quỹ đạo thẳng dài $L = 10\\,\\text{cm}$. Biên độ dao động của vật là bao nhiêu?",
  "options": [
    { "key": "A", "text": "$10\\,\\text{cm}$", "explanation": "Đây là chiều dài cả quỹ đạo ($L = 2A$), chưa chia đôi để tìm biên độ." },
    { "key": "B", "text": "$5\\,\\text{cm}$", "explanation": "Đúng. Biên độ bằng một nửa chiều dài quỹ đạo: $A = \\frac{L}{2} = \\frac{10}{2} = 5\\,\\text{cm}$." },
    { "key": "C", "text": "$20\\,\\text{cm}$", "explanation": "Bạn đã nhân đôi ($2L$) thay vì chia đôi ($L/2$)." },
    { "key": "D", "text": "$2{,}5\\,\\text{cm}$", "explanation": "Biên độ bằng nửa quỹ đạo ($L/2$), không phải một phần tư ($L/4 = 10/4 = 2{,}5\\,\\text{cm}$)." }
  ],
  "correctAnswer": "B",
  "hints": [
    "Biên độ là độ lệch cực đại tính từ vị trí cân bằng ra một biên.",
    "Chiều dài quỹ đạo nối từ biên âm ($-A$) sang biên dương ($+A$) nên $L = 2A$.",
    "Lấy chiều dài quỹ đạo $L = 10\\,\\text{cm}$ chia cho $2$."
  ],
  "solution": {
    "formulaAndUnits": "Liên hệ giữa biên độ $A$ và chiều dài quỹ đạo $L$: $L = 2A \\Rightarrow A = \\frac{L}{2}$ (cùng đơn vị $\\text{cm}$ hoặc $\\text{m}$).",
    "finalAnswerAndTrap": "Chốt: $A = 5\\,\\text{cm}$ (chọn **B**). Bẫy hay sai: nhầm biên độ bằng cả quỹ đạo ($10\\,\\text{cm}$) hoặc chia tư ($2{,}5\\,\\text{cm}$)."
  },
  "reviewed": false,
  "version": 1,
  "source": "builtin"
}
```

#### Dạng 2 — Trắc nghiệm Đúng / Sai (`true_false`, kèm `figure` đồ thị `ux`)
```json
{
  "id": "c2-b08-q001",
  "lessonId": "c2-b08",
  "chapter": "ch2",
  "topicId": "c2-mo-ta-song",
  "topic": "Mô tả sóng",
  "difficulty": "hieu",
  "type": "true_false",
  "skills": ["doc-do-thi", "doi-don-vi", "chon-cong-thuc"],
  "prompt": "Một sóng hình sin truyền trên sợi dây dài với tần số $f = 5\\,\\text{Hz}$, có đồ thị li độ $u$ theo vị trí $x$ như hình vẽ. Xét tính Đúng/Sai của từng nhận định:",
  "figure": { "kind": "ux", "A": 6, "lambda": 20, "unitU": "cm", "unitX": "cm", "cycles": 2, "caption": "Đồ thị u–x của sóng trên dây" },
  "statements": [
    { "key": "a", "text": "Biên độ của sóng truyền trên dây là $6\\,\\text{mm}$.", "answer": false, "level": "biet", "explanation": "Sai. Trục $u$ có đơn vị $\\text{cm}$ nên $A = 6\\,\\text{cm} = 60\\,\\text{mm}$." },
    { "key": "b", "text": "Bước sóng của sóng truyền trên dây là $20\\,\\text{cm}$.", "answer": true, "level": "hieu", "explanation": "Đúng. Hai điểm cắt trục $Ox$ liên tiếp cách nhau $\\frac{\\lambda}{2} = 10\\,\\text{cm} \\Rightarrow \\lambda = 20\\,\\text{cm}$." },
    { "key": "c", "text": "Tốc độ truyền sóng trên dây là $1\\,\\text{m/s}$.", "answer": true, "level": "hieu", "explanation": "Đúng. $v = \\lambda f = 20 \\cdot 5 = 100\\,\\text{cm/s} = 1\\,\\text{m/s}$." },
    { "key": "d", "text": "Tốc độ dao động cực đại của phần tử trên dây là $60\\pi\\,\\text{cm/s}$.", "answer": true, "level": "van_dung", "explanation": "Đúng. $v_{\\max} = 2\\pi f A = 2\\pi \\cdot 5 \\cdot 6 = 60\\pi\\,\\text{cm/s}$." }
  ],
  "correctAnswer": [false, true, true, true],
  "hints": [
    "Đọc kỹ đơn vị trên hai trục $u$ và $x$ trước khi lấy số liệu.",
    "Hai điểm cắt trục $Ox$ liên tiếp cách nhau $\\lambda/2$; tốc độ sóng $v = \\lambda f$; tốc độ cực đại phần tử $v_{\\max} = 2\\pi f A$.",
    "Lấy $\\lambda = 20\\,\\text{cm}$ nhân $f = 5\\,\\text{Hz}$ rồi đổi sang $\\text{m/s}$ (chia $100$)."
  ],
  "solution": {
    "formulaAndUnits": "$\\lambda = 2 \\cdot (x_2 - x_1)$; $v = \\lambda f$ ($\\text{m/s}$); $v_{\\max} = \\omega A = 2\\pi f A$ ($\\text{cm/s}$).",
    "summaryAndConversion": "$A = 6\\,\\text{cm} = 60\\,\\text{mm}$; $\\lambda/2 = 10\\,\\text{cm} \\Rightarrow \\lambda = 20\\,\\text{cm} = 0{,}2\\,\\text{m}$; $f = 5\\,\\text{Hz}$.",
    "calculation": "$v = 0{,}2 \\cdot 5 = 1\\,\\text{m/s}$; $v_{\\max} = 2\\pi \\cdot 5 \\cdot 6 = 60\\pi\\,\\text{cm/s}$.",
    "finalAnswerAndTrap": "Đáp án: **a) Sai · b) Đúng · c) Đúng · d) Đúng**. Bẫy hay sai: không đổi đơn vị $\\text{cm} \\leftrightarrow \\text{mm}$ ở ý a và nhầm $v$ với $v_{\\max}$."
  },
  "reviewed": false,
  "version": 1,
  "source": "builtin"
}
```

#### Dạng 3 — Trả lời ngắn (`short_answer`, kèm `unit` & `rounding`)
```json
{
  "id": "c2-b12-q003",
  "lessonId": "c2-b12b",
  "chapter": "ch2",
  "topicId": "c2-giao-thoa",
  "topic": "Giao thoa sóng",
  "difficulty": "van_dung",
  "type": "short_answer",
  "skills": ["doi-don-vi", "chon-cong-thuc", "bam-may"],
  "prompt": "Trong thí nghiệm khe Young, dùng ánh sáng đơn sắc có bước sóng $\\lambda = 600\\,\\text{nm}$, khoảng cách hai khe $a = 1{,}2\\,\\text{mm}$, khoảng cách từ hai khe đến màn $D = 2\\,\\text{m}$. Tính khoảng cách giữa **vân sáng bậc 3** và **vân tối thứ 2** nằm **cùng phía** so với vân trung tâm (đơn vị $\\text{mm}$, làm tròn đến 1 chữ số thập phân).",
  "correctAnswer": 1.5,
  "unit": "mm",
  "rounding": { "decimals": 1, "tolerance": 0.01 },
  "hints": [
    "Mẹo đơn vị chuẩn khe Young: $\\lambda(\\mu\\text{m}), a(\\text{mm}), D(\\text{m}) \\Rightarrow i(\\text{mm})$.",
    "Vân tối thứ $n$ cách vân trung tâm $(n - 0{,}5)i$; hai vân cùng phía thì trừ nhau.",
    "Đổi $600\\,\\text{nm} = 0{,}6\\,\\mu\\text{m}$, tính $i = 1\\,\\text{mm}$ rồi lấy $|3i - 1{,}5i|$."
  ],
  "solution": {
    "formulaAndUnits": "$i = \\frac{\\lambda D}{a}$; vân sáng bậc $k$: $x_s = k i$; vân tối thứ $n$: $x_t = (n - 0{,}5)i$.",
    "summaryAndConversion": "**Đổi đơn vị:** $\\lambda = 600\\,\\text{nm} = 0{,}6\\,\\mu\\text{m}$ ($\\div 1000$); $a = 1{,}2\\,\\text{mm}$; $D = 2\\,\\text{m}$.",
    "calculation": "$i = \\frac{0{,}6 \\cdot 2}{1{,}2} = 1{,}0\\,\\text{mm}$. $x_{s3} = 3 \\cdot 1 = 3{,}0\\,\\text{mm}$; $x_{t2} = (2 - 0{,}5) \\cdot 1 = 1{,}5\\,\\text{mm}$. Cùng phía: $d = |3{,}0 - 1{,}5| = 1{,}5\\,\\text{mm}$.",
    "finalAnswerAndTrap": "Chốt: **1,5** ($\\text{mm}$). Bẫy chết người: thay nhầm $2{,}5i$ cho vân tối thứ 2 hoặc quên đổi $\\text{nm} \\to \\mu\\text{m}$."
  },
  "reviewed": false,
  "version": 1,
  "source": "builtin"
}
```

#### Dạng 4 — Tự luận (`essay`, chuẩn ma trận 3 ý `a, b, c × 0,5đ = 1,5đ`)
```json
{
  "id": "c2-b08-e001",
  "lessonId": "c2-b08",
  "chapter": "ch2",
  "topicId": "c2-mo-ta-song",
  "topic": "Mô tả sóng",
  "difficulty": "hieu",
  "type": "essay",
  "skills": ["chon-cong-thuc", "bien-doi", "bam-may"],
  "prompt": "Nguồn sóng tại $O$ dao động theo phương trình $u_O = 4\\cos(20\\pi t)\\,(\\text{cm})$. Tốc độ truyền sóng trên mặt nước là $v = 60\\,\\text{cm/s}$. Coi biên độ không đổi khi truyền đi.\n1a. Tính chu kì $T$ và tần số $f$ của sóng.\n1b. Tính bước sóng $\\lambda$ và khoảng cách từ đỉnh sóng thứ 1 đến đỉnh sóng thứ 4 kể từ $O$.\n1c. Sóng truyền theo chiều dương trục $Ox$ từ $O$ đến $N$ cách $O$ đoạn $2\\,\\text{cm}$. Viết phương trình dao động tại $N$.",
  "correctAnswer": "1a: T=0,1s, f=10Hz | 1b: lambda=6cm, d=18cm | 1c: u_N = 4cos(20πt - 2π/3) cm",
  "rubric": [
    { "label": "1a", "topicId": "c2-mo-ta-song", "level": "biet", "criterion": "Tính đúng chu kì $T = 0{,}1\\,\\text{s}$ và tần số $f = 10\\,\\text{Hz}$.", "points": 0.5 },
    { "label": "1b", "topicId": "c2-mo-ta-song", "level": "hieu", "criterion": "Tính đúng $\\lambda = 6\\,\\text{cm}$ và khoảng cách đỉnh 1 → đỉnh 4 là $18\\,\\text{cm}$.", "points": 0.5 },
    { "label": "1c", "topicId": "c2-mo-ta-song", "level": "van_dung", "criterion": "Viết đúng $u_N = 4\\cos\\left(20\\pi t - \\frac{2\\pi}{3}\\right)\\,(\\text{cm})$.", "points": 0.5 }
  ],
  "hints": [
    "Đọc $A = 4\\,\\text{cm}$, $\\omega = 20\\pi\\,\\text{rad/s}$; dùng $T = 2\\pi/\\omega$ và $f = 1/T$.",
    "Dùng $\\lambda = vT$ và nhớ đỉnh 1 đến đỉnh $n$ chỉ có $(n - 1)$ khoảng $\\lambda$.",
    "Phương trình tại $N$ trễ pha hơn $O$ một góc $\\frac{2\\pi d}{\\lambda}$ (dấu trừ)."
  ],
  "solution": {
    "formulaAndUnits": "$T = \\frac{2\\pi}{\\omega}$; $f = \\frac{1}{T}$; $\\lambda = vT$; $d_{1\\to n} = (n - 1)\\lambda$; $u_N = A\\cos\\left(\\omega t - \\frac{2\\pi d}{\\lambda}\\right)$.",
    "summaryAndConversion": "$A = 4\\,\\text{cm}$; $\\omega = 20\\pi\\,\\text{rad/s}$; $v = 60\\,\\text{cm/s}$; $d = 2\\,\\text{cm}$ (đều cùng hệ $\\text{cm}$).",
    "calculation": "1a) $T = \\frac{2\\pi}{20\\pi} = 0{,}1\\,\\text{s}$; $f = \\frac{1}{0{,}1} = 10\\,\\text{Hz}$.\n1b) $\\lambda = 60 \\cdot 0{,}1 = 6\\,\\text{cm}$; $d_{1\\to 4} = (4 - 1) \\cdot 6 = 18\\,\\text{cm}$.\n1c) $\\Delta\\varphi = \\frac{2\\pi \\cdot 2}{6} = \\frac{2\\pi}{3} \\Rightarrow u_N = 4\\cos\\left(20\\pi t - \\frac{2\\pi}{3}\\right)\\,(\\text{cm})$.",
    "finalAnswerAndTrap": "Bẫy hay sai: lấy $4\\lambda = 24\\,\\text{cm}$ thay vì $3\\lambda = 18\\,\\text{cm}$, hoặc quên dấu trừ trong pha của $u_N$."
  },
  "reviewed": false,
  "version": 1,
  "source": "builtin"
}
```

### 6.6. Template Prompt mẫu cho nút *"Sao chép prompt chuyển đề cương → JSON"* (mục `/de-cuong`)

```text
Hãy chuyển bộ câu hỏi Vật lí 11 dưới đây thành một mảng JSON hợp lệ theo ĐÚNG schema sau.
Quy tắc bắt buộc:
1. Chỉ xuất JSON thuần (không bọc lời giải thích ngoài code block).
2. Mọi lệnh LaTeX trong JSON phải ESCAPE 2 DẤU GẠCH CHÉO: viết "\\lambda", "\\frac", "\\text", "\\mu", "\\pi", "\\omega", "\\Delta".
3. TUYỆT ĐỐI KHÔNG chèn HTML thô (<br>, <b>, <div>...).
4. Trường "type" chỉ dùng: "multiple_choice" | "true_false" | "short_answer" | "essay".
5. Trường "difficulty" chỉ dùng: "biet" | "hieu" | "van_dung".
6. Mọi câu đều đặt "reviewed": false, "version": 1, "source": "custom_import".
7. Đủ 3 nấc "hints" và "solution" gồm "formulaAndUnits" & "finalAnswerAndTrap" (câu tính toán thêm "summaryAndConversion" & "calculation").
8. Kiểm tra lại từng phép tính và đơn vị trước khi xuất. Nếu chỗ nào trong ảnh đề cương mờ/thiếu số liệu, hãy ghi chú rõ để tôi kiểm tra.

[Dán nội dung hoặc đính kèm ảnh đề cương của bạn tại đây]
```

---

## Phần 7 — Kiểm duyệt 3 lớp, Kiểm thử, Pháp lý & Bản quyền

### 7.1. Quy trình kiểm duyệt 3 lớp (Bắt buộc trước khi bật `reviewed: true`)

1. **Lớp 1 — Code tính lại độc lập:** `scripts/verify-content.ts` chạy Zod validate, kiểm tra không có ký tự LaTeX bị nuốt dấu `\`, xác nhận `multiple_choice` có đúng 1 đáp án đúng, tự tính lại đáp số/sai số của mọi câu tính toán và xuất bảng CSV/MD cho giáo viên duyệt.
2. **Lớp 2 — AI giải độc lập:** Đưa đề (giấu đáp án và lời giải) cho một lượt AI khác giải từ đầu, đối chiếu và liệt kê câu lệch/mơ hồ.
3. **Lớp 3 — Người vững Vật lí duyệt:** Kiểm tra đề, hình `figure`, đơn vị, hằng số, mẹo Casio (**đã bấm thử trên máy thật + nhắc chế độ `RAD`**) rồi mới chuyển `reviewed: true`.

### 7.2. Kiểm thử tự động (Vitest)

- `grading.test.ts`: chấm đủ 4 dạng bài, mặc định `tfScoring: "bac_thang"` (`0,1 / 0,25 / 0,5 / 1,0`) lẫn `"deu"` (`0,25 × 4`), tách đúng điểm máy chấm (`7,0`) và tự chấm (`3,0`).
- `number-parse.test.ts`: `"0,5"` / `"0.5"`, số âm, `×10^`, khoảng trắng thừa, giới hạn `maxChars: 4`.
- `spaced-repetition.test.ts`: co lịch ôn theo `daysUntilExam` (`>14`, `8–14`, `4–7`, `≤3` ngày) theo múi giờ UTC+7, reset khi sai lại.
- `latex-guard.test.ts`: bắt chính xác JSON chứa `\lambda`, `\frac`, `\text`, `\nu`, `\rho`, `\beta` viết thiếu `\\`.
- `mastery.test.ts`: chỉ tính lần làm đầu, `< 5` câu trả `"Chưa đủ dữ liệu"`, vô hiệu lịch sử cũ khi `version` tăng.
- `matrix-generator.test.ts`: kiểm tra `giua-ki-1-2026` và `cuoi-ki-1-2026` sinh đúng từng ô `MatrixSlot`, cộng đủ `10,0đ` và đúng `4,0đ Biết / 3,0đ Hiểu / 3,0đ Vận dụng`.

### 7.3. Bản quyền & Pháp lý dữ liệu học sinh

- **Bản quyền:** Toàn bộ lý thuyết, câu hỏi, ví dụ và hình SVG/Canvas đều tự biên soạn mới; **không** sao chép chữ, ảnh hay bài tập từ sách giáo khoa hoặc trang giải bài. Đề cương trường nhập ở `/de-cuong` chỉ lưu cục bộ trên máy người dùng, không phát hành lại.
- **Bảo vệ dữ liệu cá nhân:** Bản đầu không thu thập thông tin định danh (PII). Khi lên Bản 3 có tài khoản/đăng nhập, phải rà soát **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15** (hiệu lực `01/01/2026`) và **Nghị định 356/2025/NĐ-CP**, đặc biệt quy định riêng đối với dữ liệu trẻ em, trước khi phát hành rộng rãi.

---

## Phần 8 — Kế hoạch triển khai 7 giai đoạn & Bộ Prompt đầy đủ

### 8.1. Lộ trình 7 giai đoạn & Tiêu chí nghiệm thu

| Giai đoạn | Việc cần làm | Tiêu chí đạt để qua giai đoạn tiếp |
| --- | --- | --- |
| **1. Khung app** | React + Vite + TS + Tailwind + KaTeX (`trust: false`) + đóng gói font offline + Routing 11 màn + Bottom Nav (`Học/Luyện/Công thức/Tôi`) + bảng màu WCAG AA trên cả nền/thẻ + Trang chủ + ErrorBoundary + banner Zalo/Safari | Mở trên điện thoại **360 px** không tràn ngang, đổi Dark/Light mượt, chữ ≥ 16px, nút ≥ 44px, tương phản ≥ 4,5:1 |
| **2. Engine lõi** | `schemas.ts` (Zod), Dexie `db.ts` (`schemaVersion` + migration + backup `merge/overwrite`), `number-parse.ts`, `latex-guard.ts`, `grading.ts` (`tfScoring: "bac_thang"` mặc định), `mastery.ts`, `spaced-repetition.ts` (UTC+7), luyện cụm 5 câu + gợi ý 3 nấc + lời giải 4 bước + tag lỗi + Bookmark + Sticky Note + Báo lỗi, Vitest | Tất cả unit tests xanh; tải lại trang không mất tiến độ; `"0,5"` và `"0.5"` đều chấm đúng; phím tắt tắt khi đang gõ |
| **3. Nội dung mẫu & Công cụ HK1** | `formulas.ts` (dùng chung Sổ công thức + Flashcard 3D + Unit Converter đầy đủ `g↔kg`, `phút↔s`), Chặng 0 + mẫu Ch.1 (`Bài 1–2`) & Ch.2 (`Bài 8, 12`), `scripts/verify-content.ts` + xuất bảng duyệt giáo viên | Pass kiểm tra Zod & tính lại đáp số; **giáo viên duyệt mẫu đầu tiên** |
| **4. Thử nghiệm thực tế** | Cho **3–5 học sinh mất gốc** dùng thử trên điện thoại thật theo kịch bản mục 8.2 | Sửa xong điểm khó dùng trước khi nhân rộng ngân hàng câu hỏi |
| **5. Trọn MVP HK1** | Đủ ~130 câu luyện + 40 câu riêng (`examPoolOnly: true`) cho 2 đề chính thức `giua-ki-1-2026` & `cuoi-ki-1-2026`, mô phỏng Dao động / Sóng dừng / Khe Young, Thi thử `endTime` + Palette 4 trạng thái + tách điểm 7/3, Import JSON `/de-cuong`, PWA offline (`registerType: 'prompt'`) | Học & thi thử được khi bật chế độ máy bay; reload giữa giờ không mất bài; 2 ma trận khớp 100% điểm `40/30/30` |
| **6. Mở rộng HK2** | Biên soạn Chương 3 (Điện trường), Chương 4 (Dòng điện) + mô phỏng đường sức & mạch điện + cấu hình đề HK2 | Qua kiểm duyệt 3 lớp trước khi phát hành |
| **7. Nâng cấp (Bản 2/3)** | Chế độ cấp tốc 7 ngày, trang quản trị soạn/duyệt câu hỏi, TTS, tài khoản/đồng bộ, Gia sư AI *(giới hạn chi phí)* | Hoàn tất rà soát pháp lý dữ liệu trẻ em trước khi bật tài khoản |

### 8.2. Kịch bản & Ngưỡng đạt Giai đoạn 4 (Thử nghiệm với 3–5 học sinh mất gốc)

- **Cách thực hiện:** Đưa link mở trên điện thoại thật của từng em, **không hướng dẫn trước**, chỉ ngồi quan sát và ghi lại chỗ các em dừng quá 10 giây, bấm nhầm hoặc hỏi lại.
- **5 nhiệm vụ bắt buộc quan sát:** (1) Vào app và tìm nút học Bài 1; (2) Xem 1 thẻ lý thuyết → mở Quick Drawer đổi `40 cm → m` → đóng lại xem có mất bài không; (3) Làm 1 cụm 5 câu (dùng ít nhất 1 gợi ý và nhập 1 câu trả lời ngắn có dấu phẩy); (4) Mở phần *"Câu đã sai"* và xem giải thích; (5) Bật nền tối và kiểm tra có mỏi mắt hay tràn công thức không.
- **Ngưỡng đạt để sang Giai đoạn 5:** `≥ 4/5` em tự hoàn thành trọn vẹn 5 nhiệm vụ mà không cần giải thích cách dùng app; **0** lỗi mất dữ liệu khi tải lại trang; **0** câu bị phản hồi *"giải khó hiểu"* mà chưa sửa.

### 8.3. Bộ Prompt dán cho AI (Trọn bộ Giai đoạn 1 → 7, đồng bộ 100% bản v2.0)

#### Prompt khởi đầu (dán đầu tiên)
```text
Bạn là Senior Full-stack Developer, EdTech UI/UX Designer và giáo viên Vật lí THPT.
Đọc toàn bộ KE_HOACH_TONG_THE_VAT_LI_11.md (bản v2.0) trước khi viết bất kỳ dòng code nào.

Mục tiêu: Xây dựng web app PWA ôn thi Vật lí 11 (SGK Kết nối tri thức 2026–2027)
cho học sinh mất gốc, tiếng Việt, ưu tiên điện thoại 360 px.

Quy tắc bắt buộc:
1. Bản đầu chỉ làm Chặng 0, Chương 1 (Dao động) và Chương 2 (Sóng). Làm TỪNG GIAI ĐOẠN,
   xong mỗi giai đoạn thì dừng để tôi kiểm tra.
2. Tech stack: React + Vite + TypeScript + Tailwind + Lucide React + KaTeX (trust: false)
   + Dexie (IndexedDB, schemaVersion, backup merge/overwrite) + vite-plugin-pwa (registerType: 'prompt')
   + Zod + Vitest. Đóng gói sẵn font Be Vietnam Pro và KaTeX để chạy offline thật.
3. Dùng duy nhất bộ TypeScript/Zod schema ở mục 6.3 (gồm QuestionFigure discriminated union,
   Lesson, ParametricTemplate, MatrixSlot, MockExamConfig, Dexie tables ở mục 6.4).
   Câu AI sinh luôn đặt reviewed = false.
4. Bản chạy thật chỉ hiện câu reviewed = true; chế độ thử hiện tất cả kèm nhãn "Chưa duyệt".
5. Hai đề thử chính thức trong src/content/mock-exams/configs.json: giua-ki-1-2026 (Dao động)
   và cuoi-ki-1-2026 (Sóng), 45 phút, 10đ (40/30/30), 2 bài tự luận × 3 ý × 0,5đ,
   mặc định tfScoring = "bac_thang" (0,1 / 0,25 / 0,5 / 1,0); giữ tùy chọn "deu" cho cấu hình nâng cao.
   Tự luận tách rõ Điểm máy chấm (7,0) và Điểm tự chấm (3,0).
6. Đồng hồ thi lưu endTime, tải lại không mất bài, cấm PWA tự reload khi ở /thi/:sessionId,
   ẩn toàn bộ công cụ trợ giúp khi thi.
7. Tắt phím tắt (A/B/C/D, Enter, mũi tên) khi focus ở input/textarea/select/contenteditable.
   Ô số có nút ±, dấu phẩy, ×10ⁿ và nhận cả ',' lẫn '.'.
8. Không khóa chương. Dưới 70% sau 2 lần vẫn đi tiếp có cờ "Cần ôn lại".
9. Dùng đúng bảng màu WCAG 2.2 AA (mục 5.3) cho cả Light/Dark trên nền trang và nền thẻ.
10. Import JSON ở /de-cuong: kiểm Zod, xem trước, dò LaTeX thiếu \\, chống trùng id, không HTML thô.
11. KHÔNG làm Pomodoro, nhạc lo-fi/âm thanh nền, gia sư AI, đọc to, huy hiệu, tài khoản ở bản đầu.
12. Chỗ nào không chắc kiến thức Vật lí thì nói rõ, tuyệt đối không đoán.

Hãy xác nhận bạn đã hiểu và tóm tắt kế hoạch triển khai GIAI ĐOẠN 1.
```

#### Prompt từng giai đoạn
```text
GIAI ĐOẠN 1: Khởi tạo khung dự án đúng cấu trúc mục 6.2, font offline Be Vietnam Pro + KaTeX,
bảng màu Dark/Light WCAG 2.2 AA (mục 5.3), đủ 11 route ở mục 5.1, Bottom Nav 4 tab có safe-area,
ErrorBoundary, Offline Banner, component dùng chung (>=44px, chữ >=16px) và Trang chủ dữ liệu giả
(nút "Học tiếp", thẻ "Câu đến hạn ôn", đếm ngược ngày thi, Streak, lối vào Thi thử, banner Zalo/Safari).
Xong dừng báo cáo.
```

```text
GIAI ĐOẠN 2: Viết src/content/schemas.ts (Zod đúng mục 6.3), Dexie db.ts (đủ 9 bảng mục 6.4,
schemaVersion + migration), backup.ts (merge/overwrite), number-parse.ts, latex-guard.ts,
grading.ts (4 dạng + tfScoring 'bac_thang' mặc định / 'deu'), mastery.ts (lần làm đầu, <5 câu
hiện "Chưa đủ dữ liệu"), spaced-repetition.ts (co theo daysUntilExam UTC+7). Dựng UI luyện cụm 5 câu,
gợi ý 3 nấc, lời giải 4 bước linh hoạt, tag lỗi 1 chạm, Bookmark, Sticky Note, nút Báo lỗi.
Viết đầy đủ Vitest tests và chạy xanh. Xong dừng báo cáo.
```

```text
GIAI ĐOẠN 3: Tạo src/content/formulas.ts (dùng chung cho Sổ công thức, Flashcard 3D và Unit Converter
đầy đủ g↔kg, phút↔s...). Soạn nội dung mẫu Chặng 0 + Ch.1 (Bài 1–2) + Ch.2 (Bài 8, 12) đúng schema
(reviewed = false). Viết scripts/verify-content.ts kiểm Zod và giải lại đáp số, rồi tự giải lại
độc lập từng câu và xuất bảng duyệt cho giáo viên. Xong dừng báo cáo.
```

```text
GIAI ĐOẠN 5: Hoàn thiện ~130 câu luyện HK1 + 40 câu riêng (examPoolOnly = true) cho 2 đề thử
giua-ki-1-2026 & cuoi-ki-1-2026 (khớp từng ô MatrixSlot mục 4.2.4, 40/30/30, tfScoring 'bac_thang'),
mô phỏng SVG/Canvas (Dao động điều hòa, Sóng dừng, Khe Young), phòng thi (endTime, Palette 4 trạng thái
có "Làm dở", ẩn công cụ trợ giúp, tách điểm 7/3), mục /de-cuong (import JSON + prompt mẫu mục 6.6 +
dò LaTeX), và cấu hình PWA offline (registerType: 'prompt'). Xong dừng báo cáo.
```

```text
GIAI ĐOẠN 6: Mở rộng HK2 (Chương 3: Điện trường, Chương 4: Dòng điện & mạch điện) theo đúng khuôn
và schema MVP: bổ sung công thức & đơn vị μC/nF/μF/mA/kWh vào formulas.ts & Unit Converter,
mô phỏng đường sức điện trường & mạch điện (ξ, r, R), cấu hình ma trận thi thử HK2, chạy
scripts/verify-content.ts và xuất bảng duyệt 3 lớp cho giáo viên. Xong dừng báo cáo.
```

```text
GIAI ĐOẠN 7 (Bản 2/3): Triển khai có chọn lọc từng tính năng nâng cấp: (a) chế độ cấp tốc 7 ngày
tự lập lịch; (b) trang soạn & duyệt câu hỏi nội bộ; (c) đọc to thẻ lý thuyết (TTS); (d) tài khoản &
đồng bộ hoặc Gia sư AI (chỉ làm sau khi đã rà soát pháp lý Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15
& Nghị định 356/2025/NĐ-CP, khóa API ở server và đặt hạn mức chi phí/ngày). Xong từng mục dừng báo cáo.
```

#### Prompt kiểm tra sau mỗi giai đoạn
```text
Đóng vai học sinh mất gốc dùng điện thoại bề rộng 360 px. Chạy app, đi hết luồng vừa làm
(cả Dark Mode lẫn Light Mode), kiểm tra: tràn ngang công thức KaTeX, bàn phím iPhone ô số (±, dấu phẩy),
mất dữ liệu khi reload, phím tắt cướp phím khi gõ, độ tương phản màu trên cả nền trang lẫn nền thẻ,
và sai sót Vật lí. Liệt kê lỗi, sửa triệt để rồi báo cáo: đã sửa gì, đã kiểm chứng gì và còn gì chưa kiểm chứng.
```
