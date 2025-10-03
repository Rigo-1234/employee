<?php
header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once 'config.php';

try {
    // Test database connection
    if (!$pdo) {
        throw new Exception("Database connection not established");
    }

    // Log the query attempt
    error_log("Attempting to fetch employees from database");

    $stmt = $pdo->prepare("SELECT * FROM employees ORDER BY id DESC");
    
    if (!$stmt) {
        throw new Exception("Failed to prepare SQL statement: " . print_r($pdo->errorInfo(), true));
    }

    $stmt->execute();
    
    if ($stmt->errorCode() !== '00000') {
        throw new Exception("Error executing query: " . print_r($stmt->errorInfo(), true));
    }

    $employees = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Log the number of employees found
    error_log("Found " . count($employees) . " employees");

    echo json_encode([
        'success' => true,
        'data' => $employees,
        'count' => count($employees)
    ]);
    
} catch(PDOException $e) {
    error_log("Database error in get_employees.php: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage(),
        'error_type' => 'database'
    ]);
} catch(Exception $e) {
    error_log("General error in get_employees.php: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage(),
        'error_type' => 'general'
    ]);
}
?>
