 1. Create the Database
CREATE DATABASE IF NOT EXISTS my_garage_db;
USE my_garage_db;

-- 2. Create the USERS Table
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL, -- For hashed passwords
    `role` ENUM('admin', 'manager', 'employee') NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Create the SERVICES Table
CREATE TABLE IF NOT EXISTS `services` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `service_name` VARCHAR(150) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL, -- e.g., 99.50
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Create the TICKETS Table (Connects everything)
CREATE TABLE IF NOT EXISTS `tickets` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `customer_name` VARCHAR(100) NOT NULL,
    `car_model` VARCHAR(100) NOT NULL,
    `issue_details` TEXT NOT NULL,
    `service_id` INT,                 -- Foreign Key pointing to services table
    `assigned_to` INT,                -- Foreign Key pointing to users table (the mechanic)
    `status` ENUM('Pending', 'In Progress', 'Done', 'Archived') DEFAULT 'Pending',
    `mechanic_notes` TEXT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Relationships (Foreign Key Constraints)
    CONSTRAINT `fk_ticket_service` 
        FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) 
        ON DELETE SET NULL ON UPDATE CASCADE,
        
    CONSTRAINT `fk_ticket_employee` 
        FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) 
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 5. Insert Sample Data for Testing
-- Default Admin login (password should be hashed later, this is plain text for testing)
INSERT INTO `users` (`name`, `email`, `password`, `role`) VALUES 
('System Admin', 'admin@garage.com', 'admin123', 'admin'),
('John Manager', 'manager@garage.com', 'manager123', 'manager'),
('Alex Mechanic', 'alex@garage.com', 'alex123', 'employee');

-- Default Garage Services
INSERT INTO `services` (`service_name`, `price`) VALUES 
('Basic Oil Change', 49.99),
('Brake Pad Replacement', 129.00),
('Engine Diagnostics', 80.00);

