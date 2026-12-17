-- AlterTable
ALTER TABLE `users` ADD COLUMN `role` ENUM('CUSTOMER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER';

-- Akun yang sudah ada dibuat sebelum ada registrasi publik, jadi semuanya admin.
UPDATE `users` SET `role` = 'ADMIN';
