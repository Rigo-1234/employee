<?php
header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 1);
require_once 'config.php';

try {
    // Validate that all required fields are present
    $required_fields = ['firstName', 'lastName', 'email', 'phone', 'department', 'position', 'joinDate'];
    foreach ($required_fields as $field) {
        if (!isset($_POST[$field]) || empty($_POST[$field])) {
            throw new Exception("Missing required field: $field");
        }
    }

    $data = [
        'firstName' => $_POST['firstName'],
        'lastName' => $_POST['lastName'],
        'email' => $_POST['email'],
        'phone' => $_POST['phone'],
        'department' => $_POST['department'],
        'position' => $_POST['position'],
        'joinDate' => $_POST['joinDate']
    ];

    // Log the received data
    error_log("Attempting to save employee data: " . print_r($data, true));

    $sql = "INSERT INTO employees (firstName, lastName, email, phone, department, position, joinDate) 
            VALUES (:firstName, :lastName, :email, :phone, :department, :position, :joinDate)";
    
    $stmt = $pdo->prepare($sql);
    
    if (!$stmt) {
        throw new Exception("Failed to prepare SQL statement: " . print_r($pdo->errorInfo(), true));
    }
    
    $result = $stmt->execute($data);
    
    if (!$result) {
        throw new Exception("Failed to execute SQL statement: " . print_r($stmt->errorInfo(), true));
    }
    
    echo json_encode(['success' => true, 'message' => 'Employee added successfully']);
} catch(PDOException $e) {
    error_log("Database error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
} catch(Exception $e) {
    error_log("Error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
