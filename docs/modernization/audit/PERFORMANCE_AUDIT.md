# Baseline trình duyệt · 12/12/2026

## P01 · Phương pháp

[THV](https://decu.tinhhoaviet.org.vn/) và [FANOS](https://fanos.vn/), chỉ trang
chủ công khai, HTTP 200. Chrome 158 headless qua Playwright, locale vi-VN, DPR
mặc định 1, không throttle, cùng máy Windows. Context mới cho mỗi độ rộng, goto
lần một rồi goto lại cùng context sau DCL + 5,5 s. 390×844 và 768×844 touch,
1440×900 desktop. 768 yêu cầu dark, hai cỡ kia light. Mỗi ô n=1, chạy tuần tự
THV trước. Warm có thể chịu ảnh hưởng service worker. Coverage thêm chi phí CPU.
Không so nhân quả giữa các viewport, không đại diện thiết bị thật hay p75.

TTFB = navigation.responseStart, FCP = paint, LCP cuối cửa sổ, ΣLS = tổng
layout-shift không do nhập gần đây (proxy CLS, chưa gom cửa sổ), B = tổng phần
vượt 50 ms mỗi long task trong thời gian quan sát, không phải Lighthouse TBT.
Heap JS và số layout lấy qua CDP, không chứng minh leak hoặc layout thrashing.
Thời gian ms.

| Site  | px   | Lượt | TTFB | FCP  | LCP  | ΣLS     | Long | B    | Layout | Heap MiB | Console/page errors |
| ----- | ---- | ---- | ---- | ---- | ---- | ------- | ---- | ---- | ------ | -------- | ------------------- |
| THV   | 390  | cold | 65   | 724  | 2092 | 0.00000 | 5    | 452  | 12     | 5.5      | 0                   |
| THV   | 390  | warm | 63   | 360  | 892  | 0.00000 | 2    | 98   | 11     | 4.8      | 0                   |
| THV   | 1440 | cold | 69   | 1192 | 1824 | 0.00018 | 4    | 953  | 10     | 5.7      | 0                   |
| THV   | 1440 | warm | 48   | 296  | 864  | 0.00018 | 1    | 62   | 11     | 8.7      | 0                   |
| THV   | 768  | cold | 74   | 720  | 1504 | 0.04145 | 5    | 512  | 14     | 5.5      | 0                   |
| THV   | 768  | warm | 43   | 380  | 980  | 0.00000 | 2    | 381  | 14     | 8.1      | 0                   |
| FANOS | 390  | cold | 212  | 1268 | 1904 | 0.00000 | 12   | 4989 | 22     | 37.0     | 2                   |
| FANOS | 390  | warm | 91   | 480  | 480  | 0.00000 | 10   | 1908 | 22     | 72.3     | 3                   |
| FANOS | 1440 | cold | 248  | 688  | 1972 | 0.00020 | 6    | 1159 | 19     | 51.4     | 2                   |
| FANOS | 1440 | warm | 111  | 396  | 396  | 0.00000 | 4    | 376  | 15     | 43.2     | 4                   |
| FANOS | 768  | cold | 193  | 1768 | 2400 | 0.00000 | 9    | 5140 | 20     | 48.3     | 0                   |
| FANOS | 768  | warm | 93   | 528  | 528  | 0.00000 | 14   | 2419 | 22     | 68.1     | 5                   |

## P02 · Truyền tải

Network.loadingFinished.encodedDataLength theo loại, KiB, làm tròn. 0 có thể là
cache hoặc không ghi nhận byte, không phải bundle rỗng. Không cộng request chưa
kết thúc. CSS dùng là tỷ lệ ký tự trong range đã chạm từ Chrome CSS coverage,
không phải byte nén. Trùng = số Fetch/XHR vượt lượng URL duy nhất, chưa đối
chiếu method. Không ghi URL chứa dữ liệu phiên.

| Site  | px   | Lượt | Response | JS   | CSS | Font | Ảnh  | Fetch+XHR | Trùng | CSS dùng |
| ----- | ---- | ---- | -------- | ---- | --- | ---- | ---- | --------- | ----- | -------- |
| THV   | 390  | cold | 49       | 301  | 76  | 211  | 206  | 11        | 0     | 47%      |
| THV   | 390  | warm | 51       | 0    | 0   | 1    | 0    | 11        | 0     | 47%      |
| THV   | 1440 | cold | 57       | 301  | 76  | 211  | 352  | 18        | 0     | 45%      |
| THV   | 1440 | warm | 59       | 0    | 0   | 1    | 0    | 18        | 0     | 45%      |
| THV   | 768  | cold | 50       | 301  | 76  | 211  | 261  | 11        | 0     | 47%      |
| THV   | 768  | warm | 53       | 0    | 0   | 1    | 0    | 12        | 0     | 47%      |
| FANOS | 390  | cold | 117      | 3591 | 96  | 1306 | 1886 | 5         | 0     | 9%       |
| FANOS | 390  | warm | 153      | 413  | 0   | 0    | 8    | 19        | 1     | 9%       |
| FANOS | 1440 | cold | 157      | 4286 | 96  | 1306 | 1971 | 25        | 0     | 10%      |
| FANOS | 1440 | warm | 149      | 4    | 0   | 0    | 5    | 23        | 0     | 10%      |
| FANOS | 768  | cold | 102      | 3251 | 93  | 1233 | 1885 | 2         | 0     | 9%       |
| FANOS | 768  | warm | 155      | 969  | 0   | 0    | 90   | 16        | 2     | 9%       |

## P03 · Điều hướng và dữ liệu THV

Lượt riêng theo thứ tự dưới đây, cùng context từng kích thước, chờ 3,5 s sau
DCL. DCL là thời gian từ gọi goto, có chi phí tự động hóa. JS = Resource Timing
transferSize tăng thêm cho script hoặc .js. RSC = URL chứa \_rsc, có thể gồm
prefetch. API chỉ tính tài nguyên cùng origin dưới /api/, thời gian mạng không
tách DB. Click link /works trước goto trực tiếp, đo tới đổi URL gồm chờ
Playwright. Mọi trang HTTP 200, một H1, Tab đầu vào link, overflow ngang 0 px,
axe wcag2a/2aa/21aa/22aa không báo violation ở snapshot. Không kết luận toàn
trang đạt WCAG.

| px   | URL        | DCL ms | JS B   | RSC | API ms / B         | Click ms |
| ---- | ---------- | ------ | ------ | --- | ------------------ | -------- |
| 390  | /          | 1001   | 289601 | 11  | —                  | 125      |
| 390  | /works     | 167    | 0      | 13  | 506/1091, 485/487  | —        |
| 390  | /community | 288    | 10272  | 20  | 224/1037, 663/1724 | —        |
| 390  | /verify    | 58     | 6801   | 13  | —                  | —        |
| 1440 | /          | 479    | 289601 | 18  | —                  | 142      |
| 1440 | /works     | 373    | 0      | 20  | 34/1088, 29/486    | —        |
| 1440 | /community | 270    | 10272  | 35  | 198/1037, 647/1724 | —        |
| 1440 | /verify    | 198    | 6801   | 18  | —                  | —        |

## Diễn giải và khoảng trống

- P1 / desktop có B 953 ms cold và 62 ms warm. Tách evaluate script, hydrate,
  layout bằng trace CPU 4× và React Profiler trên build cùng SHA. Ảnh là LCP 390
  cold. Đo lại sau khi font ổn định. Không gán toàn bộ long task cho React.
- P1 /community desktop 35 RSC và một tài nguyên API 647 ms. Xem initiator theo
  thứ tự document → script → link trong viewport → dữ liệu feed, tách request
  cần trước paint. Chưa có waterfall theo endpoint hay chứng cứ N+1. Không tắt
  prefetch toàn cục. Kiểm tra scroll restoration khi Back từ bài viết.
- P1 / có 459.325 ký tự CSS được công cụ quan sát. Chỉ khoảng 45–47% được chạm.
  Đo thêm modal, dark, focus, print và đường dẫn khác trước khi tách rule. Không
  xóa theo một snapshot.
- NOT_TESTED Lighthouse, TBT chuẩn, INP, field p75, profiler render lại, heap
  dài hạn, trace forced layout, build bundle per module, cold mỗi route riêng,
  video khi play, mạng di động thật. Không có CLI Lighthouse hay analyzer trong
  frontend. Không cài thêm.
- BLOCKED backend p95, pool wait, hit rate, DB plans, độ trễ provider, queue lag
  và CPU VPS. Cần staging đồng phiên bản, dữ liệu giả có phân bố thực tế và
  telemetry đã lọc. Đo SQL theo request ID, so 1/20/100 bản ghi, phân biệt
  count/page và lazy load, lập kế hoạch truy vấn trên bản sao. Xem
  [ngân sách](../engineering/PERFORMANCE_BUDGET.md).
