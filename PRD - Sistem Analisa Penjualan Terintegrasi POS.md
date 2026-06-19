# **PRODUCT REQUIREMENTS DOCUMENT (PRD)**

**Nama Produk:** F\&B Centralized Sales Analytics Dashboard

**Versi Dokumen:** 2.0

**Tanggal Pembaruan:** 19 Juni 2026

**Penulis:** Senior System Analyst

**Status:** 🟢 Approved for MVP (Phase 1\)

## **1\. Executive Summary**

### **1.1 Visi Produk**

Membangun *Single Source of Truth* (SSOT) untuk seluruh metrik penjualan F\&B perusahaan. Produk ini bertujuan mentransformasi data mentah dari sistem Point of Sale (POS) di ratusan cabang menjadi *actionable insights* visual secara *near real-time*. Dengan dashboard terpusat ini, manajemen di berbagai level dapat mengambil keputusan proaktif, bukan reaktif.

### **1.2 Masalah yang Diselesaikan**

* Laporan penjualan yang terfragmentasi antar cabang (Silo Data).  
* Keterlambatan *insight* karena proses konsolidasi manual.  
* Kesulitan mengidentifikasi cabang yang under-perform (Critical/Warning) secara instan.  
* Kurangnya visibilitas komparatif antara umur cabang (Maturity) dan performa geografis.

### **1.3 Metrik Kesuksesan (Success Metrics / KPIs)**

* **Adopsi (DAU):** 90% dari Regional & Branch Manager mengakses dashboard secara harian.  
* **Efisiensi:** Penurunan waktu pembuatan laporan konsolidasi harian dari berjam-jam menjadi instan (0 jam kerja).  
* **Performa Sistem:** Waktu muat (*load time*) dashboard \< 5 detik pada p90 (persentil 90).

## **2\. Target Audience & Personas**

Sistem ini menggunakan *Role-Based Access Control* (RBAC) yang ketat untuk 3 persona utama:

| Persona | Peran & Akses | Kebutuhan Utama (JTBD \- Jobs to be Done) |
| :---- | :---- | :---- |
| **Bapak Budi** | **C-Level / Direktur** (Akses Global) | Melihat "Helicopter View". Memantau pertumbuhan YTD/MTD, membandingkan performa antar regional, dan melihat tren *Maturity* toko. |
| **Ibu Siti** | **Regional Manager** (Akses per Regional) | Memantau KPI cabang di wilayahnya. Butuh notifikasi visual cabang mana yang berstatus "Warning" atau "Critical" untuk inspeksi. |
| **Andi** | **Branch Manager** (Akses 1 Cabang) | Fokus pada pemenuhan target harian. Ingin melihat posisi *real-time* pencapaian penjualannya hari ini berdasarkan target tipe hari. |

## **3\. Scope of Work (Epics & User Stories)**

### **Epic 1: Sistem Integrasi Data (Backend & Data Engineering)**

*Fokus pada otomasi aliran data dari mesin POS ke Data Warehouse terpusat.*

* **Story 1.1: Ingesti Data POS Terjadwal**  
  * **As a** Data Pipeline System, **I want to** menarik/menerima data transaksi dari seluruh POS cabang setiap 15-30 menit **so that** dashboard menampilkan data *near real-time*.  
  * *Acceptance Criteria (AC):*  
    * Job ETL/ELT berjalan otomatis dengan toleransi keterlambatan maksimal 30 menit.  
    * Data yang ditarik mencakup: Transaction\_ID, Branch\_ID, Date/Time, Total\_Amount.  
* **Story 1.2: Manajemen Master Data & Kalkulasi Otomatis**  
  * **As a** System, **I want to** mengkalkulasi umur toko dan status pencapaian target harian secara dinamis **so that** frontend tinggal merender hasilnya.  
  * *AC:*  
    * Sistem otomatis melabeli cabang: Growth (\<3 th), Stabil (3-5 th), Mature (\>5 th) berdasarkan Dim\_Branch.Open\_Date.  
    * Sistem otomatis melabeli hari ini sebagai Weekday, Weekend, atau Holiday merujuk pada Dim\_Calendar.

### **Epic 2: Master Data Management (Admin Panel)**

*Fokus pada pengaturan input manual untuk target cabang.*

* **Story 2.1: Konfigurasi Target Harian**  
  * **As an** Admin, **I want to** menginput/mengunggah (via CSV) target nominal penjualan untuk tiap cabang **so that** sistem memiliki acuan untuk kalkulasi performa.  
  * *AC:*  
    * Admin dapat mengatur target berbeda per Branch\_ID untuk tipe hari: *Weekday*, *Weekend*, dan *Public Holiday*.

### **Epic 3: Unified Interactive Dashboard (Frontend UI/UX)**

*Implementasi REQ-01 hingga REQ-16.*

* **Story 3.1: Global Filter & Navigation (REQ-16)**  
  * **As a** User, **I want to** memfilter seluruh metrik di dashboard berdasarkan Rentang Tanggal, Regional, dan Cabang **so that** saya bisa fokus pada data spesifik.  
  * *AC:* Filter bersifat *sticky/global*. Mengubah filter akan memperbarui seluruh grafik di halaman secara asinkron (AJAX/React State).  
* **Story 3.2: Time-based & Geographical Widgets (REQ 01-10)**  
  * **As a** User, **I want to** melihat rangkuman penjualan dalam bentuk *Scorecard* dan *Chart* **so that** saya memahami tren dengan cepat.  
  * *AC:*  
    * *Scorecards:* Total Penjualan (Bulan/Tahun), Rerata Penjualan (Bulan/Hari).  
    * *Pie/Donut Chart:* % Kontribusi Sales per Regional dan per Cabang.  
    * *Bar/Line Chart:* Perbandingan rerata penjualan antar entitas.  
* **Story 3.3: Branch Performance Matrix (REQ 11-13)**  
  * **As a** Regional Manager, **I want to** melihat daftar cabang beserta indikator warna performanya **so that** saya tahu status kesehatan cabang secara instan.  
  * *AC:*  
    * Menampilkan *Data Table* dengan kolom: Nama Cabang, Target Harian, Aktual, % Pencapaian.  
    * **Wajib menggunakan Color-Coding:**  
      * 🔵/🟢 **Champion:** \> 100% (Hijau/Biru)  
      * 🟢 **Healthy:** 90% \- 100% (Hijau Muda)  
      * 🟡 **Warning:** 80% \- 89.99% (Kuning/Oranye)  
      * 🔴 **Critical:** \< 80% (Merah)  
* **Story 3.4: Store Maturity Analytics (REQ 14-15)**  
  * **As a** C-Level, **I want to** melihat kontribusi penjualan berdasarkan kematangan toko **so that** saya bisa mengevaluasi strategi ekspansi cabang baru.  
  * *AC:* Menampilkan *Stacked Bar Chart* atau *Treemap* yang membandingkan Total Sales di kelompok *Mature*, *Stabil*, dan *Growth*.

## **4\. Non-Functional Requirements (NFR)**

1. **Performance:** Query maksimal 5 detik untuk rentang data 1 tahun. Gunakan *Materialized Views* di database atau *caching* (Redis) di layer API.  
2. **Security & RBAC:** Implementasi Single Sign-On (SSO). *Row-Level Security* (RLS) diimplementasikan pada level API/Database—token JWT pengguna harus menentukan ID Regional/Cabang yang boleh diakses.  
3. **Availability:** SLA Uptime 99.5%.  
4. **UI/UX & Responsiveness:**  
   * Pendekatan **Desktop & Tablet First**. Mengingat Branch Manager sering menggunakan Tablet POS di toko, elemen UI (tombol, *dropdown*, tabel) harus ramah sentuhan (*touch-friendly*).  
   * Tema UI disarankan menggunakan kontras tinggi agar label warna performa (Merah/Kuning/Hijau) sangat menonjol (Aksesibilitas visual).

## **5\. Arsitektur Data (High-Level)**

* **Data Sources:** API/Database Gateway dari *POS System*.  
* **Data Processing:** *Apache Airflow / DBT / Cron* untuk memproses *batch* data tiap 15 menit ke Data Warehouse (misal: PostgreSQL / Google BigQuery).  
* **Data Model (Star Schema):**  
  * **Fact Table:** Fact\_Sales, Fact\_Target.  
  * **Dimension Tables:** Dim\_Branch (mengandung Open\_Date & Regional\_ID), Dim\_Regional, Dim\_Calendar (mengandung *flagging weekend/holiday*).

## **6\. Release Plan & Milestones**

Sistem akan dirilis menggunakan pendekatan Agile (Scrum):

* **Sprint 1 (Data Foundation):** Setup Data Warehouse, pembuatan script integrasi POS (Fact\_Sales), penyusunan tabel Dimensi.  
* **Sprint 2 (Backend & Master Data):** Pembuatan REST/GraphQL API, implementasi RBAC (SSO), UI Admin untuk input Target dan Master Hari.  
* **Sprint 3 (Frontend Dashboard):** Pengembangan *Unified Dashboard UI*, implementasi Global Filter, Chart Rerata & Geografis, Chart Maturity.  
* **Sprint 4 (Refinement & QA):** Implementasi matrik warna (Champion/Critical), optimasi performa *loading* \< 5 detik, UAT (User Acceptance Testing) bersama representatif C-Level & Regional Manager.

## **7\. Out of Scope (Tidak Masuk di Fase 1\)**

Hal berikut ditangguhkan untuk MVP Fase 1:

1. Analisa penjualan per-item/SKU (Menu terlaris).  
2. Kalkulasi HPP / COGS (Hanya berfokus pada *Gross Revenue*).  
3. Notifikasi via WhatsApp/Email (Pengguna harus login ke dashboard untuk melihat status).

**Sign-off & Approval:**

* \[ \] Product Manager  
* \[ \] Lead Engineer / Tech Lead  
* \[ \] UI/UX Designer  
* \[ \] Business Sponsor