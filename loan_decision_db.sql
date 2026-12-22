-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 22, 2026 at 03:21 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `loan_decision_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `credit_histories`
--

CREATE TABLE `credit_histories` (
  `history_id` bigint(20) NOT NULL,
  `active_loans` int(11) DEFAULT NULL,
  `closed_loans` int(11) DEFAULT NULL,
  `credit_age_months` int(11) DEFAULT NULL,
  `defaults` int(11) DEFAULT NULL,
  `late_payments` int(11) DEFAULT NULL,
  `total_borrowed` decimal(18,2) DEFAULT NULL,
  `total_loans` int(11) DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `customer_id` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `credit_histories`
--

INSERT INTO `credit_histories` (`history_id`, `active_loans`, `closed_loans`, `credit_age_months`, `defaults`, `late_payments`, `total_borrowed`, `total_loans`, `updated_at`, `customer_id`) VALUES
(1, 1, 4, 60, 0, 0, 350000000.00, 5, NULL, 1);

-- --------------------------------------------------------

--
-- Table structure for table `loan_applications`
--

CREATE TABLE `loan_applications` (
  `application_id` bigint(20) NOT NULL,
  `address` text DEFAULT NULL,
  `applicant_name` varchar(100) NOT NULL,
  `company_name` varchar(100) DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `credit_score` int(11) DEFAULT NULL,
  `current_debt` decimal(18,2) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `decision` enum('APPROVED','REJECTED','PENDING_REVIEW') DEFAULT NULL,
  `employment_type` enum('FULL_TIME','PART_TIME','SELF_EMPLOYED','UNEMPLOYED') DEFAULT NULL,
  `gender` varchar(10) DEFAULT NULL,
  `id_number` varchar(20) NOT NULL,
  `interest_rate` decimal(5,2) DEFAULT NULL,
  `loan_amount` decimal(18,2) NOT NULL,
  `loan_purpose` text DEFAULT NULL,
  `loan_term` int(11) NOT NULL,
  `monthly_income` decimal(18,2) NOT NULL,
  `processed_at` datetime(6) DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `risk_level` enum('LOW','MEDIUM','HIGH') DEFAULT NULL,
  `status` enum('DRAFT','SUBMITTED','PROCESSING','SCORED','APPROVED','REJECTED','PENDING_REVIEW','NOTIFIED','COMPLETED') NOT NULL,
  `submitted_at` datetime(6) DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `approved_by` bigint(20) DEFAULT NULL,
  `customer_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `loan_applications`
--

INSERT INTO `loan_applications` (`application_id`, `address`, `applicant_name`, `company_name`, `created_at`, `credit_score`, `current_debt`, `date_of_birth`, `decision`, `employment_type`, `gender`, `id_number`, `interest_rate`, `loan_amount`, `loan_purpose`, `loan_term`, `monthly_income`, `processed_at`, `rejection_reason`, `risk_level`, `status`, `submitted_at`, `updated_at`, `approved_by`, `customer_id`) VALUES
(1, '123 Nguyen Trai, Ha Noi', 'Nguyen Van A', 'Cong ty ABC', '2026-04-10 08:00:00.000000', NULL, 5000000.00, '1990-05-15', NULL, 'FULL_TIME', 'MALE', '001099012345', NULL, 150000000.00, 'Mua nha', 24, 25000000.00, NULL, '21321321321321', NULL, 'DRAFT', '2026-04-10 09:00:00.000000', '2026-12-08 21:18:35.000000', NULL, 1),
(2, '123 Nguyen Trai, Ha Noi', 'Nguyen Van A', 'Cong ty ABC', '2026-01-09 08:00:00.000000', 720, 5000000.00, '1990-05-15', 'APPROVED', 'FULL_TIME', 'MALE', '001099012345', 8.50, 100000000.00, 'Mua xe oto', 24, 25000000.00, '2026-01-11 10:00:00.000000', NULL, 'LOW', 'APPROVED', '2026-01-10 09:00:00.000000', '2026-01-11 10:00:00.000000', 3, 1),
(3, '123 Nguyen Trai, Ha Noi', 'Nguyen Van A', 'Cong ty ABC', '2026-02-05 08:00:00.000000', 580, 15000000.00, '1990-05-15', 'REJECTED', 'FULL_TIME', 'MALE', '001099012345', NULL, 50000000.00, 'Du lich', 12, 25000000.00, '2026-02-06 10:00:00.000000', 'Diem tin dung thap, ty le no tren thu nhap cao', 'HIGH', 'REJECTED', '2026-02-05 09:00:00.000000', '2026-02-06 10:00:00.000000', 2, 1),
(4, '123 Nguyen Trai, Ha Noi', 'Nguyen Van A', 'Cong ty ABC', '2026-03-01 08:00:00.000000', 680, 5000000.00, '1990-05-15', 'APPROVED', 'FULL_TIME', 'MALE', '001099012345', 9.00, 300000000.00, 'Sua nha', 36, 25000000.00, '2026-12-08 21:27:59.000000', NULL, 'MEDIUM', 'APPROVED', '2026-03-01 09:00:00.000000', '2026-12-08 21:27:59.000000', 3, 1),
(5, '123 Nguyen Trai, Ha Noi', 'Nguyen Van A', 'Cong ty ABC', '2026-04-01 08:00:00.000000', NULL, 5000000.00, '1990-05-15', NULL, 'FULL_TIME', 'MALE', '001099012345', NULL, 80000000.00, 'Kinh doanh', 18, 25000000.00, NULL, NULL, NULL, 'DRAFT', NULL, '2026-04-01 08:00:00.000000', NULL, 1),
(6, '123 Nguyen Trai Ha Noi', 'Nguyen Van A', 'Cong ty ABC', '2026-12-01 20:42:53.000000', 548, 5000000.00, '1990-05-15', 'REJECTED', 'FULL_TIME', 'MALE', '001099099999', NULL, 200000000.00, 'Mua nha', 24, 25000000.00, '2026-12-01 20:42:53.000000', 'High risk level detected', 'HIGH', 'REJECTED', '2026-12-01 20:42:53.000000', '2026-12-01 20:42:53.000000', NULL, 1),
(7, '123 Nguyen Trai Ha Noi', 'Nguyen Van A', 'Cong ty ABC', '2026-12-01 20:42:53.000000', 548, 0.00, '1990-05-15', 'APPROVED', 'FULL_TIME', 'MALE', '001099088888', NULL, 600000000.00, 'Mua nha lon', 36, 50000000.00, '2026-12-01 20:42:53.000000', NULL, 'MEDIUM', 'APPROVED', '2026-12-01 20:42:53.000000', '2026-12-01 20:42:53.000000', 3, 1),
(8, '123 Nguyen Trai Ha Noi', 'Nguyen Van A', 'Cong ty ABC', '2026-12-01 20:42:53.000000', 548, 0.00, '1990-05-15', 'REJECTED', 'FULL_TIME', 'MALE', '001099077777', NULL, 550000000.00, 'Kinh doanh', 36, 50000000.00, '2026-12-01 20:42:53.000000', 'Ho so khong du dieu kien, thu nhap khong dam bao kha nang tra no', 'MEDIUM', 'REJECTED', '2026-12-01 20:42:53.000000', '2026-12-01 20:42:53.000000', NULL, 1),
(9, '123 Nguyen Trai Ha Noi', 'Nguyen Van A', 'Cong ty ABC', '2026-12-01 20:42:53.000000', 789, 5000000.00, '1990-05-15', 'REJECTED', 'FULL_TIME', 'MALE', '001099066666', NULL, 100000000.00, 'Du lich', 12, 25000000.00, '2026-12-08 21:19:19.000000', 'High risk level detected', 'HIGH', 'REJECTED', '2026-12-08 21:18:57.000000', '2026-12-08 21:19:19.000000', NULL, 1),
(10, 'qưewqe', 'Lý Thị Phương', 'ABC', '2026-12-09 19:27:44.000000', 548, 500000.00, '1990-08-21', 'REJECTED', 'FULL_TIME', 'FEMALE', '01234566789', NULL, 10000000.00, 'CAR', 12, 10000000.00, '2026-12-09 19:31:02.000000', 'Credit score below minimum threshold', 'LOW', 'REJECTED', '2026-12-09 19:27:44.000000', '2026-12-09 19:31:02.000000', NULL, 4),
(11, '1111', 'Lý Thị Phương', 'ABC', '2026-12-09 19:35:48.000000', 713, 0.00, '2000-05-02', 'APPROVED', 'PART_TIME', 'FEMALE', '01234566789', NULL, 10000000.00, 'CAR', 24, 10000000.00, '2026-12-09 19:37:01.000000', NULL, 'LOW', 'APPROVED', '2026-12-09 19:35:48.000000', '2026-12-09 19:37:01.000000', NULL, 4),
(12, 'HN', 'Trần Trân', '123 cty', '2026-12-09 19:57:08.000000', 707, 8500000.00, '2008-11-29', 'REJECTED', 'FULL_TIME', 'FEMALE', '0987654321', NULL, 60000000.00, 'OTHER', 6, 20000000.00, '2026-12-09 20:01:51.000000', 'High risk level detected', 'HIGH', 'REJECTED', '2026-12-09 19:57:08.000000', '2026-12-09 20:01:51.000000', NULL, 5),
(13, '1', 'Trần Trân', 'ABC', '2026-12-09 21:25:15.000000', 713, 0.00, '1990-01-31', 'APPROVED', 'FULL_TIME', 'FEMALE', '01234566789', 10.00, 100000000.00, 'CAR', 12, 90000000.00, '2026-12-09 21:25:41.000000', NULL, 'LOW', 'APPROVED', '2026-12-09 21:25:15.000000', '2026-12-09 21:25:41.000000', NULL, 4),
(14, 'HN', 'Nguyễn Văn B', 'Cty 465', '2026-12-11 17:24:02.000000', 713, 0.00, '2003-09-02', 'APPROVED', 'SELF_EMPLOYED', 'MALE', '01234566789', 10.00, 50000000.00, 'CAR', 12, 15000000.00, '2026-12-11 17:25:35.000000', NULL, 'LOW', 'APPROVED', '2026-12-11 17:24:02.000000', '2026-12-11 17:25:35.000000', NULL, 4),
(15, 'HN', 'Nguyễn Văn B', 'ABC', '2026-12-11 17:34:07.000000', 707, 10000000.00, '1999-12-31', 'REJECTED', 'SELF_EMPLOYED', 'FEMALE', '01234566789', NULL, 500000000.00, 'BUSINESS', 24, 25000000.00, '2026-12-11 17:34:37.000000', 'High risk level detected', 'HIGH', 'REJECTED', '2026-12-11 17:34:07.000000', '2026-12-11 17:34:37.000000', NULL, 4),
(16, 'HN', 'Nguyễn Văn B', '123', '2026-12-11 17:42:19.000000', 713, 0.00, '2000-11-10', 'APPROVED', 'SELF_EMPLOYED', 'MALE', '01234566789', 10.00, 100000000.00, 'RENOVATION', 12, 50000000.00, '2026-12-11 17:42:46.000000', NULL, 'LOW', 'APPROVED', '2026-12-11 17:42:19.000000', '2026-12-11 17:42:46.000000', NULL, 4),
(17, 'HN', 'Nguyễn Văn B', 'ABC', '2026-12-11 18:18:35.000000', 792, 0.00, '2000-11-10', 'PENDING_REVIEW', 'SELF_EMPLOYED', 'MALE', '01234566789', NULL, 550000000.00, 'BUSINESS', 48, 20000000.00, '2026-12-11 18:18:53.000000', NULL, 'HIGH', 'PENDING_REVIEW', '2026-12-11 18:18:35.000000', '2026-12-11 18:18:53.000000', NULL, 1),
(18, 'HN', 'Nguyễn Văn B', 'ABC', '2026-12-11 18:26:01.000000', NULL, 0.00, '2000-11-10', NULL, 'SELF_EMPLOYED', NULL, '01234566789', NULL, 300000000.00, 'BUSINESS', 12, 10000000.00, NULL, 'tra ho so kh', NULL, 'SUBMITTED', '2026-12-11 18:51:07.000000', '2026-12-11 18:51:07.000000', NULL, 1),
(19, 'HN', 'Nguyễn Văn B', 'ABC', '2026-12-19 19:49:35.000000', NULL, 0.00, '2000-11-10', NULL, 'SELF_EMPLOYED', 'FEMALE', '01234566789', NULL, 50000000.00, 'BUSINESS', 6, 15000000.00, NULL, NULL, NULL, 'DRAFT', NULL, '2026-12-19 19:49:35.000000', NULL, 1),
(20, 'HN', 'Nguyễn Văn B', 'ABC', '2026-12-19 19:49:54.000000', NULL, 0.00, '2000-11-10', NULL, 'SELF_EMPLOYED', 'FEMALE', '01234566789', NULL, 50000000.00, 'BUSINESS', 6, 15000000.00, NULL, NULL, NULL, 'DRAFT', NULL, '2026-12-19 19:49:54.000000', NULL, 1),
(21, 'HN', 'Nguyễn Văn B', 'ABC', '2026-12-19 19:50:25.000000', NULL, 0.00, '2000-11-10', NULL, 'SELF_EMPLOYED', 'FEMALE', '123123123', NULL, 50000000.00, 'BUSINESS', 6, 15000000.00, NULL, NULL, NULL, 'SUBMITTED', '2026-12-19 19:50:25.000000', '2026-12-19 19:50:25.000000', NULL, 1);

-- --------------------------------------------------------

--
-- Table structure for table `loan_documents`
--

CREATE TABLE `loan_documents` (
  `document_id` bigint(20) NOT NULL,
  `content_type` varchar(100) DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `document_type` varchar(50) DEFAULT NULL,
  `file_path` varchar(500) NOT NULL,
  `file_size` bigint(20) DEFAULT NULL,
  `original_filename` varchar(255) NOT NULL,
  `stored_filename` varchar(255) NOT NULL,
  `application_id` bigint(20) NOT NULL,
  `uploaded_by` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `loan_documents`
--

INSERT INTO `loan_documents` (`document_id`, `content_type`, `created_at`, `document_type`, `file_path`, `file_size`, `original_filename`, `stored_filename`, `application_id`, `uploaded_by`) VALUES
(1, 'image/jpeg', '2026-12-09 19:27:44.000000', 'OTHER', 'uploads\\loans\\10', 242702, '1795352221493_4470274887834091939_g6103183843010940952_21abe4811f7dcff70fde8168ae9f6631.jpg', '73ffba06-06bd-4a47-aac5-3bbe9f37879a.jpg', 10, 4),
(2, 'image/jpeg', '2026-12-09 19:35:48.000000', 'OTHER', 'uploads\\loans\\11', 163463, 'MB-danh-so-phan-khu-Sapphire-4-1024x815.jpg', 'f821d2a4-f4b0-41c3-8b73-95e668411658.jpg', 11, 4),
(3, 'image/png', '2026-12-09 20:01:45.000000', 'ID_CARD', 'uploads\\loans\\12', 145955, 'sequence_diagram_quan_ly_phe_duyet.png', 'ae188e4f-112a-4594-8105-17eaadbef04d.png', 12, 2),
(4, 'image/png', '2026-12-09 21:25:15.000000', 'OTHER', 'uploads\\loans\\13', 145955, 'sequence_diagram_quan_ly_phe_duyet.png', 'be3452b5-6a54-4dc4-b0d4-9c88a2fcdb5a.png', 13, 4),
(5, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '2026-12-19 19:49:35.000000', 'OTHER', 'uploads\\loans\\19', 280001, '1.docx', 'd2dfd066-3443-469a-a256-f647d7821b97.docx', 19, 1),
(6, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '2026-12-19 19:49:54.000000', 'OTHER', 'uploads\\loans\\20', 280001, '1.docx', '8e868263-310f-4946-8eb8-85420df1b9ee.docx', 20, 1),
(7, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '2026-12-19 19:50:25.000000', 'OTHER', 'uploads\\loans\\21', 280001, '1.docx', '90c8322c-7518-43f1-8e92-04b8c1642a47.docx', 21, 1);

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `notification_id` bigint(20) NOT NULL,
  `content` text DEFAULT NULL,
  `retry_count` int(11) DEFAULT NULL,
  `sent_at` datetime(6) DEFAULT NULL,
  `status` enum('PENDING','SENT','FAILED') NOT NULL,
  `subject` varchar(255) DEFAULT NULL,
  `type` enum('EMAIL','SMS') NOT NULL,
  `application_id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`notification_id`, `content`, `retry_count`, `sent_at`, `status`, `subject`, `type`, `application_id`, `user_id`) VALUES
(1, 'Kính gửi Quý khách Nguyen Van A,\r\n\r\nChúng tôi xin thông báo kết quả xét duyệt hồ sơ vay của bạn:\r\n\r\n  - Mã hồ sơ    : #6\r\n  - Kết quả     : REJECTED\r\n  - Số tiền vay : 200,000,000 VND\r\n  - Thời hạn vay: 24 tháng\r\n\r\nBước tiếp theo:\r\nRất tiếc, hồ sơ của bạn không đáp ứng đủ điều kiện xét duyệt lần này. Bạn có thể nộp lại hồ sơ sau 6 tháng hoặc liên hệ tư vấn viên để được hỗ trợ.\r\n\r\nNếu có thắc mắc, vui lòng liên hệ hotline 1800-xxxx hoặc email support@loandecision.vn.\r\n\r\nTrân trọng,\r\nĐội ngũ Xét duyệt Vay vốn', 0, NULL, 'FAILED', 'Kết quả xét duyệt hồ sơ vay #6', 'EMAIL', 6, 1),
(2, 'Kính gửi Quý khách Nguyen Van A,\r\n\r\nChúng tôi xin thông báo kết quả xét duyệt hồ sơ vay của bạn:\r\n\r\n  - Mã hồ sơ    : #9\r\n  - Kết quả     : REJECTED\r\n  - Số tiền vay : 100,000,000 VND\r\n  - Thời hạn vay: 12 tháng\r\n\r\nBước tiếp theo:\r\nRất tiếc, hồ sơ của bạn không đáp ứng đủ điều kiện xét duyệt lần này. Bạn có thể nộp lại hồ sơ sau 6 tháng hoặc liên hệ tư vấn viên để được hỗ trợ.\r\n\r\nNếu có thắc mắc, vui lòng liên hệ hotline 1800-xxxx hoặc email support@loandecision.vn.\r\n\r\nTrân trọng,\r\nĐội ngũ Xét duyệt Vay vốn', 0, NULL, 'FAILED', 'Kết quả xét duyệt hồ sơ vay #9', 'EMAIL', 9, 1),
(3, 'Kính gửi Quý khách Lý Thị Phương,\r\n\r\nChúng tôi xin thông báo kết quả xét duyệt hồ sơ vay của bạn:\r\n\r\n  - Mã hồ sơ    : #10\r\n  - Kết quả     : REJECTED\r\n  - Số tiền vay : 10,000,000 VND\r\n  - Thời hạn vay: 12 tháng\r\n\r\nBước tiếp theo:\r\nRất tiếc, hồ sơ của bạn không đáp ứng đủ điều kiện xét duyệt lần này. Bạn có thể nộp lại hồ sơ sau 6 tháng hoặc liên hệ tư vấn viên để được hỗ trợ.\r\n\r\nNếu có thắc mắc, vui lòng liên hệ hotline 1800-xxxx hoặc email support@loandecision.vn.\r\n\r\nTrân trọng,\r\nĐội ngũ Xét duyệt Vay vốn', 0, NULL, 'FAILED', 'Kết quả xét duyệt hồ sơ vay #10', 'EMAIL', 10, 4),
(4, 'Kính gửi Quý khách Lý Thị Phương,\r\n\r\nChúng tôi xin thông báo kết quả xét duyệt hồ sơ vay của bạn:\r\n\r\n  - Mã hồ sơ    : #11\r\n  - Kết quả     : APPROVED\r\n  - Số tiền vay : 10,000,000 VND\r\n  - Thời hạn vay: 24 tháng\r\n\r\nBước tiếp theo:\r\nHồ sơ của bạn đã được phê duyệt. Vui lòng liên hệ chi nhánh gần nhất để hoàn tất thủ tục giải ngân trong vòng 7 ngày làm việc.\r\n\r\nNếu có thắc mắc, vui lòng liên hệ hotline 1800-xxxx hoặc email support@loandecision.vn.\r\n\r\nTrân trọng,\r\nĐội ngũ Xét duyệt Vay vốn', 0, NULL, 'FAILED', 'Kết quả xét duyệt hồ sơ vay #11', 'EMAIL', 11, 4),
(5, 'Kính gửi Quý khách Trần Trân,\r\n\r\nChúng tôi xin thông báo kết quả xét duyệt hồ sơ vay của bạn:\r\n\r\n  - Mã hồ sơ    : #12\r\n  - Kết quả     : REJECTED\r\n  - Số tiền vay : 60,000,000 VND\r\n  - Thời hạn vay: 6 tháng\r\n\r\nBước tiếp theo:\r\nRất tiếc, hồ sơ của bạn không đáp ứng đủ điều kiện xét duyệt lần này. Bạn có thể nộp lại hồ sơ sau 6 tháng hoặc liên hệ tư vấn viên để được hỗ trợ.\r\n\r\nNếu có thắc mắc, vui lòng liên hệ hotline 1800-xxxx hoặc email support@loandecision.vn.\r\n\r\nTrân trọng,\r\nĐội ngũ Xét duyệt Vay vốn', 0, NULL, 'FAILED', 'Kết quả xét duyệt hồ sơ vay #12', 'EMAIL', 12, 5),
(6, 'Kính gửi Quý khách Trần Trân,\r\n\r\nChúng tôi xin thông báo kết quả xét duyệt hồ sơ vay của bạn:\r\n\r\n  - Mã hồ sơ    : #13\r\n  - Kết quả     : APPROVED\r\n  - Số tiền vay : 100,000,000 VND\r\n  - Thời hạn vay: 12 tháng\r\n  - Lãi suất    : 10.00%\r\n\r\nBước tiếp theo:\r\nHồ sơ của bạn đã được phê duyệt. Vui lòng liên hệ chi nhánh gần nhất để hoàn tất thủ tục giải ngân trong vòng 7 ngày làm việc.\r\n\r\nNếu có thắc mắc, vui lòng liên hệ hotline 1800-xxxx hoặc email support@loandecision.vn.\r\n\r\nTrân trọng,\r\nĐội ngũ Xét duyệt Vay vốn', 0, NULL, 'FAILED', 'Kết quả xét duyệt hồ sơ vay #13', 'EMAIL', 13, 4),
(7, 'Kính gửi Quý khách Nguyễn Văn B,\r\n\r\nChúng tôi xin thông báo kết quả xét duyệt hồ sơ vay của bạn:\r\n\r\n  - Mã hồ sơ    : #14\r\n  - Kết quả     : APPROVED\r\n  - Số tiền vay : 50,000,000 VND\r\n  - Thời hạn vay: 12 tháng\r\n  - Lãi suất    : 10.00%\r\n\r\nBước tiếp theo:\r\nHồ sơ của bạn đã được phê duyệt. Vui lòng liên hệ chi nhánh gần nhất để hoàn tất thủ tục giải ngân trong vòng 7 ngày làm việc.\r\n\r\nNếu có thắc mắc, vui lòng liên hệ hotline 1800-xxxx hoặc email support@loandecision.vn.\r\n\r\nTrân trọng,\r\nĐội ngũ Xét duyệt Vay vốn', 0, NULL, 'FAILED', 'Kết quả xét duyệt hồ sơ vay #14', 'EMAIL', 14, 4),
(8, 'Kính gửi Quý khách Nguyễn Văn B,\r\n\r\nChúng tôi xin thông báo kết quả xét duyệt hồ sơ vay của bạn:\r\n\r\n  - Mã hồ sơ    : #15\r\n  - Kết quả     : REJECTED\r\n  - Số tiền vay : 500,000,000 VND\r\n  - Thời hạn vay: 24 tháng\r\n\r\nBước tiếp theo:\r\nRất tiếc, hồ sơ của bạn không đáp ứng đủ điều kiện xét duyệt lần này. Bạn có thể nộp lại hồ sơ sau 6 tháng hoặc liên hệ tư vấn viên để được hỗ trợ.\r\n\r\nNếu có thắc mắc, vui lòng liên hệ hotline 1800-xxxx hoặc email support@loandecision.vn.\r\n\r\nTrân trọng,\r\nĐội ngũ Xét duyệt Vay vốn', 0, NULL, 'FAILED', 'Kết quả xét duyệt hồ sơ vay #15', 'EMAIL', 15, 4),
(9, 'Kính gửi Quý khách Nguyễn Văn B,\r\n\r\nChúng tôi xin thông báo kết quả xét duyệt hồ sơ vay của bạn:\r\n\r\n  - Mã hồ sơ    : #16\r\n  - Kết quả     : APPROVED\r\n  - Số tiền vay : 100,000,000 VND\r\n  - Thời hạn vay: 12 tháng\r\n  - Lãi suất    : 10.00%\r\n\r\nBước tiếp theo:\r\nHồ sơ của bạn đã được phê duyệt. Vui lòng liên hệ chi nhánh gần nhất để hoàn tất thủ tục giải ngân trong vòng 7 ngày làm việc.\r\n\r\nNếu có thắc mắc, vui lòng liên hệ hotline 1800-xxxx hoặc email support@loandecision.vn.\r\n\r\nTrân trọng,\r\nĐội ngũ Xét duyệt Vay vốn', 0, NULL, 'FAILED', 'Kết quả xét duyệt hồ sơ vay #16', 'EMAIL', 16, 4);

-- --------------------------------------------------------

--
-- Table structure for table `system_configs`
--

CREATE TABLE `system_configs` (
  `config_id` bigint(20) NOT NULL,
  `config_key` varchar(100) NOT NULL,
  `config_value` varchar(500) NOT NULL,
  `data_type` varchar(20) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `updated_by` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `system_configs`
--

INSERT INTO `system_configs` (`config_id`, `config_key`, `config_value`, `data_type`, `description`, `updated_at`, `updated_by`) VALUES
(1, 'APPROVE_SCORE_THRESHOLD', '700', 'INTEGER', 'Ngưỡng điểm tín dụng tự động phê duyệt', NULL, NULL),
(2, 'REJECT_SCORE_THRESHOLD', '600', 'INTEGER', 'Ngưỡng điểm tín dụng tự động từ chối', NULL, NULL),
(3, 'LARGE_AMOUNT_THRESHOLD', '500000000', 'LONG', 'Ngưỡng số tiền vay bắt buộc xem xét thủ công (VND)', NULL, NULL),
(4, 'SMS_NOTIFICATION_ENABLED', 'false', 'BOOLEAN', 'Bật/tắt thông báo SMS', NULL, NULL),
(5, 'NOTIFICATION_RETRY_MAX', '3', 'INTEGER', 'Số lần thử lại tối đa khi gửi thông báo thất bại', NULL, NULL),
(6, 'NOTIFICATION_RETRY_DELAY', '5', 'INTEGER', 'Khoảng cách giữa các lần thử lại (phút)', NULL, NULL),
(7, 'AUDIT_RETENTION_MONTHS', '12', 'INTEGER', 'Thời gian lưu trữ nhật ký kiểm toán (tháng)', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` bigint(20) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `full_name` varchar(100) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('CUSTOMER','CREDIT_OFFICER','MANAGER','ADMIN') NOT NULL,
  `status` enum('ACTIVE','INACTIVE') NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `username` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `created_at`, `email`, `full_name`, `password`, `phone`, `role`, `status`, `updated_at`, `username`) VALUES
(1, NULL, 'customer1@loandecision.com', 'Nguyen Van A', '$2a$10$DHrATSfbFmX7yWn7ZmKBHeI0G/MOEgoeLj/V6CIEXH2abCSyutjLu', '0911111111', 'CUSTOMER', 'ACTIVE', NULL, 'customer1'),
(2, NULL, 'officer1@loandecision.com', 'Tran Thi B', '$2a$10$DHrATSfbFmX7yWn7ZmKBHeI0G/MOEgoeLj/V6CIEXH2abCSyutjLu', '0922222222', 'CREDIT_OFFICER', 'ACTIVE', NULL, 'officer1'),
(3, NULL, 'manager1@loandecision.com', 'Le Van C', '$2a$10$DHrATSfbFmX7yWn7ZmKBHeI0G/MOEgoeLj/V6CIEXH2abCSyutjLu', '0933333333', 'MANAGER', 'ACTIVE', NULL, 'manager1'),
(4, '2026-12-09 19:20:29.000000', 'lythiphuong1010@gmail.com', 'Phương', '$2a$10$q.eVnIif0hRF/Hwr5hNzS.AZMxYDNo6To7qwVU6XoYWV7JJ3LjBsO', NULL, 'CUSTOMER', 'ACTIVE', '2026-12-09 19:20:29.000000', 'customer2'),
(5, '2026-12-09 19:51:12.000000', 'trantran@gmail.com', 'Trần Trân', '$2a$10$fVOwJLQzVdlIYYK8RIJWgOFh0tIfqpWtANCS9prOIUMrknqqsUi1S', NULL, 'CUSTOMER', 'ACTIVE', '2026-12-09 19:51:12.000000', 'trantran');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `credit_histories`
--
ALTER TABLE `credit_histories`
  ADD PRIMARY KEY (`history_id`),
  ADD UNIQUE KEY `UK_lmwg3r60avgqgq6gg9dh2u4vk` (`customer_id`);

--
-- Indexes for table `loan_applications`
--
ALTER TABLE `loan_applications`
  ADD PRIMARY KEY (`application_id`),
  ADD KEY `FK4hbrehsieufchuccl4vmbd3ju` (`approved_by`),
  ADD KEY `FKgr4xqwi9slsujp21qibi5nn0b` (`customer_id`);

--
-- Indexes for table `loan_documents`
--
ALTER TABLE `loan_documents`
  ADD PRIMARY KEY (`document_id`),
  ADD KEY `FK62ho7fm9y5gcsg6mh3sp6i9my` (`application_id`),
  ADD KEY `FK7fvvhllqqyjkjqw45vp781xiv` (`uploaded_by`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`notification_id`),
  ADD KEY `FKcebpa0ncylxo93taksi7xjfrt` (`application_id`),
  ADD KEY `FK9y21adhxn0ayjhfocscqox7bh` (`user_id`);

--
-- Indexes for table `system_configs`
--
ALTER TABLE `system_configs`
  ADD PRIMARY KEY (`config_id`),
  ADD UNIQUE KEY `UK_pk5mof051xp5r3e75s2e23s8s` (`config_key`),
  ADD KEY `FK69l9mfim135y5rah5b28purud` (`updated_by`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `UK_r43af9ap4edm43mmtq01oddj6` (`username`),
  ADD UNIQUE KEY `UK_6dotkott2kjsp8vw4d0m25fb7` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `credit_histories`
--
ALTER TABLE `credit_histories`
  MODIFY `history_id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `loan_applications`
--
ALTER TABLE `loan_applications`
  MODIFY `application_id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `loan_documents`
--
ALTER TABLE `loan_documents`
  MODIFY `document_id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `notification_id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `system_configs`
--
ALTER TABLE `system_configs`
  MODIFY `config_id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `credit_histories`
--
ALTER TABLE `credit_histories`
  ADD CONSTRAINT `FKplra5c8by3ss39l1vxl6nyekd` FOREIGN KEY (`customer_id`) REFERENCES `users` (`user_id`);

--
-- Constraints for table `loan_applications`
--
ALTER TABLE `loan_applications`
  ADD CONSTRAINT `FK4hbrehsieufchuccl4vmbd3ju` FOREIGN KEY (`approved_by`) REFERENCES `users` (`user_id`),
  ADD CONSTRAINT `FKgr4xqwi9slsujp21qibi5nn0b` FOREIGN KEY (`customer_id`) REFERENCES `users` (`user_id`);

--
-- Constraints for table `loan_documents`
--
ALTER TABLE `loan_documents`
  ADD CONSTRAINT `FK62ho7fm9y5gcsg6mh3sp6i9my` FOREIGN KEY (`application_id`) REFERENCES `loan_applications` (`application_id`),
  ADD CONSTRAINT `FK7fvvhllqqyjkjqw45vp781xiv` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`user_id`);

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `FK9y21adhxn0ayjhfocscqox7bh` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  ADD CONSTRAINT `FKcebpa0ncylxo93taksi7xjfrt` FOREIGN KEY (`application_id`) REFERENCES `loan_applications` (`application_id`);

--
-- Constraints for table `system_configs`
--
ALTER TABLE `system_configs`
  ADD CONSTRAINT `FK69l9mfim135y5rah5b28purud` FOREIGN KEY (`updated_by`) REFERENCES `users` (`user_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
