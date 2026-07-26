import { ReportTemplate } from '@/types/template';

/**
 * Du lieu mau dung khi chua co backend, de giao dien quan tri co the thao tac
 * va trinh dien duoc ngay. Moi thay doi chi ton tai trong bo nho cua tab.
 */
export const DEMO_TEMPLATES: ReportTemplate[] = [
  {
    id: 'tpl_quy',
    name: 'Báo cáo quý — cơ sở lưu trú',
    description:
      'Dùng cho báo cáo định kỳ hằng quý của khách sạn, nhà nghỉ và cơ sở lưu trú du lịch.',
    defaults: {
      title: 'Báo cáo tổng hợp hoạt động cơ sở lưu trú',
      organization: 'Sở Du lịch Thành phố Hồ Chí Minh',
      period: 'Quý __/20__',
      notes: 'Số liệu tính từ ngày đầu đến ngày cuối của kỳ báo cáo.',
    },
    sections: [
      { id: 's1', title: 'Tình hình đón khách', required: true, hint: 'Lượt khách, công suất phòng, so sánh cùng kỳ' },
      { id: 's2', title: 'Doanh thu', required: true, hint: 'Tổng doanh thu và cơ cấu theo dịch vụ' },
      { id: 's3', title: 'Nhân sự và đào tạo', required: false },
      { id: 's4', title: 'Kiến nghị, đề xuất', required: false },
    ],
    docxFile: {
      filename: 'Mau-bao-cao-quy-2026.docx',
      size: 68_400,
      uploadedAt: '2026-06-18T09:15:00+07:00',
    },
    isDefault: true,
    isActive: true,
    updatedAt: '2026-07-02T14:30:00+07:00',
    updatedBy: 'Nguyễn Thị Hà',
  },
  {
    id: 'tpl_thang',
    name: 'Báo cáo tháng — khu, điểm du lịch',
    description: 'Áp dụng cho khu du lịch, điểm tham quan và bảo tàng trực thuộc.',
    defaults: {
      title: 'Báo cáo hoạt động khu, điểm du lịch',
      organization: 'Sở Du lịch Thành phố Hồ Chí Minh',
      period: 'Tháng __/20__',
      notes: '',
    },
    sections: [
      { id: 's1', title: 'Lượt khách tham quan', required: true },
      { id: 's2', title: 'Công tác an toàn, vệ sinh môi trường', required: true },
      { id: 's3', title: 'Hoạt động truyền thông, sự kiện', required: false },
    ],
    docxFile: null,
    isDefault: false,
    isActive: true,
    updatedAt: '2026-05-20T10:05:00+07:00',
    updatedBy: 'Trần Văn Bình',
  },
  {
    id: 'tpl_lu_hanh',
    name: 'Báo cáo năm — doanh nghiệp lữ hành',
    description: 'Mẫu cũ năm 2025, giữ lại để tra cứu. Đã ngừng áp dụng từ 01/2026.',
    defaults: {
      title: 'Báo cáo hoạt động kinh doanh lữ hành',
      organization: 'Sở Du lịch Thành phố Hồ Chí Minh',
      period: 'Năm 20__',
      notes: 'Kèm bản sao giấy phép kinh doanh lữ hành còn hiệu lực.',
    },
    sections: [
      { id: 's1', title: 'Số lượng tour và khách phục vụ', required: true },
      { id: 's2', title: 'Thị trường khách trọng điểm', required: false },
    ],
    docxFile: {
      filename: 'Mau-lu-hanh-2025.docx',
      size: 52_100,
      uploadedAt: '2025-11-02T08:00:00+07:00',
    },
    isDefault: false,
    isActive: false,
    updatedAt: '2025-12-28T16:40:00+07:00',
    updatedBy: 'Nguyễn Thị Hà',
  },
];
