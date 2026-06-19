# **Business Requirement Document (BRD)**

## **Sistem Analisa Penjualan Terintegrasi POS (F\&B)**

**Tanggal:** 19 Juni 2026

**Penulis:** Senior System Analyst

### **1\. Pendahuluan**

#### **1.1 Latar Belakang**

Perusahaan F\&B kami telah berkembang pesat dengan pembukaan banyak cabang (branch) yang tersebar di berbagai domisili dan regional. Saat ini, proses pengumpulan dan analisa data penjualan dari setiap cabang yang menggunakan sistem Point of Sale (POS) masih memerlukan integrasi yang lebih baik untuk menghasilkan *insight* yang cepat, akurat, dan komprehensif. Dibutuhkan sebuah sistem analisa penjualan terpusat yang terintegrasi langsung dengan sistem POS di seluruh cabang untuk mendukung pengambilan keputusan strategis.

#### **1.2 Tujuan**

Tujuan utama dari sistem ini adalah:

* Mengintegrasikan data penjualan dari seluruh sistem POS cabang ke dalam satu *data warehouse* atau *dashboard* terpusat.  
* Menyediakan metrik dan indikator kinerja utama (KPI) penjualan yang komprehensif secara otomatis dan *real-time* (atau *near real-time*).  
* Memfasilitasi analisis kinerja cabang berdasarkan target, regional, dan tingkat kematangan (maturity) toko.  
* Membantu manajemen dalam mengidentifikasi cabang dengan performa tinggi, sehat, perlu perhatian, atau kritis untuk tindakan perbaikan yang tepat sasaran.  
* Menyediakan tampilan visual interaktif (dashboard) yang menyajikan seluruh metrik analisis secara terpadu.

#### **1.3 Ruang Lingkup**

Sistem ini akan mencakup pengumpulan data transaksi dari POS, pemrosesan data (agregasi dan perhitungan), dan penyajian data dalam bentuk *dashboard* analitik interaktif yang memuat seluruh fitur yang telah ditentukan.

### **2\. Kebutuhan Fungsional (Functional Requirements)**

Sistem harus mampu menyediakan fitur-fitur analitik berikut yang akan disajikan dalam Dashboard:

#### **2.1 Analisa Penjualan Waktu (Time-based Analytics)**

* **REQ-01:** Dashboard harus menampilkan metrik **Total Penjualan per Bulan**.  
* **REQ-02:** Dashboard harus menampilkan metrik **Total Penjualan per Tahun**.  
* **REQ-03:** Dashboard harus menghitung dan menampilkan metrik **Rerata (Average) Penjualan per Bulan**.  
* **REQ-04:** Dashboard harus menghitung dan menampilkan metrik **Rerata (Average) Penjualan per Hari**.

#### **2.2 Analisa Penjualan Geografis (Geographical Analytics)**

* **REQ-05:** Dashboard harus menampilkan **Total Penjualan per Regional**.  
* **REQ-06:** Dashboard harus menampilkan **Total Penjualan per Cabang (Branch)**.  
* **REQ-07:** Dashboard harus menghitung dan menampilkan **Rerata Total Penjualan per Regional**.  
* **REQ-08:** Dashboard harus menghitung dan menampilkan **Rerata Total Penjualan per Cabang**.  
* **REQ-09:** Dashboard harus memvisualisasikan **Kontribusi Sales (%) per Regional** terhadap total keseluruhan (misal: Pie/Donut Chart).  
* **REQ-10:** Dashboard harus memvisualisasikan **Kontribusi Sales (%) per Cabang** terhadap total regional atau total keseluruhan.

#### **2.3 Analisa Pencapaian Target (Target Achievement Analytics)**

* **REQ-11:** Sistem harus memungkinkan input/konfigurasi **Target Harian** untuk setiap cabang.  
* **REQ-12:** Sistem harus membedakan pengelompokan Target Harian berdasarkan jenis hari:  
  * Weekday (Senin-Jumat)  
  * Weekend (Sabtu-Minggu)  
  * Tanggal Merah (Public Holiday)  
* **REQ-13:** Dashboard harus secara otomatis mengklasifikasikan dan menyorot pencapaian harian cabang ke dalam 4 status berikut (disarankan menggunakan indikator warna):  
  * **Champion (Hijau/Biru):** Pencapaian \> 100% dari target.  
  * **Healthy (Hijau Muda):** Pencapaian 90% \- 100% dari target.  
  * **Warning (Kuning/Oranye):** Pencapaian 80% \- 89.99% dari target.  
  * **Critical (Merah):** Pencapaian \< 80% dari target.

#### **2.4 Analisa Kematangan Toko (Store Maturity Analytics)**

* **REQ-14:** Sistem harus mengklasifikasikan setiap cabang ke dalam kelompok kematangan (Maturity) berdasarkan umur operasional:  
  * **Mature:** Beroperasi \> 5 tahun.  
  * **Stabil:** Beroperasi 3 \- 5 tahun.  
  * **Growth:** Beroperasi \< 3 tahun.  
* **REQ-15:** Dashboard harus menganalisa dan memvisualisasikan **Kontribusi Penjualan dibagi berdasarkan kategori Maturity** (Mature vs Stabil vs Growth).

#### **2.5 Dashboard Keseluruhan**

* **REQ-16:** Sistem harus memiliki antarmuka **Dashboard Terpadu** yang menggabungkan dan menyajikan semua data dari REQ-01 hingga REQ-15 dalam satu tampilan yang mudah dibaca, interaktif, dan dapat difilter (misalnya berdasarkan rentang tanggal, regional, atau cabang).

### **3\. Kebutuhan Non-Fungsional (Non-Functional Requirements)**

* **Integrasi:** Sistem harus memiliki API atau konektor yang aman untuk menarik data dari sistem POS yang ada secara otomatis (misalnya batch processing harian atau *near real-time*).  
* **Performa:** Dashboard analitik harus memuat data (*load time*) dalam waktu kurang dari 5 detik untuk query standar.  
* **Keamanan:** Akses ke dashboard harus dibatasi menggunakan sistem *Role-Based Access Control* (RBAC) (misalnya: Area Manager hanya melihat regionalnya, C-Level melihat seluruhnya).  
* **Ketersediaan (Availability):** Sistem diharapkan memiliki uptime 99.5%.  
* **Tampilan (UI/UX):** Dashboard harus responsif dan dapat diakses dengan baik melalui perangkat desktop maupun tablet.

### **4\. Diagram Kebutuhan (Requirement Diagrams)**

#### **4.1 Use Case Diagram (Konseptual)**

Diagram ini menggambarkan interaksi antara pengguna dan fitur sistem analitik (Dashboard).

\[Aktor\]  
  \- Management (C-Level/Direktur)  
  \- Regional Manager  
  \- Branch Manager  
  \- Sistem POS (Aktor Sistem)

\[Use Cases\]  
  (Sistem POS) \---\> (Mengirim Data Transaksi Harian)

  (Management) \---\> (Mengakses Dashboard Utama/Executive)  
  (Management) \---\> (Melihat Total Penjualan & Rerata)  
  (Management) \---\> (Melihat Kontribusi per Regional & Maturity)

  (Regional Manager) \---\> (Mengakses Dashboard Regional)  
  (Regional Manager) \---\> (Melihat Kontribusi & Rerata per Cabang)  
  (Regional Manager) \---\> (Memantau Status Pencapaian Target Cabang \- Champion/Healthy/Warning/Critical)

  (Branch Manager) \---\> (Mengakses Dashboard Cabang)  
  (Branch Manager) \---\> (Melihat Pencapaian Target Harian vs Tipe Hari)

#### **4.2 Entity Relationship Diagram / Data Model (Sederhana)**

Untuk mendukung fitur Dashboard di atas, model data dasar yang dibutuhkan dari integrasi POS adalah sebagai berikut:

* **Tabel Dim\_Branch:** Branch\_ID, Branch\_Name, Regional\_ID, Open\_Date (untuk hitung Maturity), Status.  
* **Tabel Dim\_Regional:** Regional\_ID, Regional\_Name.  
* **Tabel Dim\_Calendar:** Date, Day\_of\_Week, Is\_Weekend, Is\_Public\_Holiday.  
* **Tabel Fact\_Target:** Branch\_ID, Date\_Type (Weekday/Weekend/Holiday), Target\_Amount.  
* **Tabel Fact\_Sales (Data dari POS):** Transaction\_ID, Branch\_ID, Date, Total\_Amount.