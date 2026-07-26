# Hợp đồng API — Quản trị mẫu báo cáo của Sở

Giao diện: `/admin` (`src/app/admin/page.tsx`). Frontend đã gọi sẵn các điểm cuối dưới đây
(`AdminApiService` trong `src/lib/api.ts`). Backend cài đúng hợp đồng là chạy được ngay.

**Khi backend chưa có**, trang tự chuyển sang *chế độ dữ liệu mẫu*: màn đăng nhập hiện nút
"Xem thử với dữ liệu mẫu", và mọi thao tác CRUD chạy trong bộ nhớ trình duyệt (mất khi tải lại).
Cơ chế này chỉ kích hoạt khi **không có phản hồi từ máy chủ**. Lỗi thật (400/401/500…) vẫn
được báo bình thường — không âm thầm nuốt lỗi.

---

## 1. Xác thực

### `POST /auth/login`

```json
{ "username": "canbo.sodulich", "password": "•••" }
```

Response `200`:

```json
{
  "token": "eyJhbGciOi...",
  "user": { "name": "Nguyễn Thị Hà", "username": "canbo.sodulich", "role": "Sở Du lịch TP. Hồ Chí Minh" }
}
```

Sai thông tin → `401` kèm `{"detail": "..."}`.

### `GET /auth/me`

Trả về `AdminUser` nếu token còn hiệu lực, ngược lại `401`.

### Cách frontend giữ phiên

- Token lưu trong **`sessionStorage`** (`src/lib/auth.ts`) — đóng tab là mất phiên,
  phù hợp với máy dùng chung ở cơ quan.
- Mọi yêu cầu axios tự gắn `Authorization: Bearer <token>` qua interceptor.
- Nhận `401`/`403` ở bất kỳ endpoint nào, frontend ném `UnauthorizedError` với thông báo
  "Phiên đăng nhập đã hết hạn".

---

## 2. Mô hình dữ liệu `ReportTemplate`

```json
{
  "id": "tpl_quy",
  "name": "Báo cáo quý — cơ sở lưu trú",
  "description": "Dùng cho báo cáo định kỳ hằng quý của cơ sở lưu trú du lịch.",
  "defaults": {
    "title": "Báo cáo tổng hợp hoạt động cơ sở lưu trú",
    "organization": "Sở Du lịch Thành phố Hồ Chí Minh",
    "period": "Quý __/20__",
    "notes": "Số liệu tính từ ngày đầu đến ngày cuối của kỳ báo cáo."
  },
  "sections": [
    { "id": "s1", "title": "Tình hình đón khách", "required": true, "hint": "Lượt khách, công suất phòng" },
    { "id": "s2", "title": "Doanh thu", "required": true }
  ],
  "docxFile": {
    "filename": "Mau-bao-cao-quy-2026.docx",
    "size": 68400,
    "uploadedAt": "2026-06-18T09:15:00+07:00",
    "url": "https://.../mau-bao-cao-quy-2026.docx"
  },
  "isDefault": true,
  "isActive": true,
  "updatedAt": "2026-07-02T14:30:00+07:00",
  "updatedBy": "Nguyễn Thị Hà"
}
```

| Trường | Ý nghĩa |
|--------|---------|
| `defaults` | Điền sẵn vào form ở trang Đồng bộ báo cáo. `period` có thể để dạng khuôn `"Quý __/20__"`. |
| `sections` | Các mục báo cáo. `required: true` là mục bắt buộc. `hint` là gợi ý ngắn cho người viết. |
| `docxFile` | Tệp Word làm khung định dạng, hoặc `null`. Xem mục 4 về cách tải lên. |
| `isDefault` | **Chỉ một mẫu được `true`.** Xem quy tắc ở mục 3. |
| `isActive` | `false` = ngừng áp dụng nhưng vẫn giữ để tra cứu. Frontend làm mờ dòng đó. |
| `updatedAt`, `updatedBy` | Do máy chủ sinh; frontend không gửi lên. |

`ReportTemplateInput` = `ReportTemplate` bỏ `id`, `updatedAt`, `updatedBy`.

---

## 3. CRUD

| Method | Đường dẫn | Thân yêu cầu | Response |
|--------|-----------|--------------|----------|
| `GET`    | `/admin/templates`       | —                     | Mảng `ReportTemplate`, hoặc `{ "items": [...] }` — frontend nhận cả hai dạng |
| `POST`   | `/admin/templates`       | `ReportTemplateInput` | `ReportTemplate` vừa tạo (kèm `id`) |
| `PUT`    | `/admin/templates/{id}`  | `ReportTemplateInput` | `ReportTemplate` sau khi sửa |
| `DELETE` | `/admin/templates/{id}`  | —                     | `204` |

### Quy tắc mẫu mặc định

Khi một mẫu được lưu với `isDefault: true`, **backend phải tự bỏ cờ `isDefault` ở tất cả các
mẫu còn lại** trong cùng một giao dịch. Frontend cũng áp dụng quy tắc này ở phía giao diện để
danh sách hiển thị đúng ngay, nhưng nguồn sự thật vẫn là backend.

Xoá mẫu đang là mặc định thì hệ thống tạm thời không có mẫu mặc định — frontend đã cảnh báo
người dùng ở hộp thoại xác nhận xoá.

---

## 4. `POST /admin/templates/{id}/docx`

Tải tệp Word làm khung định dạng cho một mẫu **đã tồn tại**.

```
Content-Type: multipart/form-data
  file — tệp .docx hoặc .dotx
```

Response `200`: đối tượng `ReportTemplate` đã cập nhật (có `docxFile` mới).

Lưu ý về luồng hiện tại: trong drawer, chọn tệp chỉ ghi nhận **tên và dung lượng** vào form;
tệp thật được tải lên sau khi mẫu đã có `id`. Nếu backend muốn nhận tệp ngay trong bước tạo,
hãy đổi `POST /admin/templates` sang `multipart/form-data` và báo lại để tôi sửa phía frontend.

---

## 5. Response lỗi

```json
{ "detail": "Thông báo lỗi bằng tiếng Việt để hiển thị trực tiếp cho người dùng" }
```

| Mã   | Khi nào dùng |
|------|--------------|
| `400` | Thiếu `name`; dữ liệu `sections` không hợp lệ |
| `401` | Chưa đăng nhập hoặc token hết hạn |
| `403` | Đã đăng nhập nhưng không đủ quyền quản trị |
| `404` | `id` mẫu không tồn tại |
| `409` | Trùng tên mẫu (nếu backend muốn ràng buộc duy nhất) |
| `415` | Tệp tải lên không phải `.docx`/`.dotx` |

---

## 6. Khung cài đặt FastAPI

```python
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()


class TemplateSection(BaseModel):
    id: str
    title: str
    required: bool = False
    hint: Optional[str] = None


class TemplateDefaults(BaseModel):
    title: str = ""
    organization: str = ""
    period: str = ""
    notes: str = ""


class TemplateInput(BaseModel):
    name: str
    description: str = ""
    defaults: TemplateDefaults
    sections: List[TemplateSection] = []
    docxFile: Optional[dict] = None
    isDefault: bool = False
    isActive: bool = True


@router.get("/admin/templates")
async def list_templates(user=Depends(require_admin)):
    return await repo.list_all()


@router.post("/admin/templates", status_code=201)
async def create_template(payload: TemplateInput, user=Depends(require_admin)):
    if not payload.name.strip():
        raise HTTPException(400, "Tên mẫu không được để trống")
    async with db.transaction():
        if payload.isDefault:
            await repo.clear_default()      # <- quan trọng: chỉ một mẫu mặc định
        return await repo.create(payload, updated_by=user.name)


@router.put("/admin/templates/{template_id}")
async def update_template(template_id: str, payload: TemplateInput, user=Depends(require_admin)):
    if not await repo.exists(template_id):
        raise HTTPException(404, "Không tìm thấy mẫu")
    async with db.transaction():
        if payload.isDefault:
            await repo.clear_default(except_id=template_id)
        return await repo.update(template_id, payload, updated_by=user.name)


@router.delete("/admin/templates/{template_id}", status_code=204)
async def delete_template(template_id: str, user=Depends(require_admin)):
    if not await repo.exists(template_id):
        raise HTTPException(404, "Không tìm thấy mẫu")
    await repo.delete(template_id)


@router.post("/admin/templates/{template_id}/docx")
async def upload_docx(template_id: str, file: UploadFile = File(...), user=Depends(require_admin)):
    if not file.filename.lower().endswith((".docx", ".dotx")):
        raise HTTPException(415, "Chỉ chấp nhận tệp .docx hoặc .dotx")
    return await repo.attach_docx(template_id, file)
```

---

## 7. Mẫu được dùng ở đâu

Trang `/reports` có ô chọn mẫu, lấy danh sách từ **`GET /templates`** (công khai, chỉ trả về
mẫu `isActive`). Chi tiết điểm cuối đó nằm ở `docs/api-reports.md` mục 7.

Khi người dùng chọn một mẫu:

1. Form thông tin báo cáo được điền sẵn theo `defaults` của mẫu.
2. `template_id` đi kèm `POST /reports/preview`, và `templateId` đi kèm `POST /reports/export`,
   để backend dùng tệp `.docx` của mẫu làm khung định dạng.
3. Danh sách `sections` của mẫu hiển thị như bảng nhắc việc cho người nộp báo cáo.

Chưa làm: đối chiếu tự động giữa `sections` bắt buộc của mẫu và các mục thực tế trích được
sau khi xem trước.
