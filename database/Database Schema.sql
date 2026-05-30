CREATE DATABASE myDB;

USE myDB;
-- Roles Table
CREATE TABLE Roles(
	Id INT PRIMARY KEY IDENTITY,
	Name NVARCHAR(50) NOT NULL
);

-- Users Table
CREATE TABLE Users(
	Id INT PRIMARY KEY IDENTITY,
	Name NVARCHAR(100),
	Email NVARCHAR(100) UNIQUE NOT NULL,
	PasswordHash NVARCHAR(255) NOT NULL,
	RoleId INT,
	CreatedAt DATETIME DEFAULT GETDATE(),
	FOREIGN KEY (RoleId) REFERENCES Roles(Id)
);

-- Categories Table
CREATE TABLE Categories(
	Id INT PRIMARY KEY IDENTITY,
	Name NVARCHAR(100) UNIQUE
);

-- Tasks Table
CREATE TABLE Tasks(
	Id INT PRIMARY KEY IDENTITY,
	Title NVARCHAR(200),
	Description NVARCHAR(MAX),

	Status NVARCHAR(50) CHECK (Status IN ('Pending', 'InProgress', 'Completed')),

	Priority NVARCHAR(50) CHECK (Priority IN ('Low', 'Medium', 'High')),

	CreatedAt DATETIME DEFAULT GETDATE(),
	DueDate DATETIME,

	CreatedBy INT,
	AssignedTo INT,
	CategoryId INT,

	FOREIGN KEY (CreatedBy) REFERENCES Users(Id),
	FOREIGN KEY (AssignedTo) REFERENCES Users(Id),
	FOREIGN KEY (CategoryId) REFERENCES Categories(Id)
);

-- 6. Create ActivityLogs Table
CREATE TABLE ActivityLogs (
    Id INT PRIMARY KEY IDENTITY(1,1),
    ActivityType NVARCHAR(50) NOT NULL,
    Message NVARCHAR(MAX) NOT NULL,
    Timestamp DATETIME NOT NULL DEFAULT GETDATE(),
    Icon NVARCHAR(10),
    UserId INT NULL,
    TaskId INT NULL,
    CONSTRAINT FK_ActivityLogs_User FOREIGN KEY (UserId) REFERENCES Users(Id),
    CONSTRAINT FK_ActivityLogs_Task FOREIGN KEY (TaskId) REFERENCES Tasks(Id)
);

AlTER TABLE Tasks
ADD CONSTRAINT duedate_check CHECK (DueDate >= CreatedAt);

CREATE INDEX idx_tasks_assignedto ON Tasks(AssignedTo);

-- Insert Roles
INSERT INTO Roles (Name) VALUES ('Admin'), ('User');

-- Insert Categories
INSERT INTO Categories (Name) VALUES ('Work'), ('Personal'), ('Study');

------------------------ Delete after project is finalized--------------------
SELECT * FROM Roles;
SELECT * FROM Categories;
select * from ActivityLogs;


use myDB;
SELECT * FROM Users;
SELECT * FROM Tasks;