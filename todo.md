# Sale Travel Tracker - TODO List

## Phase 1: วางแผนออกแบบ UI/UX และโครงสร้างข้อมูล
- [x] สร้างไฟล์ design.md
- [x] สร้างไฟล์ todo.md

### Phase 2: สร้างโครงสร้างข้อมูลและ utilities
- [x] สร้าง types สำหรับ Sale, Customer, Trip, Settings
- [x] สร้าง storage utilities สำหรับ AsyncStorage
- [x] สร้าง helper functions สำหรับคำนวณค่าเดินทาง
- [x] สร้าง helper functions สำหรับ filter และ aggregate ข้อมูลล

## Phase 3: พัฒนาหน้าจัดการ Sale และลูกค้า
- [x] สร้าง Tab Bar Navigation
- [x] สร้างหน้า Sales Management
  - [x] แสดงรายการ Sale
  - [x] เพิ่ม Sale ใหม่
  - [x] แก้ไขข้อมูล Sale
  - [x] ลบ Sale
- [x] สร้างหน้า Customers Management
  - [x] แสดงรายการลูกค้า
  - [x] เพิ่มลูกค้าใหม่
  - [x] แก้ไขข้อมูลลูกค้า
  - [x] ลบลูกค้า

## Phase 4: พัฒนาระบบบันทึกการเดินทาง
- [x] สร้างหน้า Add Trip
  - [x] Form สำหรับบันทึกการเดินทาง
  - [x] เลือก Sale และลูกค้า
  - [x] คำนวณค่าเดินทางอัตโนมัติ
  - [x] บันทึกข้อมูล
- [x] สร้างหน้า Trips List
  - [x] แสดงรายการการเดินทางทั้งหมด
  - [x] Filter ตามวันที่, Sale, ลูกค้า
  - [x] แก้ไขการเดินทาง
  - [x] ลบการเดินทาง

## Phase 5: พัฒนาหน้ารายงานสรุปผล
- [x] สร้างหน้า Reports
  - [x] Tab switcher รายวัน/รายเดือน
  - [x] Date/Month picker
  - [x] แสดงสรุปรวมทั้งหมด
  - [x] แสดงรายละเอียดแยกตาม Sale
  - [x] Expand/Collapse รายละเอียด

## Phase 6: สร้างหน้า Home และ Settings
- [x] สร้างหน้า Home (Dashboard)
  - [x] แสดงสถิติวันนี้
  - [x] ปุ่มด่วนบันทึกการเดินทาง
  - [x] รายการเดินทางล่าสุด
- [ ] สร้างหน้า Settings
  - [ ] ตั้งค่าเรทน้ำมันเริ่มต้น
  - [ ] เกี่ยวกับแอป

## Phase 7: สร้างโลโก้และปรับแต่ง branding
- [x] สร้างโลโก้แอปด้วย AI
- [x] อัปเดต app.config.ts
- [x] อัปเดต theme c## Phase 8: ทดสอบและปรับปรุง
- [x] ทดสอบการทำงานทั้งหมด
- [x] ปรับปรุง UI/UX
- [x] สร้างเอกสารและคู่มือ# Phase 9: นำเสนอผลลัพธ์
- [ ] สร้าง checkpoint
- [ ] เขียนคู่มือการใช้งาน
- [ ] นำเสนอให้ผู้ใช้

## New Feature: แผนที่และ GPS Tracking

### Phase 1: ติดตั้ง dependencies
- [x] ติดตั้ง expo-location สำหรับ GPS
- [x] ติดตั้ง react-native-maps สำหรับแผนที่
- [x] ติดตั้ง geolib สำหรับคำนวณระยะทาง

### Phase 2: ระบบติดตาม GPS
- [x] สร้าง GPS tracking service
- [x] บันทึกตำแหน่ง GPS เป็น waypoints
- [x] คำนวณระยะทางจาก waypoints
- [x] เก็บข้อมูล route ใน storage

### Phase 3: หน้าแผนที่
- [x] สร้างหน้า Map View
- [x] แสดง marker สำหรับลูกค้า
- [x] แสดงเส้นทางการเดินทาง (polyline)
- [x] แสดงระยะทางบนแผนที่

### Phase 4: ผสานเข้ากับระบบเดิม
- [x] เพิ่มปุ่ม "เริ่มบันทึกเส้นทาง" ในหน้า Trips
- [x] บันทึก GPS route พร้อมกับ trip
- [x] แสดงปุ่ม "ดูแผนที่" ในรายการ trip
- [x] อัปเดต Trip type ให้รองรับ route data

### Phase 5: ทดสอบ
- [x] ทดสอบ GPS tracking
- [x] ทดสอบการคำนวณระยะทาง
- [x] ทดสอบการแสดงผลบนแผนที่
