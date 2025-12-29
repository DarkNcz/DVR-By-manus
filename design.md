# Sale Travel Tracker - Design Document

## App Overview
แอปพลิเคชันสำหรับบันทึกและจัดการการเดินทางของพนักงานขาย (Sale) ไปพบลูกค้า พร้อมระบบคำนวณค่าเดินทางและรายงานสรุปผล

## Target Platform
- **Mobile-first design** (iOS & Android)
- **Orientation**: Portrait (9:16)
- **Usage**: One-handed operation
- **Design System**: Apple Human Interface Guidelines (HIG)

## Color Scheme
- **Primary**: `#0a7ea4` - สีฟ้าเข้ม สำหรับปุ่มหลักและ highlight
- **Success**: `#22C55E` - สีเขียว สำหรับสถานะสำเร็จ
- **Warning**: `#F59E0B` - สีส้ม สำหรับการแจ้งเตือน
- **Error**: `#EF4444` - สีแดง สำหรับข้อผิดพลาด
- **Background**: `#ffffff` (light) / `#151718` (dark)
- **Surface**: `#f5f5f5` (light) / `#1e2022` (dark) - สำหรับการ์ดและพื้นหลังรอง

## Screen List

### 1. Home Screen (Dashboard)
**Purpose**: หน้าหลักแสดงสรุปข้อมูลและเข้าถึงฟีเจอร์หลัก

**Content**:
- สรุปสถิติวันนี้ (จำนวนการเดินทาง, ระยะทางรวม, ค่าใช้จ่ายรวม)
- ปุ่มด่วน: บันทึกการเดินทางใหม่
- รายการเดินทางล่าสุด (5 รายการ)

**Layout**:
- Header: ชื่อแอป + ไอคอน
- Stats Cards: 3 การ์ดแสดงสถิติแนวนอน
- Quick Action Button: ปุ่มใหญ่กลางหน้า "บันทึกการเดินทาง"
- Recent Trips List: รายการแบบ card

### 2. Sales Management Screen
**Purpose**: จัดการข้อมูลพนักงานขาย

**Content**:
- รายการ Sale ทั้งหมด
- ปุ่มเพิ่ม Sale ใหม่
- แต่ละ Sale card แสดง: ชื่อ, จำนวนการเดินทาง, ค่าใช้จ่ายรวม

**Actions**:
- เพิ่ม Sale ใหม่ (เปิด Modal/Sheet)
- แก้ไขข้อมูล Sale (แตะที่การ์ด)
- ลบ Sale (swipe left)

**Form Fields** (Add/Edit):
- ชื่อ Sale (required)
- เบอร์โทรศัพท์ (optional)
- อีเมล (optional)

### 3. Customers Management Screen
**Purpose**: จัดการข้อมูลลูกค้า

**Content**:
- รายการลูกค้าทั้งหมด
- ปุ่มเพิ่มลูกค้าใหม่
- แต่ละ Customer card แสดง: ชื่อ, ที่อยู่, จำนวนครั้งที่เข้าพบ

**Actions**:
- เพิ่มลูกค้าใหม่ (เปิด Modal/Sheet)
- แก้ไขข้อมูลลูกค้า (แตะที่การ์ด)
- ลบลูกค้า (swipe left)

**Form Fields** (Add/Edit):
- ชื่อลูกค้า (required)
- ที่อยู่ (required, multiline)
- เบอร์โทรศัพท์ (optional)
- อีเมล (optional)

### 4. Add Trip Screen
**Purpose**: บันทึกการเดินทางใหม่

**Content**:
- Form สำหรับบันทึกการเดินทาง

**Form Fields**:
- เลือก Sale (dropdown/picker)
- เลือกลูกค้า (dropdown/picker)
- วันที่เดินทาง (date picker, default วันนี้)
- ระยะทาง (กม.) (number input)
- เรทน้ำมัน (บาท/กม.) (number input, default ค่าล่าสุด)
- ค่าเดินทาง (auto-calculated, read-only) = ระยะทาง × เรทน้ำมัน
- หมายเหตุ (optional, multiline)

**Actions**:
- บันทึก (primary button)
- ยกเลิก (secondary button)

### 5. Trips List Screen
**Purpose**: แสดงรายการการเดินทางทั้งหมด

**Content**:
- รายการการเดินทางแบบ list
- Filter: วันที่, Sale, ลูกค้า
- แต่ละรายการแสดง: วันที่, Sale, ลูกค้า, ระยะทาง, ค่าเดินทาง

**Actions**:
- ดูรายละเอียด (แตะที่การ์ด)
- แก้ไข (ในหน้ารายละเอียด)
- ลบ (swipe left)

### 6. Reports Screen
**Purpose**: รายงานสรุปผลการเดินทาง

**Content**:
- Tab switcher: รายวัน / รายเดือน
- Date picker สำหรับเลือกวัน/เดือน
- สรุปรวมทั้งหมด: จำนวนเที่ยว, ระยะทางรวม, ค่าใช้จ่ายรวม
- รายละเอียดแยกตาม Sale (expandable list)
  - ชื่อ Sale
  - จำนวนเที่ยว
  - ระยะทางรวม
  - ค่าใช้จ่ายรวม
  - รายการเดินทาง (เมื่อ expand)

**Actions**:
- สลับระหว่างรายวัน/รายเดือน
- เลือกวันที่/เดือน
- Expand/Collapse รายละเอียดแต่ละ Sale

### 7. Settings Screen
**Purpose**: ตั้งค่าแอป

**Content**:
- ตั้งค่าเรทน้ำมันเริ่มต้น
- เกี่ยวกับแอป
- เวอร์ชัน

## Key User Flows

### Flow 1: บันทึกการเดินทางใหม่
1. ผู้ใช้เปิดแอป → เห็น Home Screen
2. แตะปุ่ม "บันทึกการเดินทาง" → เปิด Add Trip Screen
3. เลือก Sale จาก dropdown
4. เลือกลูกค้าจาก dropdown
5. กรอกระยะทาง (กม.)
6. กรอกเรทน้ำมัน (หรือใช้ค่าเริ่มต้น)
7. ระบบคำนวณค่าเดินทางอัตโนมัติ
8. กรอกหมายเหตุ (ถ้ามี)
9. แตะปุ่ม "บันทึก" → กลับไป Home Screen พร้อมแสดงข้อความสำเร็จ

### Flow 2: จัดการข้อมูล Sale
1. ผู้ใช้เปิด Tab "Sales" → เห็นรายการ Sale ทั้งหมด
2. แตะปุ่ม "+" → เปิด Add Sale Modal
3. กรอกชื่อ Sale และข้อมูลอื่นๆ
4. แตะ "บันทึก" → Modal ปิด, รายการ Sale อัปเดต
5. (แก้ไข) แตะที่ Sale card → เปิด Edit Modal → แก้ไข → บันทึก
6. (ลบ) Swipe left ที่ Sale card → ปุ่มลบปรากฏ → ยืนยันลบ

### Flow 3: ดูรายงานรายวัน
1. ผู้ใช้เปิด Tab "Reports" → เห็นรายงานรายวันของวันนี้
2. เห็นสรุปรวม: จำนวนเที่ยว, ระยะทาง, ค่าใช้จ่าย
3. เห็นรายการ Sale พร้อมข้อมูลสรุป
4. แตะที่ Sale card → Expand เพื่อดูรายละเอียดการเดินทางแต่ละเที่ยว
5. (เปลี่ยนวัน) แตะ date picker → เลือกวันที่ → รายงานอัปเดต

### Flow 4: ดูรายงานรายเดือน
1. ผู้ใช้อยู่ที่ Reports Screen
2. แตะ Tab "รายเดือน" → แสดงรายงานของเดือนปัจจุบัน
3. เห็นสรุปรวมทั้งเดือน
4. เห็นรายการ Sale พร้อมสถิติรายเดือน
5. (เปลี่ยนเดือน) แตะ month picker → เลือกเดือน → รายงานอัปเดต

## Navigation Structure

**Tab Bar** (Bottom Navigation):
- Home (house icon)
- Sales (person.2 icon)
- Customers (building icon)
- Trips (car icon)
- Reports (chart.bar icon)

## Data Storage Strategy

**Local Storage (AsyncStorage)**:
- ข้อมูลทั้งหมดจะเก็บในเครื่อง
- ไม่ต้องการ user authentication
- ไม่ต้องการ backend sync

**Data Structure**:
```typescript
// Sales
interface Sale {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  createdAt: Date;
}

// Customers
interface Customer {
  id: string;
  name: string;
  address: string;
  phone?: string;
  email?: string;
  createdAt: Date;
}

// Trips
interface Trip {
  id: string;
  saleId: string;
  customerId: string;
  date: Date;
  distance: number; // กม.
  fuelRate: number; // บาท/กม.
  cost: number; // คำนวณจาก distance * fuelRate
  note?: string;
  createdAt: Date;
}

// Settings
interface Settings {
  defaultFuelRate: number; // บาท/กม.
}
```

## Interaction Design

### Press Feedback
- **Primary buttons**: Scale (0.97) + light haptic
- **List items**: Opacity (0.7)
- **Icons**: Opacity (0.6)

### Animations
- **Screen transitions**: Subtle fade (250ms)
- **Modal/Sheet**: Slide up from bottom (300ms)
- **List item add/remove**: Fade + scale (200ms)

### Haptics
- Button tap: Light impact
- Success action: Success notification
- Delete action: Medium impact
- Error: Error notification

## Technical Notes

- ใช้ **AsyncStorage** สำหรับเก็บข้อมูลในเครื่อง
- ใช้ **uuid** สำหรับ generate ID
- ใช้ **date-fns** หรือ **dayjs** สำหรับจัดการวันที่
- ใช้ **FlatList** สำหรับแสดงรายการ
- ใช้ **Modal** หรือ **Bottom Sheet** สำหรับ forms
- ใช้ **React Hook Form** สำหรับจัดการ forms (optional)
