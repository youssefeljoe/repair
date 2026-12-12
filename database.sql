CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('customer', 'technician') NOT NULL,
    status ENUM('available', 'busy', 'offline') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    technician_id INT,
    service_details TEXT NOT NULL,
    request_status ENUM('pending', 'accepted', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (technician_id) REFERENCES users(id)
);
-- تسجيل عميل جديد
INSERT INTO users (full_name, email, phone, password_hash, role)
VALUES ('أحمد محمد', 'ahmed@example.com', '01000000000', 'hashed_password_here', 'customer');

-- تسجيل فني جديد (مع تحديد تخصصه وموقعه)
INSERT INTO users (full_name, email, phone, password_hash, role, specialty, latitude, longitude)
VALUES ('محمود السباك', 'mahmoud@example.com', '01100000000', 'hashed_password_here', 'technician', 'سباكة', 30.0444, 31.2357);
SELECT id, full_name, role, status
FROM users
WHERE email = 'ahmed@example.com' 
  AND password_hash = 'hashed_password_here';