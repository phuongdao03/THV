// A cached navigation must also render with an empty HTTP cache. Keep this
// document independent of the Next layout, hydration and external assets.
const offlineDocument = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Bạn đang ngoại tuyến · Tinh Hoa Việt</title>
  <style>
    * { box-sizing: border-box }
    body { margin: 0; font: 1rem/1.5 system-ui, sans-serif; background: #fffaf3; color: #241616 }
    main { display: grid; place-items: center; min-height: 100vh; min-height: 100dvh; padding: 1.5rem }
    section { width: 100%; max-width: 32rem; border-top: 4px solid #8b0000; background: white; padding: 2rem; box-shadow: 0 20px 25px -5px #0001, 0 8px 10px -6px #0002 }
    svg { display: block; color: #8b0000 }
    p { margin: 1rem 0 0; line-height: 1.75; color: #685858 }
    svg + p { margin-top: 1.5rem; font-size: .75rem; line-height: 1rem; font-weight: bold; letter-spacing: .18em; text-transform: uppercase; color: #8b0000 }
    h1 { margin: .5rem 0 0; font-size: 1.875rem; line-height: 1.2 }
    a { display: inline-flex; align-items: center; margin-top: 1.75rem; min-height: 2.75rem; border-radius: .5rem; background: #8b0000; padding: 0 1.25rem; font-weight: 600; color: white; text-decoration: none }
  </style>
</head>
<body>
  <main>
    <section>
      <!-- Lucide WifiOff -->
      <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 20h.01 M8.5 16.429a5 5 0 0 1 7 0 M5 12.859a10 10 0 0 1 5.17-2.69 M19 12.859a10 10 0 0 0-2.007-1.523 M2 8.82a15 15 0 0 1 4.177-2.643 M22 8.82a15 15 0 0 0-11.288-3.764 M2 2l20 20"/>
      </svg>
      <p>Kết nối bị gián đoạn</p>
      <h1>Bạn đang ngoại tuyến</h1>
      <p>Hãy kiểm tra kết nối mạng rồi thử lại. Vì an toàn, hồ sơ, bằng xác lập và dữ liệu tài khoản không được lưu ngoại tuyến trên thiết bị này.</p>
      <a href="/">Thử kết nối lại</a>
    </section>
  </main>
</body>
</html>`;

export function GET() {
  return new Response(offlineDocument, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
