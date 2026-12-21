USE mobilerepairshop;

ALTER TABLE customers MODIFY COLUMN FullName VARCHAR(255) NULL;
ALTER TABLE devices ADD COLUMN serial_orimei VARCHAR(50) NULL;
ALTER TABLE repairs ADD COLUMN created_at DATETIME NULL;
ALTER TABLE repairs ADD COLUMN issue_description TEXT NULL;
