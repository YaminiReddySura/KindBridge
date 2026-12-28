-- NGO Donation Management System Database Schema (MySQL / XAMPP Compatible)
-- Suitable for College Final Year Project Submission

CREATE DATABASE IF NOT EXISTS ngo_donation_db;
USE ngo_donation_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user', -- 'user' or 'admin'
    avatar VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Campaigns Table
CREATE TABLE IF NOT EXISTS campaigns (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    goal_amount DECIMAL(12, 2) NOT NULL,
    raised_amount DECIMAL(12, 2) DEFAULT 0.00,
    category_id INT NOT NULL,
    image_url VARCHAR(255) DEFAULT NULL,
    deadline DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'completed', 'paused'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    INDEX idx_category (category_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Donations Table
CREATE TABLE IF NOT EXISTS donations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    campaign_id INT NOT NULL,
    user_id INT DEFAULT NULL, -- NULL indicates anonymous or guest donation
    amount DECIMAL(12, 2) NOT NULL,
    donor_name VARCHAR(100) NOT NULL,
    donor_email VARCHAR(100) NOT NULL,
    payment_method VARCHAR(50) NOT NULL, -- 'card', 'paypal', 'bank_transfer'
    transaction_id VARCHAR(100) NOT NULL UNIQUE,
    status VARCHAR(20) DEFAULT 'success', -- 'success', 'pending', 'failed'
    receipt_number VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_campaign (campaign_id),
    INDEX idx_user (user_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Insert Initial Seed Data for Demo
INSERT INTO categories (name, description) VALUES
('Education Support', 'Providing learning materials, scholarships, and support for underprivileged children.'),
('Healthcare & Medical', 'Funding urgent surgeries, medicine, mobile clinics, and hospital support.'),
('Disaster Relief', 'Immediate distribution of food, water, tents, and clothes to disaster areas.'),
('Clean Water & Sanitation', 'Constructing deep tube wells, water filters, and toilets in rural communities.'),
('Environment & Animal Welfare', 'Tree planting drives, clean-up initiatives, and rescue shelters for stray animals.');

INSERT INTO users (name, email, password, role, avatar) VALUES
('System Administrator', 'admin@ngo.org', '$2a$10$O0r8V5S9C6Fv9b69zM0N2e7h.pBsz9u0t0t0t0t0t0t0t0t0t0t0t', 'admin', 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'),
('John Doe', 'donor@gmail.com', '$2a$10$O0r8V5S9C6Fv9b69zM0N2e7h.pBsz9u0t0t0t0t0t0t0t0t0t0t0t', 'user', 'https://api.dicebear.com/7.x/avataaars/svg?seed=donor');
