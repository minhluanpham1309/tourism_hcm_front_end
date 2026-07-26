# Hợp đồng API — tổng hợp báo cáo cơ sở du lịch

Frontend đã gọi sẵn hai điểm cuối này (`src/lib/api.ts`). Backend FastAPI chỉ cần cài đặt
đúng hợp đồng dưới đây là tính năng chạy được, không cần sửa gì thêm ở phía giao diện.

Luồng gồm hai bước, cố ý tách rời để người dùng xem lại nội dung trước khi tốn công dựng tệp:

```
[chọn tệp] --POST /reports/preview--> [xem trước + sửa tiêu đề mục, bỏ mục thừa]
                                                    |
                                          POST /reports/export
                                                    v
                                            [tải tệp .docx]
```

Khi backend chưa có endpoint, giao diện hiện thông báo tiếng Việt rõ ràng
("Máy chủ chưa cài đặt điểm cuối này") thay vì lỗi kỹ thuật.

---

## 1. `POST /reports/preview`

Trích xuất nội dung từ các tệp và trả về **bản nháp dạng JSON** — chưa dựng tệp Word.

```
POST /reports/preview
Content-Type: multipart/form-data
```

| Trường       | Kiểu                   | Bắt buộc | Mô tả |
|--------------|------------------------|----------|-------|
| `files`      | danh sách `UploadFile` | Có       | Các tệp `.xlsx` `.xls` `.docx` `.doc` `.pdf`. Trường lặp lại, một lần mỗi tệp. |
| `facilities` | danh sách `str`        | Có       | Tên cơ sở, **cùng thứ tự và cùng số lượng** với `files`. |
| `meta`       | `str` (JSON)           | Có       | Chuỗi JSON của `ReportMeta` (xem mục 3). |

Giới hạn phía frontend: mỗi tệp tối đa **25 MB** (`MAX_FILE_BYTES` trong
`src/types/report.ts`). Nếu backend đặt khác, sửa hằng số đó cho khớp.
Thời gian chờ của client: **300 giây**.

### Response `200 OK`

```json
{
  "draftId": "drf_a1b2c3",
  "generatedAt": "2026-07-25T11:20:00+07:00",
  "sections": [
    {
      "id": "sec_1",
      "title": "Khách sạn Rex",
      "sourceFile": "Khach-san-Rex.docx",
      "kind": "word",
      "paragraphs": ["Đoạn thứ nhất…", "Đoạn thứ hai…"],
      "totalParagraphs": 42,
      "warning": null
    }
  ],
  "appendix": [
    { "filename": "Khach-san-Rex.docx", "kind": "word", "size": 184320, "extracted": 42 }
  ],
  "warnings": ["Resort-Con-Dao-Q3.xlsx: sheet 2 trống, đã bỏ qua."]
}
```

| Trường | Ghi chú |
|--------|---------|
| `draftId` | Backend giữ bản nháp theo khoá này để `/reports/export` **không phải tải tệp lại**. Nên hết hạn sau ~30 phút. |
| `sections[].id` | Frontend gửi lại nguyên vẹn ở bước export. |
| `sections[].title` | Giá trị khởi tạo, lấy từ `facilities[]`. Người dùng sửa được. |
| `sections[].kind` | Một trong `excel` `word` `pdf` `unknown`. |
| `sections[].paragraphs` | **Có thể chỉ trả một phần** để bản xem trước nhẹ. Gợi ý: 20–30 đoạn đầu. |
| `sections[].totalParagraphs` | Tổng số đoạn thật. Frontend dựa vào đây để báo "còn N đoạn nữa chỉ có trong tệp xuất ra". |
| `sections[].warning` | Cảnh báo riêng của mục, ví dụ `"PDF là bản scan, không trích được chữ"`. Hiện ngay dưới tiêu đề mục. |
| `appendix[].extracted` | Số đoạn trích được; `null` nghĩa là không đọc được tệp (hiện nhãn đỏ "lỗi đọc"). |
| `warnings` | Cảnh báo chung cho cả bản báo cáo, hiện ở đầu panel. |

Tệp Excel: nội dung bảng nên được chuyển thành các đoạn văn hoặc dòng văn bản để đưa vào
`paragraphs` — bản xem trước không render bảng riêng cho từng mục.

---

## 2. `POST /reports/export`

Dựng tệp `.docx` từ bản nháp **đã được người dùng chỉnh sửa**.

```
POST /reports/export
Content-Type: application/json
```

```json
{
  "draftId": "drf_a1b2c3",
  "meta": { "...": "ReportMeta mới nhất từ form" },
  "templateId": "tpl_quy",
  "sections": [
    { "id": "sec_1", "title": "Khách sạn Rex (cơ sở 1)", "include": true },
    { "id": "sec_2", "title": "Khu du lịch Đại Nam",     "include": true }
  ]
}
```

Điểm quan trọng:

- `sections` **chỉ chứa các mục người dùng giữ lại**, và **theo đúng thứ tự cần in ra**.
  Mục đã bỏ không xuất hiện trong mảng. Trường `include` luôn là `true` ở các phần tử được gửi —
  giữ lại trong kiểu dữ liệu để backend kiểm tra chéo nếu muốn.
- `title` có thể khác `facilities[]` ban đầu vì người dùng đã sửa. **Luôn ưu tiên giá trị này.**
- `templateId` là mẫu người dùng chọn, hoặc `null` khi họ chọn "Không dùng mẫu". Backend dùng
  tệp `.docx` của mẫu đó làm khung định dạng; không có mẫu thì dùng khung mặc định của hệ thống.
- `meta` gửi kèm là bản mới nhất trên form. Người dùng sửa tiêu đề/kỳ báo cáo sau khi xem trước
  thì giá trị mới vẫn tới được tệp xuất ra mà không cần dựng lại bản nháp.

### Response `200 OK`

```
Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document
Content-Disposition: attachment; filename*=UTF-8''bao-cao-tong-hop-2026-07-25.docx
```

Thân phản hồi là **nội dung nhị phân của tệp `.docx`**.

Frontend đọc tên tệp từ `Content-Disposition` (hỗ trợ cả `filename*=UTF-8''…` và
`filename="…"`). Thiếu header này thì tự đặt `bao-cao-tong-hop-<YYYY-MM-DD>.docx`.

### Cấu trúc tệp DOCX cần tạo

1. **Trang đầu** — `title`, `organization`, `period`, `compiledBy`, `notes`, ngày kết xuất.
2. **Một mục (Heading 1) cho mỗi phần tử `sections`**, tiêu đề là `title` người dùng đã đặt,
   nội dung là **toàn bộ** văn bản trích được từ tệp tương ứng (không cắt bớt như preview).
3. **Phụ lục** — bảng liệt kê tệp nguồn: tên tệp, định dạng, dung lượng, số đoạn đã trích.

---

## 3. `ReportMeta`

```json
{
  "title": "Báo cáo tổng hợp hoạt động du lịch",
  "organization": "Sở Du lịch TP.HCM",
  "period": "Quý III/2026",
  "compiledBy": "Nguyễn Văn A",
  "notes": "Số liệu tổng hợp từ 12 cơ sở lưu trú."
}
```

Mọi trường đều là chuỗi; `organization`, `period`, `compiledBy`, `notes` có thể rỗng.

---

## 4. Response lỗi

Trả về JSON theo đúng quy ước sẵn có của backend:

```json
{ "detail": "Thông báo lỗi bằng tiếng Việt để hiển thị trực tiếp cho người dùng" }
```

Frontend đọc và hiển thị nguyên văn `detail`, kể cả khi phản hồi lỗi của `/reports/export`
đến ở dạng blob.

| Mã   | Khi nào dùng |
|------|--------------|
| `400` | `files` và `facilities` lệch số lượng; `meta` không phải JSON hợp lệ; không có tệp nào; `sections` rỗng |
| `404` | `draftId` không tồn tại **hoặc đã hết hạn** — frontend cần báo người dùng dựng lại bản xem trước |
| `413` | Tệp vượt giới hạn của máy chủ |
| `415` | Định dạng tệp không được hỗ trợ |
| `422` | Không trích xuất được nội dung từ bất kỳ tệp nào |
| `500` | Lỗi khi tạo tệp DOCX |

---

## 5. Khung cài đặt FastAPI

```python
import json
import uuid
from typing import List
from urllib.parse import quote

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

router = APIRouter()

DOCX_MEDIA_TYPE = (
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
)

PREVIEW_PARAGRAPHS = 25   # số đoạn trả về cho bản xem trước
DRAFTS: dict[str, dict] = {}   # thực tế nên dùng Redis kèm TTL 30 phút


@router.post("/reports/preview")
async def preview_report(
    files: List[UploadFile] = File(...),
    facilities: List[str] = Form(...),
    meta: str = Form(...),
):
    if len(files) != len(facilities):
        raise HTTPException(400, "Số lượng tệp và tên cơ sở không khớp")
    try:
        report_meta = json.loads(meta)
    except json.JSONDecodeError:
        raise HTTPException(400, "Trường meta không phải JSON hợp lệ")

    # Trích xuất: python-docx cho .docx, pdfplumber/PyMuPDF cho .pdf,
    # openpyxl cho .xlsx (đọc từng sheet thành các dòng văn bản).
    sections, appendix, warnings = extract_all(files, facilities)

    draft_id = f"drf_{uuid.uuid4().hex[:10]}"
    DRAFTS[draft_id] = {"sections": sections, "appendix": appendix, "meta": report_meta}

    return {
        "draftId": draft_id,
        "generatedAt": now_iso(),
        # cắt bớt cho nhẹ, nhưng vẫn báo tổng số đoạn thật
        "sections": [
            {**s, "paragraphs": s["paragraphs"][:PREVIEW_PARAGRAPHS],
             "totalParagraphs": len(s["paragraphs"])}
            for s in sections
        ],
        "appendix": appendix,
        "warnings": warnings,
    }


class SectionEdit(BaseModel):
    id: str
    title: str
    include: bool


class ExportRequest(BaseModel):
    draftId: str
    meta: dict
    sections: List[SectionEdit]


@router.post("/reports/export")
async def export_report(payload: ExportRequest):
    draft = DRAFTS.get(payload.draftId)
    if draft is None:
        raise HTTPException(404, "Bản nháp đã hết hạn, hãy dựng lại bản xem trước")
    if not payload.sections:
        raise HTTPException(400, "Cần ít nhất một mục để xuất báo cáo")

    by_id = {s["id"]: s for s in draft["sections"]}
    # Giữ đúng thứ tự client gửi và dùng tiêu đề người dùng đã sửa
    ordered = [
        {**by_id[e.id], "title": e.title}
        for e in payload.sections
        if e.include and e.id in by_id
    ]

    buffer = build_docx(payload.meta, ordered, draft["appendix"])  # -> io.BytesIO
    filename = f"bao-cao-tong-hop-{payload.meta.get('period', 'tong-hop')}.docx"

    return StreamingResponse(
        buffer,
        media_type=DOCX_MEDIA_TYPE,
        headers={
            "Content-Disposition": f"attachment; filename*=UTF-8''{quote(filename)}"
        },
    )
```

Thư viện gợi ý: `python-docx`, `openpyxl`, `pdfplumber` (hoặc `PyMuPDF` nếu cần nhanh hơn).

---

## 6. CORS

`/reports/export` trả về header `Content-Disposition`; trình duyệt chỉ đọc được header này
khi backend khai báo rõ:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],   # <- bắt buộc, thiếu thì tên tệp về mặc định
)
```
